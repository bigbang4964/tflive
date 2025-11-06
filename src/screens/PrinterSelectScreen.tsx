import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, FlatList } from "react-native";
import PrinterService from "../services/BluetoothPrinterService";

export default function PrinterSelectScreen() {
  const [devices, setDevices] = useState<any[]>([]);

  useEffect(() => {
    PrinterService.init();
    scan();
  }, []);

  const scan = async () => {
    const list = await PrinterService.scanDevices();
    setDevices(list);
  };

  const connect = async (d: any) => {
    await PrinterService.connect(d.id);
    alert("Đã kết nối: " + d.name);
  };

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text style={{ fontSize: 20, fontWeight: "bold" }}>Chọn máy in Bluetooth</Text>
      <FlatList
        data={devices}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => connect(item)}
            style={{ padding: 12, backgroundColor: "#eee", marginVertical: 4 }}
          >
            <Text>{item.name}</Text>
            <Text>{item.id}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
