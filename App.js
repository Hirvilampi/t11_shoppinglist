import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, TextInput, Button, View, FlatList, Alert } from 'react-native';
import { useEffect, useState } from 'react';
import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('shoppinglistdb');
import React from 'react';

export default function App() {
  const [amount, setAmount] = React.useState('');
  const [product, setProduct] = React.useState('');
  const [items, setItems] = useState([]);

  const initialize = async () => {
    try {
      await db.execAsync(`
      CREATE TABLE IF NOT EXISTS shoppinglist (id INTEGER PRIMARY KEY NOT NULL, amounts TEXT, product TEXT);
    `);
      // Todo: update the shoppinglist list
    } catch (error) {
      console.error('Could not open database', error);
    }
  }

  useEffect(() => { initialize() }, []);

  const saveItem = async () => {
    if (!title) {
      Alert.alert('Title is empty, not saving.');
      return;
    }
    try {
      await db.runAsync('INSERT INTO shoppinglist (product, amounts) VALUES (?, ?)', product, amount);
      updateList();
 //     console.log('Saved product:', product, 'amount:', amount );
      setAmount('');
      setProduct('');
    } catch (error) {
      console.error('Could not add item', error);
    }
  };

  const updateList = async () => {
    try {
      const list = await db.getAllAsync('SELECT * from shoppinglist');
      setItems(list);
  //    console.log('Current items:', list);  
    } catch (error) {
      console.error('Could not get items', error);
    }
  }

  const deleteItem = async (id) => {
    try {
      await db.runAsync('DELETE FROM shoppinglist WHERE id=?', id);
      await updateList();
    }
    catch (error) {
      console.error('Could not delete item', error);
    }
  }

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder='Products'
        onChangeText={product => setProduct(product)}
        value={product} />
      <TextInput
      style={styles.input}
        placeholder='Amount'
        onChangeText={amount => setAmount(amount)}
        value={amount} />
      <Button onPress={saveItem} title="Save" />
      <FlatList
        data={items}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) =>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', padding: 3}}>
            <Text style={{fontSize: 20 }}>{`${item.product}, ${item.amounts}  `}</Text>
            <Text style={{ color: '#0000ff', fontSize: 20 }} onPress={() => deleteItem(item.id)}>Bought</Text>
          </View>
        }

      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 80,
  },
  input: {
    width: 250,
    borderColor: 'gray',
    borderWidth: 1,

    padding: 10,
  }
});
