import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, TextInput, Button, View, FlatList } from 'react-native';
import { useEffect, useState } from 'react';
import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('coursedb');
import React from 'react';

export default function App() {
  const [credit, setCredit] = React.useState('');
  const [title, setTitle] = React.useState('');
  const [courses, setCourses] = useState([]);

  const initialize = async () => {
    try {
      await db.execAsync(`
      CREATE TABLE IF NOT EXISTS course (id INTEGER PRIMARY KEY NOT NULL, credits INT, title TEXT);
    `);
      // Todo: update the course list
    } catch (error) {
      console.error('Could not open database', error);
    }
  }

  useEffect(() => { initialize() }, []);

  const saveItem = async () => {
    try {
      await db.runAsync('INSERT INTO course (title, credits) VALUES (?, ?)', title, credit);
      updateList();
      setCredit('');
      setTitle('');
    } catch (error) {
      console.error('Could not add item', error);
    }
  };

  const updateList = async () => {
    try {
      const list = await db.getAllAsync('SELECT * from course');
      setCourses(list);
    } catch (error) {
      console.error('Could not get items', error);
    }
  }

  const deleteItem = async (id) => {
    try {
      await db.runAsync('DELETE FROM course WHERE id=?', id);
      await updateList();
    }
    catch (error) {
      console.error('Could not delete item', error);
    }
  }

  return (
    <View style={styles.container}>
      <TextInput
        placeholder='Title'
        onChangeText={title => setTitle(title)}
        value={title} />
      <TextInput
        placeholder='Credits'
        keyboardType='numeric'
        onChangeText={credit => setCredit(credit)}
        value={credit} />
      <Button onPress={saveItem} title="Save" />
      <FlatList
        data={courses}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) =>
          <View>
            <Text>{item.title}</Text>
            <Text>{item.credits} </Text>
            <Text style={{ color: '#ff0000' }} onPress={() => deleteItem(item.id)}>Done</Text>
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
});
