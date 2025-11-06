import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import api from '../api/api';
import { useDispatch, useSelector } from 'react-redux';
import { setDrafts, removeDraft } from '../store/slices/draftSlice';

export default function DraftOrdersScreen({ navigation }: any) {
  const drafts = useSelector((state: any) => state.draft.drafts);
  const dispatch = useDispatch();
  const [q, setQ] = useState('');

  const fetchDrafts = async () => {
    try {
      const res = await api.get('/draft-orders');
      dispatch(setDrafts(res.data));
    } catch (err) { console.log(err); }
  };

  useEffect(() => { fetchDrafts(); }, []);

  const handleCreateInvoice = () => {
    // find checked items; for simplicity assume single selection flow
    const checked = drafts.filter((d:any) => d.checked);
    if(!checked.length) { Alert.alert('Ghi chú', 'Chọn tối thiểu 1 đơn nháp để tạo hóa đơn'); return; }
    navigation.navigate('Orders', { fromDrafts: true, items: checked });
  };

  const handlePrint = (item:any) => { Alert.alert('In', `In đơn nháp ${item.id} (chưa tích hợp)`); };
  const handleDelete = async (id:number) => {
    try { await api.delete(`/draft-orders/${id}`); dispatch(removeDraft(id)); } catch (err) { Alert.alert('Lỗi', 'Xóa thất bại'); }
  };

  const renderItem = ({ item }: any) => (
    <View style={styles.item}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ width:40, height:40, borderRadius:20, backgroundColor:'#ddd', marginRight:8 }} />
          <View>
            <Text style={{ fontWeight:'700' }}>{item.customer_name || 'Khách'}</Text>
            <Text>{item.social_id || ''}</Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity onPress={() => handlePrint(item)} style={styles.smallBtn}><Text>In</Text></TouchableOpacity>
          <TouchableOpacity onPress={() => handleDelete(item.id)} style={[styles.smallBtn,{backgroundColor:'#e74c3c'}]}><Text style={{color:'#fff'}}>Xóa</Text></TouchableOpacity>
          <TouchableOpacity onPress={() => { /* toggle checked */ item.checked = !item.checked; dispatch(setDrafts([...drafts])); }} style={styles.checkbox}><Text>{item.checked ? '✓' : ''}</Text></TouchableOpacity>
        </View>
      </View>
      <Text style={{ marginTop:8 }}>{item.comment}</Text>
      <Text style={{ color:'#999', marginTop:6 }}>{new Date(item.created_at).toLocaleString()}</Text>
    </View>
  );

  return (
    <View style={{ flex:1, padding:12 }}>
      <View style={{ flexDirection:'row', marginBottom:12 }}>
        <TextInput placeholder="Tìm theo mã / Facebook id / TikTok id" value={q} onChangeText={setQ} style={{ flex:1, borderWidth:1, padding:8, borderRadius:6 }} />
        <TouchableOpacity style={{ marginLeft:8, backgroundColor:'#27ae60', padding:10, borderRadius:6 }} onPress={handleCreateInvoice}><Text style={{ color:'#fff' }}>Tạo hóa đơn</Text></TouchableOpacity>
      </View>

      <FlatList data={drafts.filter((d:any)=> !q || d.id.toString().includes(q) || d.social_id?.includes(q))} keyExtractor={(i:any)=>i.id.toString()} renderItem={renderItem} />
    </View>
  );
}

const styles = StyleSheet.create({
  item: { padding:12, borderBottomWidth:1, borderColor:'#eee' },
  smallBtn: { padding:8, borderRadius:6, backgroundColor:'#ddd', marginHorizontal:6 },
  checkbox: { marginLeft:8, borderWidth:1, padding:6, borderRadius:4 }
});