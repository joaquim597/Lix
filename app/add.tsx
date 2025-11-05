import React, { useState, useEffect, useCallback } from 'react';
import {
  ScrollView,
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import FlatListPage from '../src/lista';
import TextInputComponent from '../src/bara';
import { handlePrint } from '../src/imir';
import { useRouter, useFocusEffect } from 'expo-router';
import { banco } from '../src/database';

const App = () => {
  const [db, setDb] = useState(null);
  const [data, setData] = useState([{ id: '1', name: '' }]);
  const [additionalInputs, setAdditionalInputs] = useState(['']);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [newName, setNewName] = useState('');
  const [listName, setListName] = useState('');

  const router = useRouter();

const reloadAndReset = () => {
  setData([{ id: '1', name: '' }]);
  setAdditionalInputs(['']);
  setNewName('');
  setListName('');
};


  // Quando a tela entra em foco
  useFocusEffect(
    useCallback(() => {
      reloadAndReset();
    }, [db, refreshTrigger])
  );

useEffect(() => {
  (async () => {
    const database = await banco();
    if (!database) {
      console.log('Erro: banco não inicializado');
      return;
    }
    setDb(database);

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
  })();
}, []);



  // Inserção de dados no banco
  const handleSubmit = async () => {
    if (!db) {
      Alert.alert('Banco de dados ainda não foi inicializado');
      return;
    }

    if (!listName.trim()) {
      Alert.alert('Digite o nome da lista');
      return;
    }

    try {
      // 1️⃣ Insere o nome da lista
      await db.runAsync('INSERT INTO listas (list_name) VALUES (?);', [listName]);

      // 2️⃣ Pega o ID da lista recém-criada
      const result = await db.getFirstAsync('SELECT id FROM listas ORDER BY id DESC LIMIT 1;');
      const listId = result?.id;
      if (!listId) throw new Error('Erro ao recuperar o ID da lista');

  const allData = [
  ...data.map(item => ({ name: item.name })), // mantém todos, até vazios

];

      console.log('Itens que serão salvos:', allData);

      // 4️⃣ Cria um comando SQL com todos os INSERTs
      if (allData.length > 0) {
        const inserts = allData
          .map(
            item =>
              `INSERT INTO items (name, list_id) VALUES ('${item.name.replace(/'/g, "''")}', ${listId});`
          )
          .join('\n');
        await db.execAsync(inserts);
      }

      // 5️⃣ Limpa os estados
      setData([{ id: '1', name: '' }]);
      setAdditionalInputs(['']);
      setListName('');
      setNewName('');

      Alert.alert('Dados salvos com sucesso!');

      // 6️⃣ Atualiza a tela
      setTimeout(() => {
        setRefreshTrigger(prev => prev + 1);
        router.push('/');
      }, 300);
    } catch (error) {
      console.log('Erro ao inserir dados:', error);
      Alert.alert('Erro ao inserir dados');
    }
  };

  // Atualiza item da lista principal
  const handleChange = (text: string, id: string) => {
    setData(prevData =>
      prevData.map(item => (item.id === id ? { ...item, name: text } : item))
    );
  };

  // Impressão dos dados
  const onPrintPress = () => {
    handlePrint(data, additionalInputs, listName);
  };

  // Adiciona novo item na lista
  const handleAdd = () => {
    const newId = Date.now().toString(); 
    setData(prevData => [
      ...prevData,
      { id: newId, name: newName || `item` },
    ]);
    setAdditionalInputs(prevInputs => [...prevInputs, '']);
    setNewName('');
  };

  // Atualiza os TextInputs adicionais
  const handleAdditionalInputChange = (text: string, index: number) => {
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
