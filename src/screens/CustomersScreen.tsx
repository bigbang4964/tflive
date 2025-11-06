import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import api from '../api/api';

export default function CustomersScreen({ navigation }: any) {
  const [q, setQ] = useState('');
  const [customers, setCustomers] = useState<any[]>([]);

  const fetchCustomers = async () => {
    try { const res = await api.get('/customers'); setCustomers(res.data); } catch (err) { console.log(err); }
  };

  useEffect(() => { fetchCustomers(); }, []);

  const renderItem = ({ item }: any) => (
    <View style={styles.item}>
      <View style={{ flexDirection:'row', justifyContent:'space-between' }}>
        <View style={{ flexDirection:'row', alignItems:'center' }}>
          <View style={{ width:40, height:40, borderRadius:20, backgroundColor:'#ddd', marginRight:8 }} />
          <View style={{ flex:1 }}>
            <Text style={{ fontWeight:'700' }}>{item.name}</Text>
            <Text>{item.facebook_id || item.tiktok_id || item.phone}</Text>
          </View>
        </View>
        <View style={{ alignItems:'flex-end' }}>
          <TouchableOpacity onPress={() => navigation.navigate('EditCustomer', { customer: item })} style={styles.smallBtn}><Text>Sửa</Text></TouchableOpacity>
          <TouchableOpacity onPress={() => Alert.alert('Xóa', 'Chức năng chưa triển khai')} style={[styles.smallBtn,{backgroundColor:'#e74c3c', marginTop:6}]}><Text style={{color:'#fff'}}>Xóa</Text></TouchableOpacity>
        </View>
      </View>

      <Text style={{ marginTop:8 }}>{item.address}</Text>
      <Text style={{ marginTop:6, color:'#666' }}>Đã mua: {item.total_orders} • Đã nhận: {item.total_received} • Tổng tiền: {item.total_spent} • Trạng thái: {item.status}</Text>
    </View>
  );

  return (
    <View style={{ flex:1, padding:12 }}>
      <View style={{ flexDirection:'row', marginBottom:12 }}>
        <TextInput placeholder="Tìm theo tên / facebook id / sđt" value={q} onChangeText={setQ} style={{ flex:1, borderWidth:1, padding:8, borderRadius:6 }} />
        <TouchableOpacity style={{ marginLeft:8, backgroundColor:'#3498db', padding:10, borderRadius:6 }} onPress={() => navigation.navigate('AddCustomer')}><Text style={{ color:'#fff' }}>Thêm</Text></TouchableOpacity>
      </View>

      <FlatList data={customers.filter(c => !q || c.name?.includes(q) || c.facebook_id?.includes(q) || c.tiktok_id?.includes(q) || c.phone?.includes(q))} keyExtractor={(i:any)=>i.id.toString()} renderItem={renderItem} />
    </View>
  );
}

const styles = StyleSheet.create({ item: { padding:12, borderBottomWidth:1, borderColor:'#eee' }, smallBtn: { padding:8, borderRadius:6, backgroundColor:'#ddd' } });
