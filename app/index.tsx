import React, { useState, useEffect } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { View, Text, Button, Modal, FlatList, TextInput, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import * as SQLite from 'expo-sqlite';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { handlePrintss } from '../src/mix';

interface Dados {
    id: number;
    name: string;
}

const DisplayListsScreen = () => {
    const [db, setDb] = useState<SQLite.Database | null>(null);
    const [listNames, setListNames] = useState([]);
    const [currentListName, setCurrentListName] = useState('');
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [modalData, setModalData] = useState<Dados[]>([]);
    const [inputs, setInputs] = useState<string[]>([]);
    const [actionModalVisible, setActionModalVisible] = useState(false);
    const [selectedListId, setSelectedListId] = useState<number | null>(null);

    useEffect(() => {
        const initDb = async () => {
            try {
                const database = await getDatabase();
                setDb(database);
                console.log("Banco de dados inicializado com sucesso.");
                await loadListNames(database);
            } catch (error) {
                console.log('Erro ao inicializar o banco de dados:', error);
            }
        };

        initDb();
    }, []); // Adicionando dependências vazias para garantir que seja executado apenas uma vez
            useFocusEffect(
                React.useCallback(() => {
                const reloadData = async () => {
                if (!db) {
                    const database = await getDatabase();
                    setDb(database);
                    await loadListNames(database);
                } else {
                    await loadListNames(db);
                }
                };

            reloadData();
        }, [db])
        );


    const getDatabase = async () => {
        if (!db) {
            const database = await SQLite.openDatabaseAsync('infinito.db');
            await database.execAsync('PRAGMA foreign_keys = ON;'); // Habilitando as chaves estrangeiras
            await createTables(database);
            await deleteList(db);
            return database;
        }
        return db;
    };

    const createTables = async (database) => {
        try {
            await database.execAsync(`
                CREATE TABLE IF NOT EXISTS listas (
                    id INTEGER PRIMARY KEY AUTOINCREMENT, 
                    list_name TEXT NOT NULL
                );
            `);

            await database.execAsync(`
                CREATE TABLE IF NOT EXISTS items (
                    id INTEGER PRIMARY KEY AUTOINCREMENT, 
                    name TEXT,
                    list_id INTEGER,
                    FOREIGN KEY (list_id) REFERENCES listas(id) ON DELETE CASCADE
                );
            `);

            console.log('Tabelas criadas ou já existentes');
        } catch (error) {
            console.log('Erro ao criar tabelas:', error);
        }
    };

    const loadListNames = async (database) => {
        try {
            const result = await database.getAllAsync('SELECT id, list_name FROM listas');
            console.log('Listas carregadas:', result);  // Adicionar para verificar o retorno
            setListNames(result);
        } catch (error) {
            console.log('Erro ao buscar listas:', error);
            setListNames([]);
        }
    };

    const openModal = async (listId, listName) => {
        if (!db) {
            console.log('Banco de dados ainda não está inicializado');
            return;
        }

        try {
            setCurrentListName(listName);
            const result = await db.getAllAsync('SELECT * FROM items WHERE list_id = ?', [listId]);
            setModalData(result);
            setInputs(new Array(result.length).fill(''));
            setIsModalVisible(true);
        } catch (error) {
            console.log('Erro ao abrir modal:', error);
            setModalData([]);
            setInputs([]);
        }
    };

    const closeModal = () => {
        setIsModalVisible(false);
        setCurrentListName('');
        setModalData([]);
        setInputs([]);
    };

    const openActionModal = (listId) => {
        setSelectedListId(listId);
        setActionModalVisible(true);
    };

    const deleteList = async () => {
        if (!db || selectedListId === null) return;

        try {
            // Corrigindo o nome das tabela
            await db.runAsync('DELETE FROM listas WHERE id = ?;', [selectedListId]);
            await db.runAsync('DELETE FROM items WHERE list_id = ?;', [selectedListId]);

            // Atualiza a interface removendo a lista excluída
            setListNames(prevListNames => prevListNames.filter(list => list.id !== selectedListId));
            setActionModalVisible(false);

            console.log(`Lista com ID: ${selectedListId} excluída com sucesso.`);
        } catch (error) {
            console.log('Erro ao excluir a lista:', error);
        }
    };

    const editList = () => {
        console.log(`Editar lista com ID: ${selectedListId}`);
        setActionModalVisible(false);
    };

    const closeActionModal = () => {
        setActionModalVisible(false);
    };

    const handleInputChange = (text: string, index: number) => {
        const newInputs = [...inputs];
        newInputs[index] = text;
        setInputs(newInputs);
    };

    const handlePrintPress = () => {
        handlePrintss(modalData, inputs,currentListName);
    };

    const renderModal = () => (
        <Modal
            animationType="slide"
            transparent={false}
            visible={isModalVisible}
            onRequestClose={closeModal}
        >
            <View style={styles.modalContainer}>
                <Text style={styles.modalTitle}>{`Itens da Lista: ${currentListName}`}</Text>
                <ScrollView style={styles.scrollContainer}>
                    <View style={styles.dataContainer}>
                        <FlatList
                            data={modalData}
                            keyExtractor={item => item.id.toString()}
                            renderItem={({ item, index }) => (
                                <View style={styles.itemContainer}>
                                    <Text style={styles.itemText}>{item.name}</Text>
                                    <TextInput
                                        style={styles.input}
                                        value={inputs[index]}
                                        onChangeText={text => handleInputChange(text, index)}
                                    />
                                </View>
                            )}
                        />
                    </View>
                </ScrollView>
                <TouchableOpacity style={styles.botao} onPress={handlePrintPress}>
                    <Text style={styles.botaoText}>Imprimir</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.botaofet} onPress={closeModal}>
                    <Text style={styles.botaoText}>Fechar</Text>
                </TouchableOpacity>
            </View>
        </Modal>
    );

    const renderActionModal = () => (
        <Modal
            animationType="fade"
            transparent={true}
            visible={actionModalVisible}
            onRequestClose={closeActionModal}
        >
            <View style={styles.actionModalContainer}>
                <View style={styles.actionModalContent}>
                    <TouchableOpacity onPress={editList} style={styles.actionButton}>
                        <Text style={styles.actionButtonText}>Editar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={deleteList} style={styles.actionButton}>
                        <Text style={styles.actionButtonText}>Excluir</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={closeActionModal} style={styles.actionButton}>
                        <Text style={styles.actionButtonText}>Cancelar</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );

    return (
        <View style={styles.container}>
            {listNames.length > 0 ? (
                listNames.map(({ id, list_name }) => (
                    <View key={id} style={styles.listItemContainer}>
                        <TouchableOpacity
                            style={styles.listButton}
                            onPress={() => openModal(id, list_name)}
                        >
                            <Text style={styles.listButtonText}>{list_name}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => openActionModal(id)} style={styles.iconButton}>
                            <Ionicons name="ellipsis-horizontal" size={24} color="black" />
                        </TouchableOpacity>
                    </View>
                ))
            ) : (
                <Text style={styles.noListsText}>Nenhuma lista encontrada</Text>
            )}
            {renderModal()}
            {renderActionModal()}
        </View>
    );
};




const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        top: 40,
    },
    listItemContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginVertical: 10,
    },
    listButton: {
        backgroundColor: 'white',
        paddingVertical: 15,
        paddingHorizontal: 20,
        borderRadius: 8,
        width: '85%',
    },
    listButtonText: {
        fontSize: 18,
    },
    iconButton: {
        padding: 5,
    },
    modalContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 20,
    },
    scrollContainer: {
        width: '100%',
    },
    dataContainer: {
        width: '100%',
        paddingHorizontal: 20,
    },
    itemContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    itemText: {
        fontSize: 18,
        width: '70%',
    },
    input: {
        borderColor: 'gray',
        borderWidth: 1,
        borderRadius: 8,
        padding: 10,
        width: '25%',
    },
    botao: {
        backgroundColor: 'black',
        paddingVertical: 15,
        paddingHorizontal: 30,
        borderRadius: 8,
        marginBottom: 10,
    },
    botaofet: {
        backgroundColor: '#f000',
        paddingVertical: 15,
        paddingHorizontal: 30,
        borderRadius: 8,
    },
    botaoText: {
        color: 'white',
        fontSize: 16,
        textAlign: 'center',
    },
    actionModalContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    actionModalContent: {
        backgroundColor: 'white',
        padding: 20,
        borderRadius: 10,
        width: '80%',
        alignItems: 'center',
    },
    actionButton: {
        paddingVertical: 10,
        paddingHorizontal: 20,
        marginVertical: 5,
        backgroundColor: 'gray',
        borderRadius: 8,
        width: '100%',
        alignItems: 'center',
    },
    actionButtonText: {
        color: 'white',
        fontSize: 16,
    },
    noListsText: {
        fontSize: 18,
        color: 'gray',
        textAlign: 'center',
    },
});

export default DisplayListsScreen;
