// src/screens/CreateOrderScreen.tsx
import React, { useEffect, useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput,
  Alert, Modal, ActivityIndicator, Pressable, KeyboardAvoidingView, Platform, SafeAreaView,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainStackParamList } from '../navigation/types';
import api from '../api/api';
import PrinterService from '../services/BluetoothPrinterService';
import { getErrorMessage } from "../utils/errors";

type Props = NativeStackScreenProps<MainStackParamList, 'CreateOrder'>;

type Product = {
  id: number | string;
  name: string;
  price: number;
  code?: string;
};

type OrderItem = {
  product_id: string | number;
  name: string;
  qty: number;
  price: number;
};

type Customer = {
  id: number | string;
  name: string;
  phone?: string;
  facebook_id?: string;
  tiktok_id?: string;
};

export default function CreateOrderScreen({ route, navigation }: Props) {
  const selectedDrafts = route.params?.drafts || [];
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [customerModalVisible, setCustomerModalVisible] = useState(false);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [custQuery, setCustQuery] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => { loadProducts(); }, []);

  const loadProducts = async () => {
    try {
      setLoadingProducts(true);
      const r = await api.get('/products');
      setProducts(r.data || []);
    } catch (e) {
      console.log('loadProducts', e);
      Alert.alert('Lỗi', getErrorMessage(e));
    } finally {
      setLoadingProducts(false);
    }
  };

  const addItem = (prod: Product) => {
    setItems(prev => {
      const idx = prev.findIndex(p => p.product_id === prod.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: copy[idx].qty + 1 };
        return copy;
      }
      return [...prev, { product_id: prod.id, name: prod.name, qty: 1, price: prod.price }];
    });
  };

  const incQty = (index: number) => {
    setItems(prev => prev.map((it, i) => i === index ? { ...it, qty: it.qty + 1 } : it));
  };
  const decQty = (index: number) => {
    setItems(prev => {
      const copy = [...prev];
      if (copy[index].qty > 1) copy[index].qty -= 1;
      else copy.splice(index, 1);
      return copy;
    });
  };

  const removeItem = (index: number) => {
    setItems(prev => prev.filter((_, i) => i !== index));
  };

  const subtotal = useMemo(() => items.reduce((s, it) => s + it.price * it.qty, 0), [items]);
  const discountAmount = useMemo(() => Math.round((subtotal * (discountPercent || 0)) / 100), [subtotal, discountPercent]);
  const total = useMemo(() => subtotal - discountAmount, [subtotal, discountAmount]);

  const openCustomerModal = async () => {
    setCustomerModalVisible(true);
    await loadCustomers('');
  };

  const loadCustomers = async (q = '') => {
    try {
      const r = await api.get('/customers', { params: { q } });
      setCustomers(r.data || []);
    } catch (e) {
      console.log('loadCustomers', e);
      Alert.alert('Lỗi', getErrorMessage(e));
    }
  };

  const onSelectCustomer = (c: Customer) => {
    setCustomer(c);
    setCustomerModalVisible(false);
  };

  const onAddCustomer = () => {
    setCustomerModalVisible(false);
    navigation.navigate('AddCustomer');
  };

  const submit = async () => {
    if (items.length === 0) { Alert.alert('Ghi chú', 'Giỏ hàng đang trống'); return; }

    setCreating(true);
    try {
      const payload: any = {
        customer_id: customer?.id || null,
        drafts: selectedDrafts || [],
        items,
        discount_percent: discountPercent || 0,
        total,
      };
      const res = await api.post('/orders', payload);
      const order = res.data;
      Alert.alert('Thành công', `Tạo đơn #${order.id || order.code || ''}`);
      try {
        await PrinterService.printInvoice(order);
      } catch (printErr: unknown) {
        console.warn('Printer error', printErr);
        Alert.alert('Lưu ý', 'Đơn đã tạo nhưng in thất bại: ' + getErrorMessage(printErr));
      }
      navigation.goBack();
    } catch (err: unknown) {
      console.log('create order', err);
      Alert.alert('Lỗi', getErrorMessage(err));
    } finally {
      setCreating(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
        <View style={styles.left}>
          <Text style={styles.sectionTitle}>Danh sách sản phẩm</Text>
          {loadingProducts ? <ActivityIndicator /> : (
            <FlatList
              data={products}
              keyExtractor={(p) => String(p.id)}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.productRow} onPress={() => addItem(item)}>
                  <View>
                    <Text style={styles.prodName}>{item.name}</Text>
                    <Text style={styles.prodCode}>{item.code || ''}</Text>
                  </View>
                  <Text style={styles.prodPrice}>{item.price}đ</Text>
                </TouchableOpacity>
              )}
            />
          )}
        </View>

        <View style={styles.right}>
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Khách hàng</Text>
            {customer ? (
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View>
                  <Text style={{ fontWeight: '700' }}>{customer.name}</Text>
                  <Text style={{ color: '#666' }}>{customer.phone || customer.facebook_id || customer.tiktok_id}</Text>
                </View>
                <TouchableOpacity onPress={() => setCustomer(null)} style={styles.smallBtn}>
                  <Text>Hủy</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <TouchableOpacity onPress={openCustomerModal} style={[styles.btn, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.btnText}>Chọn khách</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => navigation.navigate('AddCustomer')} style={styles.btnOutline}>
                  <Text>Thêm</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          <View style={[styles.card, { flex: 1 }]}>
            <Text style={styles.sectionTitle}>Giỏ hàng</Text>
            {items.length === 0 ? <Text style={{ color: '#999' }}>Chưa có sản phẩm</Text> : (
              <FlatList
                data={items}
                keyExtractor={(_, i) => String(i)}
                renderItem={({ item, index }) => (
                  <View style={styles.cartRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontWeight: '700' }}>{item.name}</Text>
                      <Text style={{ color: '#666' }}>{item.price}đ</Text>
                    </View>
                    <View style={styles.qtyBox}>
                      <TouchableOpacity onPress={() => decQty(index)} style={styles.qtyBtn}><Text>-</Text></TouchableOpacity>
                      <Text style={styles.qtyText}>{item.qty}</Text>
                      <TouchableOpacity onPress={() => incQty(index)} style={styles.qtyBtn}><Text>+</Text></TouchableOpacity>
                    </View>
                    <View style={{ width: 70, alignItems: 'flex-end' }}>
                      <Text style={{ fontWeight: '700' }}>{item.price * item.qty}đ</Text>
                      <TouchableOpacity onPress={() => removeItem(index)} style={{ marginTop: 6 }}>
                        <Text style={{ color: '#e74c3c' }}>Xóa</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              />
            )}
          </View>

          <View style={styles.card}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text>Tạm tính</Text>
              <Text>{subtotal}đ</Text>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
              <TextInput
                keyboardType="numeric"
                value={String(discountPercent)}
                onChangeText={(t) => {
                  const v = parseFloat(t.replace(/[^0-9.]/g, '')) || 0;
                  setDiscountPercent(v);
                }}
                style={styles.discountInput}
                placeholder="Giảm %"
              />
              <Text style={{ marginLeft: 8 }}>Giảm: {discountAmount}đ</Text>
            </View>

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 12, alignItems: 'center' }}>
              <Text style={{ fontWeight: '700' }}>Tổng</Text>
              <Text style={{ fontWeight: '700', fontSize: 18 }}>{total}đ</Text>
            </View>

            <View style={{ flexDirection: 'row', marginTop: 12 }}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.btnOutline, { flex: 1, marginRight: 8 }]}>
                <Text>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={submit} style={[styles.btn, { flex: 1 }]} disabled={creating}>
                {creating ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Tạo & In</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <Modal visible={customerModalVisible} animationType="slide" onRequestClose={() => setCustomerModalVisible(false)}>
          <SafeAreaView style={{ flex: 1 }}>
            <View style={{ padding: 12, flex: 1 }}>
              <View style={{ flexDirection: 'row', marginBottom: 12 }}>
                <TextInput
                  placeholder="Tìm tên / sđt / facebook id"
                  value={custQuery}
                  onChangeText={(t) => { setCustQuery(t); loadCustomers(t); }}
                  style={styles.searchInput}
                />
                <Pressable onPress={onAddCustomer} style={[styles.btnOutline, { marginLeft: 8, justifyContent: 'center' }]}>
                  <Text>Thêm mới</Text>
                </Pressable>
              </View>

              <FlatList
                data={customers}
                keyExtractor={(c) => String((c as Customer).id)}
                renderItem={({ item }) => (
                  <TouchableOpacity style={styles.custRow} onPress={() => onSelectCustomer(item)}>
                    <View>
                      <Text style={{ fontWeight: '700' }}>{item.name}</Text>
                      <Text style={{ color: '#666' }}>{item.phone || item.facebook_id || item.tiktok_id}</Text>
                    </View>
                    <Text>Chọn</Text>
                  </TouchableOpacity>
                )}
              />

              <View style={{ marginTop: 12 }}>
                <TouchableOpacity onPress={() => setCustomerModalVisible(false)} style={[styles.btnOutline, { padding: 12 }]}>
                  <Text>Đóng</Text>
                </TouchableOpacity>
              </View>
            </View>
          </SafeAreaView>
        </Modal>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, flexDirection: 'row', backgroundColor: '#f5f7fb' },
  left: { flex: 2, padding: 12 },
  right: { flex: 1.2, padding: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 8 },
  productRow: { padding: 12, backgroundColor: '#fff', marginBottom: 8, borderRadius: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  prodName: { fontWeight: '700' },
  prodCode: { color: '#999' },
  prodPrice: { fontWeight: '700' },
  card: { backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 12 },
  btn: { backgroundColor: '#2d9cdb', padding: 12, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '700' },
  btnOutline: { borderWidth: 1, borderColor: '#ddd', padding: 12, borderRadius: 8, alignItems: 'center' },
  cartRow: { flexDirection: 'row', paddingVertical: 10, borderBottomWidth: 1, borderColor: '#eee', alignItems: 'center' },
  qtyBox: { flexDirection: 'row', alignItems: 'center', marginRight: 12 },
  qtyBtn: { width: 30, height: 30, borderRadius: 6, borderWidth: 1, borderColor: '#ddd', alignItems: 'center', justifyContent: 'center' },
  qtyText: { paddingHorizontal: 8, minWidth: 28, textAlign: 'center' },
  smallBtn: { padding: 8, borderRadius: 6, backgroundColor: '#eee' },
  discountInput: { borderWidth: 1, borderColor: '#ddd', borderRadius: 6, padding: 8, width: 100 },
  searchInput: { flex: 1, borderWidth: 1, borderColor: '#ddd', borderRadius: 6, padding: 8 },
  custRow: { padding: 12, borderBottomWidth: 1, borderColor: '#eee', flexDirection: 'row', justifyContent: 'space-between' },
});
