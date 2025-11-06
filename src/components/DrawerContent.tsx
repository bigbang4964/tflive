import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { DrawerContentScrollView, DrawerItem } from '@react-navigation/drawer';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/slices/authSlice';


export default function DrawerContent(props: any) {
const user = useSelector((state: any) => state.auth.user);
const dispatch = useDispatch();


const handleLogout = () => {
Alert.alert('Xác nhận', 'Bạn muốn đăng xuất khỏi ứng dụng?', [
{ text: 'Hủy', style: 'cancel' },
{ text: 'Đồng ý', onPress: () => { dispatch(logout()); props.navigation.replace('Login'); } }
]);
};


return (
<DrawerContentScrollView {...props} contentContainerStyle={{ flex: 1 }}>
<View style={styles.header}>
<Image source={ user?.shop_logo ? { uri: user.shop_logo } : require('../../assets/shop-placeholder.png') } style={styles.logo} />
<Text style={styles.shopName}>{user?.shop_name || 'Tên Shop'}</Text>
<Text style={styles.email}>{user?.email || ''}</Text>
</View>


<View style={styles.menu}>
<DrawerItem label="Chốt live Facebook" onPress={() => props.navigation.navigate('LiveFacebook')} />
<DrawerItem label="Chốt live TikTok" onPress={() => props.navigation.navigate('LiveTikTok')} />
<DrawerItem label="Đơn nháp" onPress={() => props.navigation.navigate('DraftOrders')} />
<DrawerItem label="Đơn bán hàng" onPress={() => props.navigation.navigate('Orders')} />
<DrawerItem label="Khách hàng" onPress={() => props.navigation.navigate('Customers')} />
<DrawerItem label="Sản phẩm" onPress={() => props.navigation.navigate('Products')} />
<DrawerItem label="Thống kê" onPress={() => props.navigation.navigate('Statistics')} />
</View>


<View style={styles.footer}>
<DrawerItem label="Cài đặt" onPress={() => props.navigation.navigate('Settings')} />
<TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
<Text style={{ color: 'white' }}>Đăng xuất</Text>
</TouchableOpacity>
</View>
</DrawerContentScrollView>
);
}


const styles = StyleSheet.create({
header: { padding: 20, alignItems: 'center', borderBottomWidth: 1, borderColor: '#eee' },
logo: { width: 80, height: 80, borderRadius: 40, marginBottom: 10 },
shopName: { fontWeight: 'bold', fontSize: 16 },
email: { color: '#666', fontSize: 12 },
menu: { flex: 1, paddingTop: 10 },
footer: { padding: 20, borderTopWidth: 1, borderColor: '#eee' },
logoutBtn: { backgroundColor: '#e74c3c', padding: 10, borderRadius: 6, alignItems: 'center' }
});