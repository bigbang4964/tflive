import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Alert,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  Button,
  ScrollView,
} from "react-native";
import api from "../api/api";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { MainStackParamList } from "../navigation/types";
import PrinterService from '../services/BluetoothPrinterService';
import { getErrorMessage } from "../utils/errors";

type Props = NativeStackScreenProps<MainStackParamList, "EditOrder">;

type OrderItem = {
  product_id: number;
  name: string;
  qty: number;
  price: number;
};

type Product = {
  id: number;
  name: string;
  price: number;
};

type Customer = {
  id: number;
  name: string;
  phone: string;
};

export default function EditOrderScreen({ route, navigation }: Props) {
  const order = route.params?.order;
  const [products, setProducts] = useState<Product[]>([]);
  const [items, setItems] = useState<OrderItem[]>(order?.items || []);
  const [customer, setCustomer] = useState<Customer | null>(
    order?.customer || null
  );
  const [discount, setDiscount] = useState<number>(order?.discount || 0);
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [newCustomerName, setNewCustomerName] = useState("");
  const [newCustomerPhone, setNewCustomerPhone] = useState("");

  const total = items.reduce((sum, i) => sum + i.qty * i.price, 0);
  const finalTotal = total - discount;

  useEffect(() => {
    loadProducts();
    loadCustomers();
  }, []);

  const loadProducts = async () => {
    try {
      const r = await api.get("/products");
      setProducts(r.data);
    } catch (e) {
      Alert.alert("Lỗi", "Không tải được sản phẩm");
    }
  };

  const loadCustomers = async () => {
    try {
      const r = await api.get("/customers");
      setCustomers(r.data);
    } catch (e) {
      console.log("Lỗi tải khách hàng");
    }
  };

  const addItem = (p: Product) => {
    const exist = items.find((i) => i.product_id === p.id);
    if (exist) {
      setItems((prev) =>
        prev.map((i) =>
          i.product_id === p.id ? { ...i, qty: i.qty + 1 } : i
        )
      );
    } else {
      setItems([...items, { product_id: p.id, name: p.name, qty: 1, price: p.price }]);
    }
  };

  const updateQty = (id: number, delta: number) => {
    setItems((prev) =>
      prev
        .map((i) =>
          i.product_id === id ? { ...i, qty: Math.max(1, i.qty + delta) } : i
        )
        .filter((i) => i.qty > 0)
    );
  };

  const save = async () => {
    try {
      const payload = {
        customer_id: customer?.id,
        items,
        discount,
      };

      const r = await api.put(`/orders/${order.id}`, payload);
      Alert.alert("✅ Thành công", "Lưu đơn hàng thành công");
      try {
              await PrinterService.printInvoice(order);
            } catch (printErr: unknown) {
              console.warn('Printer error', printErr);
              Alert.alert('Lưu ý', 'Đơn đã tạo nhưng in thất bại: ' + getErrorMessage(printErr));
            }
      navigation.goBack();
    } catch (e: any) {
      Alert.alert("Lỗi", e?.message || "Không thể lưu đơn hàng");
    }
  };

  const addNewCustomer = async () => {
    if (!newCustomerName.trim() || !newCustomerPhone.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập đủ thông tin khách hàng");
      return;
    }
    try {
      const r = await api.post("/customers", {
        name: newCustomerName,
        phone: newCustomerPhone,
      });
      Alert.alert("✅ Thành công", "Đã thêm khách hàng mới");
      setShowAddCustomer(false);
      setNewCustomerName("");
      setNewCustomerPhone("");
      await loadCustomers();
    } catch (e) {
      Alert.alert("Lỗi", "Không thể thêm khách hàng");
    }
  };

  return (
    <View style={styles.container}>
      {/* chọn khách hàng */}
      <TouchableOpacity
        style={styles.customerBox}
        onPress={() => setShowCustomerModal(true)}
      >
        <Text style={styles.label}>Khách hàng:</Text>
        <Text style={styles.value}>
          {customer ? `${customer.name} (${customer.phone})` : "Chưa chọn"}
        </Text>
      </TouchableOpacity>

      {/* Danh sách sản phẩm */}
      <Text style={styles.sectionTitle}>Sản phẩm</Text>
      <FlatList
        data={products}
        keyExtractor={(i) => i.id + ""}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.productRow}
            onPress={() => addItem(item)}
          >
            <Text style={styles.productName}>{item.name}</Text>
            <Text style={styles.price}>{item.price.toLocaleString()}đ</Text>
          </TouchableOpacity>
        )}
      />

      {/* Giỏ hàng */}
      <Text style={styles.sectionTitle}>Giỏ hàng</Text>
      {items.map((i) => (
        <View style={styles.cartRow} key={i.product_id}>
          <Text style={{ flex: 1 }}>{i.name}</Text>
          <View style={styles.qtyBox}>
            <TouchableOpacity onPress={() => updateQty(i.product_id, -1)}>
              <Text style={styles.qtyBtn}>-</Text>
            </TouchableOpacity>
            <Text style={styles.qty}>{i.qty}</Text>
            <TouchableOpacity onPress={() => updateQty(i.product_id, 1)}>
              <Text style={styles.qtyBtn}>+</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.price}>
            {(i.qty * i.price).toLocaleString()}đ
          </Text>
        </View>
      ))}

      {/* Tổng cộng */}
      <View style={styles.totalBox}>
        <Text>Tạm tính: {total.toLocaleString()}đ</Text>
        <Text>Giảm giá: {discount.toLocaleString()}đ</Text>
        <Text style={styles.totalText}>
          Tổng cộng: {finalTotal.toLocaleString()}đ
        </Text>
      </View>

      <TouchableOpacity style={styles.saveBtn} onPress={save}>
        <Text style={styles.saveBtnText}>💾 Lưu & In Hóa Đơn</Text>
      </TouchableOpacity>

      {/* Modal chọn khách hàng */}
      <Modal visible={showCustomerModal} animationType="slide">
        <View style={{ flex: 1, padding: 15 }}>
          <Text style={styles.sectionTitle}>Chọn khách hàng</Text>

          <FlatList
            data={customers}
            keyExtractor={(i) => i.id + ""}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.customerRow}
                onPress={() => {
                  setCustomer(item);
                  setShowCustomerModal(false);
                }}
              >
                <Text>{item.name}</Text>
                <Text>{item.phone}</Text>
              </TouchableOpacity>
            )}
          />

          <Button
            title="➕ Thêm khách mới"
            onPress={() => setShowAddCustomer(true)}
            color="#007bff"
          />
          <View style={{ marginTop: 10 }}>
            <Button
              title="Đóng"
              onPress={() => setShowCustomerModal(false)}
              color="#666"
            />
          </View>
        </View>
      </Modal>

      {/* Modal thêm khách hàng mới */}
      <Modal visible={showAddCustomer} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.addCustomerBox}>
            <Text style={styles.sectionTitle}>Thêm khách hàng mới</Text>
            <TextInput
              style={styles.input}
              placeholder="Tên khách hàng"
              value={newCustomerName}
              onChangeText={setNewCustomerName}
            />
            <TextInput
              style={styles.input}
              placeholder="Số điện thoại"
              keyboardType="phone-pad"
              value={newCustomerPhone}
              onChangeText={setNewCustomerPhone}
            />

            <View style={{ flexDirection: "row", justifyContent: "space-around" }}>
              <Button title="Lưu" onPress={addNewCustomer} />
              <Button
                title="Hủy"
                color="#999"
                onPress={() => setShowAddCustomer(false)}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15, backgroundColor: "#fff" },
  sectionTitle: { fontWeight: "bold", marginVertical: 10, fontSize: 16 },
  productRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 0.5,
    paddingVertical: 10,
  },
  productName: { fontSize: 15 },
  price: { fontWeight: "bold" },
  cartRow: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 0.5,
    paddingVertical: 8,
  },
  qtyBox: { flexDirection: "row", alignItems: "center" },
  qtyBtn: {
    paddingHorizontal: 10,
    fontSize: 18,
    fontWeight: "bold",
    color: "#007bff",
  },
  qty: { minWidth: 25, textAlign: "center" },
  totalBox: { marginTop: 10 },
  totalText: { fontWeight: "bold", fontSize: 16, marginTop: 5 },
  saveBtn: {
    backgroundColor: "#007bff",
    padding: 15,
    borderRadius: 10,
    marginTop: 20,
  },
  saveBtnText: { color: "#fff", textAlign: "center", fontWeight: "bold" },
  customerBox: {
    backgroundColor: "#f2f2f2",
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  label: { fontWeight: "bold" },
  value: { marginTop: 4 },
  customerRow: {
    borderBottomWidth: 0.5,
    paddingVertical: 10,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  addCustomerBox: {
    backgroundColor: "#fff",
    width: "85%",
    borderRadius: 10,
    padding: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
});
