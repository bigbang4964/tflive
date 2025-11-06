import React, { useState } from 'react';
import { View, TextInput, Button, StyleSheet, Alert, ScrollView } from 'react-native';
import api from '../api/api';
import { useNavigation } from '@react-navigation/native';


export default function AddCustomerScreen() {
const nav = useNavigation();
const [name, setName] = useState('');
const [facebookId, setFacebookId] = useState('');
const [tiktokId, setTiktokId] = useState('');
const [phone, setPhone] = useState('');
const [address, setAddress] = useState('');


const save = async () => {
try {
await api.post('/customers', {
name, facebook_id: facebookId, tiktok_id: tiktokId, phone, address
});
Alert.alert('Thành công', 'Đã thêm khách hàng');
nav.goBack();
} catch {
Alert.alert('Lỗi', 'Không thể thêm khách hàng');
}
};


return (
<ScrollView contentContainerStyle={styles.container}>
<TextInput style={styles.input} placeholder="Tên khách hàng" value={name} onChangeText={setName} />
<TextInput style={styles.input} placeholder="Facebook ID" value={facebookId} onChangeText={setFacebookId} />
<TextInput style={styles.input} placeholder="TikTok ID" value={tiktokId} onChangeText={setTiktokId} />
<TextInput style={styles.input} placeholder="Số điện thoại" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
<TextInput style={styles.input} placeholder="Địa chỉ" value={address} onChangeText={setAddress} />
<Button title="Lưu" onPress={save} />
</ScrollView>
);
}


const styles = StyleSheet.create({ container:{ padding:20 }, input:{ borderWidth:1, marginBottom:12, padding:10, borderRadius:5 }});
