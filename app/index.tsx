import React, { useState, useEffect } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
    View,
    Text,
    Modal,
    TextInput,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { banco } from '../src/database';
import { handlePrintss } from '../src/mix';

interface Dados {
    id: number;
    name: string;
}

const DisplayListsScreen = () => {
    const [isDbReady, setIsDbReady] = useState(false);
    const [db, setDb] = useState<any>(null);
    const [listNames, setListNames] = useState<any[]>([]);
    const [currentListName, setCurrentListName] = useState('');
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [modalData, setModalData] = useState<Dados[]>([]);
    const [inputs, setInputs] = useState<{ [key: number]: string }>({});
    const [actionModalVisible, setActionModalVisible] = useState(false);
    const [selectedListId, setSelectedListId] = useState<number | null>(null);

  useEffect(() => {
    const initDb = async () => {
        try {
            const database = await banco();
            setDb(database);
            await loadListNames(database);
            setIsDbReady(true); // banco pronto
        } catch (error) {
            console.log('Erro ao inicializar o banco:', error);
        }
    };
    initDb();
}, []);


    // 🔹 Atualiza dados quando a tela volta ao foco
  useFocusEffect(
    React.useCallback(() => {
        const reloadData = async () => {
            if (!isDbReady) return;
            await loadListNames(db);
        };
        reloadData();
    }, [db, isDbReady])
);

    // 🔹 Carrega todas as listas
    const loadListNames = async (database: any) => {
        try {
            const result = await database.getAllAsync('SELECT id, list_name FROM listas');
            setListNames(result || []);
        } catch (error) {
            console.log('Erro ao carregar listas:', error);
        }
    };

    // 🔹 Abre o modal e mostra os itens da lista
   const openModal = async (listId: number, listName: string) => {
    if (!isDbReady || !db) return;

    try {
        setCurrentListName(listName);
        const result: Dados[] = await db.getAllAsync(
            'SELECT * FROM items WHERE list_id = ? ORDER BY id ASC;',
            [listId]
        );
        setModalData(result);

        const newInputs = result.reduce((acc, item) => {
            acc[item.id] = '';
            return acc;
        }, {} as { [key: number]: string });
        setInputs(newInputs);
        setIsModalVisible(true);
    } catch (error) {
        console.log('Erro ao abrir modal:', error);
    }
};


    // 🔹 Fecha o modal de itens
    const closeModal = () => {
        setIsModalVisible(false);
        setModalData([]);
        setInputs({});
        setCurrentListName('');
    };

    // 🔹 Abre o modal de ações (editar/excluir)
    const openActionModal = (listId: number) => {
        setSelectedListId(listId);
        setActionModalVisible(true);
    };

    const closeActionModal = () => {
        setActionModalVisible(false);
    };

    // 🔹 Exclui a lista e seus itens
    const deleteList = async () => {
        if (!db || selectedListId === null) return;
        try {
            await db.runAsync('DELETE FROM listas WHERE id = ?', [selectedListId]);
            await db.runAsync('DELETE FROM items WHERE list_id = ?', [selectedListId]);
            setListNames(prev => prev.filter(list => list.id !== selectedListId));
            closeActionModal();
        } catch (error) {
            console.log('Erro ao excluir lista:', error);
        }
    };

    const editList = () => {
        console.log(`Editar lista ID ${selectedListId}`);
        closeActionModal();
    };

    // 🔹 Atualiza os inputs
    const handleInputChange = (text: string, id: number) => {
        setInputs(prev => ({
            ...prev,
            [id]: text,
        }));
    };

    // 🔹 Imprime a lista atual
    const handlePrintPress = () => {
        handlePrintss(modalData, inputs, currentListName);
    };

    // 🔹 Modal principal (itens da lista)
    const renderModal = () => (
        <Modal visible={isModalVisible} animationType="slide"  onRequestClose={() => {
    // Isso é chamado quando o usuário pressiona o botão "voltar" no Android
    closeModal(); // fecha o modal
  }}>
            <View style={styles.modalContainer}>
                <Text style={styles.modalTitle}>{currentListName}</Text>
                <ScrollView style={styles.scrollContainer}>
                    <View style={styles.dataContainer}>

                        {modalData.map(item => (
                            <View key={item.id} style={styles.itemContainer}>
                                <Text style={styles.itemText}>{item.name}</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Quantidade"
                                    value={inputs[item.id] || ''}
                                    onChangeText={text => handleInputChange(text, item.id)}
                                />
                            </View>
                        ))}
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

    // 🔹 Modal de ações (editar/excluir/cancelar)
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

    // 🔹 Render principal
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
                        <TouchableOpacity
                            onPress={() => openActionModal(id)}
                            style={styles.iconButton}
                        >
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

export default DisplayListsScreen;

// 🎨 Estilos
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
