import React, { useState } from 'react';
import { View, TextInput, Button, Text, StyleSheet, Alert } from 'react-native';
import api from '../../api/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const login = async () => {
    try {
      const res = await api.post('/auth/login', { email, password });
      await AsyncStorage.setItem('token', res.data.token);
      navigation.replace('Main');
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.error || 'Đăng nhập thất bại');
    }
  }

  return (
    <View style={styles.container}>
      <TextInput placeholder="Email" value={email} onChangeText={setEmail} style={styles.input}/>
      <TextInput placeholder="Mật khẩu" value={password} onChangeText={setPassword} secureTextEntry style={styles.input}/>
      <Button title="Đăng nhập" onPress={login}/>
      <Text style={styles.register} onPress={() => navigation.navigate('Register')}>Đăng ký</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, justifyContent:'center', padding:20 },
  input: { borderWidth:1, marginBottom:10, padding:10, borderRadius:5 },
  register: { color:'blue', marginTop:10, textAlign:'center' }
});
