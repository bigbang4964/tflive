import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, RefreshControl, ScrollView } from 'react-native';
import api from '../api/api';


export default function HomeScreen({ navigation }: any) {
const [stats, setStats] = useState<any>({ totalLive: 0, draftOrders: 0, shippedOrders: 0, revenue: 0 });
const [refreshing, setRefreshing] = useState(false);


const fetchStats = async () => {
try {
const res = await api.get('/statistics?filter=today');
setStats(res.data);
} catch (err) {
console.log('fetchStats', err);
}
};


useEffect(() => { fetchStats(); }, []);


return (
<ScrollView contentContainerStyle={styles.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchStats} />}>
<Text style={styles.title}>Thống kê hôm nay</Text>


<View style={styles.cardRow}>
<View style={styles.card}><Text style={styles.cardNum}>{stats.totalLive}</Text><Text>Tổng phiên live</Text></View>
<View style={styles.card}><Text style={styles.cardNum}>{stats.draftOrders}</Text><Text>Đơn nháp</Text></View>
</View>


<View style={styles.cardRow}>
<View style={styles.card}><Text style={styles.cardNum}>{stats.shippedOrders}</Text><Text>Đơn xuất đi</Text></View>
<View style={styles.card}><Text style={styles.cardNum}>{stats.revenue}</Text><Text>Doanh thu</Text></View>
</View>


<TouchableOpacity style={styles.button} onPress={() => navigation.openDrawer()}>
<Text style={{ color: 'white' }}>Mở Menu</Text>
</TouchableOpacity>
</ScrollView>
);
}


const styles = StyleSheet.create({
container: { padding: 20 },
title: { fontSize: 20, fontWeight: '700', marginBottom: 20 },
cardRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
card: { flex: 1, padding: 16, marginHorizontal: 6, borderRadius: 8, backgroundColor: '#fff', elevation: 2, alignItems: 'center' },
cardNum: { fontSize: 22, fontWeight: '700' },
button: { marginTop: 20, backgroundColor: '#3498db', padding: 12, borderRadius: 8, alignItems: 'center' }
});