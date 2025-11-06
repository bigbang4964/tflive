import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';

export default function SettingsScreen() {
  const nav = useNavigation();
  const [shopName, setShopName] = useState('');
  const [email, setEmail] = useState('');
  const [logo, setLogo] = useState('');

  const loadSettings = async () => {
    const name = await AsyncStorage.getItem('shop_name');
    const mail = await AsyncStorage.getItem('shop_email');
    const lg = await AsyncStorage.getItem('shop_logo');
    setShopName(name || '');
    setEmail(mail || '');
    setLogo(lg || '');
  };

  React.useEffect(() => { loadSettings(); }, []);

  const saveSettings = async () => {
    await AsyncStorage.setItem('shop_name', shopName);
    await AsyncStorage.setItem('shop_email', email);
    await AsyncStorage.setItem('shop_logo', logo);
    Alert.alert('Lưu thành công');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Cài đặt cửa hàng</Text>

      <TextInput style={styles.input} placeholder="Tên shop" value={shopName} onChangeText={setShopName} />
      <TextInput style={styles.input} placeholder="Email đăng nhập" value={email} onChangeText={setEmail} />
      <TextInput style={styles.input} placeholder="URL logo" value={logo} onChangeText={setLogo} />

      <Button title="Lưu" onPress={saveSettings} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginBottom: 12 },
});