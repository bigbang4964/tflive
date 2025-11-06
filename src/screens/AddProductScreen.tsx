import React, { useState } from 'react';
import { View, TextInput, Button, StyleSheet, Alert, ScrollView } from 'react-native';
import api from '../api/api';
import { useNavigation } from '@react-navigation/native';


export default function AddProductScreen() {
const nav = useNavigation();
const [name, setName] = useState('');
const [code, setCode] = useState('');
const [unit, setUnit] = useState('');
const [price, setPrice] = useState('');


const save = async () => {
try {
await api.post('/products', {
name, code, unit, price: Number(price)
});
Alert.alert('Thành công', 'Đã thêm sản phẩm');
nav.goBack();
} catch {
Alert.alert('Lỗi', 'Không thể thêm sản phẩm');
}
};


return (
<ScrollView contentContainerStyle={styles.container}>
<TextInput style={styles.input} placeholder="Tên sản phẩm" value={name} onChangeText={setName} />
<TextInput style={styles.input} placeholder="Mã sản phẩm" value={code} onChangeText={setCode} />
<TextInput style={styles.input} placeholder="Đơn vị (vd: cái, hộp)" value={unit} onChangeText={setUnit} />
<TextInput style={styles.input} placeholder="Giá bán" value={price} onChangeText={setPrice} keyboardType="decimal-pad" />
<Button title="Lưu" onPress={save} />
</ScrollView>
);
}


const styles = StyleSheet.create({ container:{ padding:20 }, input:{ borderWidth:1, marginBottom:12, padding:10, borderRadius:5 }});
