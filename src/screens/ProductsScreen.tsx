import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import api from '../api/api';

export default function ProductsScreen({ navigation }: any) {
  const [q, setQ] = useState('');
  const [products, setProducts] = useState<any[]>([]);

  const fetchProducts = async () => {
    try { const res = await api.get('/products'); setProducts(res.data); } catch (err) { console.log(err); }
  };

  useEffect(() => { fetchProducts(); }, []);

  const renderItem = ({ item }: any) => (
    <View style={styles.item}>
      <View style={{ flexDirection:'row', alignItems:'center', justifyContent:'space-between' }}>
        <View style={{ flexDirection:'row', alignItems:'center' }}>
          <View style={{ width:48, height:48, borderRadius:6, backgroundColor:'#eee', marginRight:10 }} />
          <View>
            <Text style={{ fontWeight:'700' }}>{item.name}</Text>
            <Text>{item.unit} • {item.price}</Text>
          </View>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('EditProduct', { product: item })} style={styles.smallBtn}><Text>Sửa</Text></TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={{ flex:1, padding:12 }}>
      <View style={{ flexDirection:'row', marginBottom:12 }}>
        <TextInput placeholder="Tìm mã / tên sản phẩm" value={q} onChangeText={setQ} style={{ flex:1, borderWidth:1, padding:8, borderRadius:6 }} />
        <TouchableOpacity style={{ marginLeft:8, backgroundColor:'#3498db', padding:10, borderRadius:6 }} onPress={() => navigation.navigate('AddProduct')}><Text style={{ color:'#fff' }}>Thêm</Text></TouchableOpacity>
      </View>

      <FlatList data={products.filter(p => !q || p.code?.includes(q) || p.name?.includes(q))} keyExtractor={(i:any)=>i.id.toString()} renderItem={renderItem} />
    </View>
  );
}

const styles = StyleSheet.create({ item: { padding:12, borderBottomWidth:1, borderColor:'#eee' }, smallBtn: { padding:8, borderRadius:6, backgroundColor:'#ddd' } });
