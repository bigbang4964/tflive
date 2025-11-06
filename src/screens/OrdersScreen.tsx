import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import api from '../api/api';
import { useDispatch, useSelector } from 'react-redux';
import { setOrders } from '../store/slices/orderSlice';

export default function OrdersScreen({ route, navigation }: any) {
  const orders = useSelector((state: any) => state.order.orders);
  const dispatch = useDispatch();
  const [q, setQ] = useState('');

  const fetchOrders = async () => {
    try { const res = await api.get('/orders'); dispatch(setOrders(res.data)); } catch (err) { console.log(err); }
  };

  useEffect(() => { fetchOrders(); }, []);

  useEffect(() => {
    if(route.params?.fromDrafts && route.params.items) {
      // create orders from draft items (simplified)
      const items = route.params.items;
      navigation.setParams({ fromDrafts: false });
      navigation.navigate('CreateOrder', { items }); // CreateOrder screen not included, you can implement
    }
  }, [route.params]);

  const handlePrint = (order:any) => Alert.alert('In', `In đơn ${order.id}`);
  const handleEdit = (order:any) => navigation.navigate('EditOrder', { order });
  const handleCancel = async (order:any) => {
    try { await api.put(`/orders/${order.id}`, { status: 'cancelled' }); fetchOrders(); } catch (err) { Alert.alert('Lỗi', 'Hủy thất bại'); }
  };

  const renderItem = ({ item }: any) => (
    <View style={styles.item}>
      <View style={{ flexDirection:'row', justifyContent:'space-between' }}>
        <View style={{ flexDirection:'row', alignItems:'center' }}>
          <View style={{ width:40, height:40, borderRadius:20, backgroundColor:'#ddd', marginRight:8 }} />
          <View>
            <Text style={{ fontWeight:'700' }}>{item.customer_name || 'Khách'}</Text>
            <Text>{item.contact || ''}</Text>
          </View>
        </View>
        <View style={{ flexDirection:'row', alignItems:'center' }}>
          <TouchableOpacity onPress={() => handlePrint(item)} style={styles.smallBtn}><Text>In</Text></TouchableOpacity>
          <TouchableOpacity onPress={() => handleEdit(item)} style={[styles.smallBtn,{backgroundColor:'#f1c40f'}]}><Text>Sửa</Text></TouchableOpacity>
          <TouchableOpacity onPress={() => handleCancel(item)} style={[styles.smallBtn,{backgroundColor:'#e74c3c'}]}><Text style={{color:'#fff'}}>Hủy</Text></TouchableOpacity>
        </View>
      </View>
      <Text style={{ marginTop:8, fontWeight:'700' }}>Tổng: {item.total}</Text>
      <Text style={{ color:'#999', marginTop:6 }}>{new Date(item.created_at).toLocaleString()}</Text>
    </View>
  );

  return (
    <View style={{ flex:1, padding:12 }}>
      <View style={{ flexDirection:'row', marginBottom:12 }}>
        <TextInput placeholder="Tìm mã đơn / Facebook id / sđt" value={q} onChangeText={setQ} style={{ flex:1, borderWidth:1, padding:8, borderRadius:6 }} />
        <TouchableOpacity style={{ marginLeft:8, backgroundColor:'#27ae60', padding:10, borderRadius:6 }} onPress={() => navigation.navigate('CreateOrder')}><Text style={{ color:'#fff' }}>Tạo đơn</Text></TouchableOpacity>
      </View>

      <FlatList data={orders.filter((o:any)=> !q || o.id.toString().includes(q) || o.contact?.includes(q))} keyExtractor={(i:any)=>i.id.toString()} renderItem={renderItem} />
    </View>
  );
}

const styles = StyleSheet.create({ item: { padding:12, borderBottomWidth:1, borderColor:'#eee' }, smallBtn: { padding:8, borderRadius:6, backgroundColor:'#ddd', marginHorizontal:6 } });
