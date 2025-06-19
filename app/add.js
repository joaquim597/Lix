import React, { useState, useEffect,useCallback } from 'react';
import { ScrollView, View, TextInput, TouchableOpacity, Text, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import FlatListPage from '../src/lista';
import TextInputComponent from '../src/bara';
import { handlePrint } from '../src/imir';
import * as SQLite from 'expo-sqlite';
import { useRouter,useFocusEffect } from 'expo-router';

const App = () => {
  const [db, setDb] = useState(null);
  const [data, setData] = useState([{ id: '1', name: '' }]) // Lista vazia inicialmente
  const [additionalInputs, setAdditionalInputs] = useState(['']); // Array de inputs adicionais
   const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [newName, setNewName] = useState('');
  const [listName, setListName] = useState(''); // Estado para o nome da lista


  // dentro do componente
const router = useRouter();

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
  }, []);

// Função de reset compartilhada
const reloadAndReset = async () => {
  const database = db || await getDatabase();
  await loadListNames(database);

  setData([{ id: '1', name: '' }]);
  setAdditionalInputs(['']);
  setNewName('');
  setListName('');
};

// useFocusEffect: chama reloadAndReset quando a tela entra em foco
useFocusEffect(
  useCallback(() => {
    reloadAndReset();
  }, [db, refreshTrigger])
);


  const getDatabase = async () => {
    if (!db) {
      const database = await SQLite.openDatabaseAsync('infinito.db');
      await database.execAsync('PRAGMA foreign_keys = ON;'); // Habilitando as chaves estrangeiras
      await createTables(database);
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
      const result = await database.getAllAsync('SELECT * FROM listas;');
      const listNames = result?.rows?._array || [];
      console.log('Nomes das listas carregados:', listNames);
    } catch (error) {
      console.log('Erro ao carregar os nomes das listas:', error);
    }
  };



 const handleSubmit = async () => {

    router.push('/');
  if (!db) {
    Alert.alert('O banco de dados ainda não foi inicializado');
    return;
  }

  try {
    // Insere o nome da lista na tabela 'listas'
    await db.runAsync('INSERT INTO listas (list_name) VALUES (?);', [listName]);

    // Recupera o 'list_id' da lista recém-criada
    const result = await db.getFirstAsync('SELECT id FROM listas ORDER BY id DESC LIMIT 1;');
    const listId = result?.id;

    if (!listId) {
      Alert.alert('Erro ao recuperar ID da lista');
      return;
    }

    // Salva os itens na tabela 'items'
    const allData = [...data, ...additionalInputs.filter(input => input).map(name => ({ id: null, name }))];
    await Promise.all(allData.map(item =>
      db.runAsync('INSERT INTO items (name, list_id) VALUES (?, ?);', [item.name, listId])
    ));

    Alert.alert('Dados salvos no banco SQLite');

    
       // 🔁 Após salvar, limpa tudo e inicia com um item novo (como handleAdd)
    const newId = '1';
    setData([{ id: newId, name: '' }]);
    setAdditionalInputs(['']);
    setListName('');
    setNewName('');
    setRefreshTrigger(prev => prev + 1);
      
   

  } catch (error) {
    console.log('Erro ao inserir dados:', error);
    Alert.alert('Erro ao inserir dados');
  }
};


  const handleChange = (text, id) => {
    setData(prevData =>
      prevData.map(item =>
        item.id === id ? { ...item, name: text } : item
      )
    );
  };

  const onPrintPress = () => {
    handlePrint(data, additionalInputs,listName);
  };

  const handleAdd = () => {
    const newId = (data.length + 1).toString();
    setData(prevData => [
      ...prevData,
      { id: newId, name: newName || `item ${newId}` }
    ]);
    setAdditionalInputs(prevInputs => [...prevInputs, '']); // Adiciona um novo input
    setNewName('');
    

  };

  const handleAdditionalInputChange = (text, index) => {
    const newInputs = [...additionalInputs];
    newInputs[index] = text;
    setAdditionalInputs(newInputs);
  };

  const renderItem = ({ item }) => (
    <View style={styles.item}>
      <TextInput
        style={styles.input}
        value={item.name}
        onChangeText={text => handleChange(text, item.id)}
      />
    </View>
  );


  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <TextInput
          style={styles.globalInput}
          placeholder="Nome da Lista"
          value={listName}
          onChangeText={setListName}
        />

        <FlatListPage
          data={data}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          style={styles.list}
          extraData={refreshTrigger}
          ItemSeparatorComponent={() => <View style={{ height: 25 }} />}
        />

        <TextInputComponent
          additionalInputs={additionalInputs}
           extraData={refreshTrigger}
          handleAdditionalInputChange={handleAdditionalInputChange}

        />
      </ScrollView>
      <TouchableOpacity style={styles.botao} onPress={handleAdd}>
        <Text style={styles.botaoText}>+</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.itm} onPress={onPrintPress}>
        <Text style={styles.imp}>Imprimir</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.ret} onPress={handleSubmit}>
        <Text style={styles.imp}>Salvar</Text>
      </TouchableOpacity>

    </KeyboardAvoidingView>
  );
};



const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    top: 40,
  },
    scrollContainer: {
    padding: 20,
    paddingBottom: 120, // espaço para os botões fixos
  },
  globalInput: {
    fontSize: 18,
    marginBottom: 1,
    padding:10,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    marginHorizontal: 104,
    marginVertical:11,
    bottom:50,
    top:-20,
    textAlign: 'center',
    marginHorizontal:50,

  },
    list: {
    flex: 1,
    bottom:-10,
    marginLeft:-20,
  
  },
  item: {
    padding: 3,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    marginBottom: 1,
    marginHorizontal: -10,
    top:10,
    paddingLeft:-5,
     
     
  },
  input: {
    fontSize: 18,
    marginBottom: 1,
    marginTop:-4,
    padding:0,
    marginHorizontal: 7,
    paddingLeft:10,
     
    
  },
  botao: {
    backgroundColor: 'gray',
    alignItems: 'center',
    borderRadius: 100,
    marginHorizontal: 110,
    paddingHorizontal: 20,
    padding: 10,
    left: 220,
    bottom: 150,
    position: 'absolute', // Faz o botão ficar fixo
    zIndex: 1,
  },
  botaoText: {
    color: 'white',
    fontSize: 20,
  },
  imp: {
    color: 'white',
    fontSize: 20,
  },
  itm: {
    backgroundColor: 'green',
    alignItems: 'center',
    borderRadius: 100,
    marginHorizontal: 110,
    paddingHorizontal: 20,
    padding: 1,
    left: 140,
    bottom: 50,
    position: 'absolute', // Faz o botão ficar fixo
    zIndex: 1,
  },
  ret: {

    backgroundColor: 'red',
    alignItems: 'center',
    borderRadius: 100,
    marginHorizontal: 110,
    paddingHorizontal: 30,
    right: 140,
    bottom: 50,
    position: 'absolute', // Faz o botão ficar fixo
    zIndex: 1, // Garante que o botão fique acima de outros elementos

  },
  ct: {
    top: 111,
  },
});

export default App;
