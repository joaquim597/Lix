// FlatListPage.js
import React from 'react';
import { View, FlatList,StyleSheet } from 'react-native';

const FlatListPage = ({ data, renderItem }) => {
  return (
    <View style={styles.container}>
      <FlatList
        data={data}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        style={styles.list}
        ItemSeparatorComponent={() => <View style={{ height: 38 }} />} // Espaço de 10px entre os itens
        />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    marginHorizontal: 100,
    right: 110,
  },
  list: {
    flex: 1,
    bottom:-10,
    marginLeft:-20,
    marginVertical:10,
  
  },
});

export default FlatListPage;
