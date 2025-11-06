import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import LoginScreen from '../screens/Auth/LoginScreen';
import RegisterScreen from '../screens/Auth/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import LiveFacebookScreen from '../screens/LiveFacebookScreen';
import LiveTikTokScreen from '../screens/LiveTikTokScreen';
import DraftOrdersScreen from '../screens/DraftOrdersScreen';
import OrdersScreen from '../screens/OrdersScreen';
import CustomersScreen from '../screens/CustomersScreen';
import ProductsScreen from '../screens/ProductsScreen';
import StatisticsScreen from '../screens/StatisticsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import DrawerContent from '../components/DrawerContent';


const Stack = createNativeStackNavigator();
const Drawer = createDrawerNavigator();


function MainDrawer() {
return (
<Drawer.Navigator
screenOptions={{ headerShown: true }}
drawerContent={(props) => <DrawerContent {...props} />}
>
<Drawer.Screen name="Home" component={HomeScreen} />
<Drawer.Screen name="LiveFacebook" component={LiveFacebookScreen} options={{ title: 'Chốt live Facebook' }} />
<Drawer.Screen name="LiveTikTok" component={LiveTikTokScreen} options={{ title: 'Chốt live TikTok' }} />
<Drawer.Screen name="DraftOrders" component={DraftOrdersScreen} options={{ title: 'Đơn nháp' }} />
<Drawer.Screen name="Orders" component={OrdersScreen} options={{ title: 'Đơn bán hàng' }} />
<Drawer.Screen name="Customers" component={CustomersScreen} options={{ title: 'Khách hàng' }} />
<Drawer.Screen name="Products" component={ProductsScreen} options={{ title: 'Sản phẩm' }} />
<Drawer.Screen name="Statistics" component={StatisticsScreen} options={{ title: 'Thống kê' }} />
<Drawer.Screen name="Settings" component={SettingsScreen} />
</Drawer.Navigator>
);
}


export default function AppNavigator() {
return (
<Stack.Navigator screenOptions={{ headerShown: false }}>
<Stack.Screen name="Login" component={LoginScreen as any} />
<Stack.Screen name="Register" component={RegisterScreen as any} />
<Stack.Screen name="Main" component={MainDrawer} />
</Stack.Navigator>
);
}