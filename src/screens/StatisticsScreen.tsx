import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import api from '../api/api';

const OPTIONS = [ 'day', 'week', 'month', '3months', '6months', 'year' ];

export default function StatisticsScreen() {
  const [filter, setFilter] = useState('day');
  const [data, setData] = useState<any>({ totalLive:0, draftOrders:0, shippedOrders:0, revenue:0 });

  const fetch = async (f = filter) => {
    try { const res = await api.get(`/statistics?filter=${f}`); setData(res.data); } catch (err) { console.log(err); }
  };

  useEffect(() => { fetch(); }, [filter]);

  return (
    <View style={{ flex:1, padding:12 }}>
      <Text style={{ fontSize:18, fontWeight:'700', marginBottom:12 }}>Thống kê</Text>
      <View style={{ flexDirection:'row', flexWrap:'wrap', marginBottom:12 }}>
        {OPTIONS.map(o => (
          <TouchableOpacity key={o} onPress={() => setFilter(o)} style={[styles.opt, filter===o && styles.optActive]}>
            <Text style={ filter===o ? { color:'white' } : undefined }>{o}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.card}><Text style={styles.num}>{data.totalLive}</Text><Text>Tổng phiên live</Text></View>
      <View style={styles.card}><Text style={styles.num}>{data.draftOrders}</Text><Text>Tổng đơn nháp</Text></View>
      <View style={styles.card}><Text style={styles.num}>{data.shippedOrders}</Text><Text>Tổng đơn xuất đi</Text></View>
      <View style={styles.card}><Text style={styles.num}>{data.revenue}</Text><Text>Doanh thu</Text></View>
    </View>
  );
}

const styles = StyleSheet.create({ opt: { padding:8, borderRadius:6, borderWidth:1, marginRight:8, marginBottom:8 }, optActive: { backgroundColor:'#3498db', borderColor:'#3498db' }, card: { padding:12, backgroundColor:'#fff', marginVertical:8, borderRadius:8 }, num: { fontSize:18, fontWeight:'700' } });
