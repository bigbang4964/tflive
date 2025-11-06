import BleManager from "react-native-ble-manager";
import { 
  BluetoothEscposPrinter, 
  BluetoothManager 
} from "@brooons/react-native-bluetooth-escpos-printer";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const PrinterKeys = {
  printer: "printer_selected",
};

class BluetoothPrinterService {
  async init() {
    await BleManager.start({ showAlert: false });
  }

  async scanDevices(): Promise<any[]> {
    await BleManager.scan([], 5, true);
    return new Promise((resolve) => {
      setTimeout(async () => {
        const devices = await BleManager.getDiscoveredPeripherals();
        resolve(devices);
      }, 5000);
    });
  }

  async connect(address: string) {
    await BleManager.connect(address);
    await BluetoothManager.connect(address);
    await AsyncStorage.setItem(PrinterKeys.printer, address);
  }

  async getSavedPrinter() {
    return await AsyncStorage.getItem(PrinterKeys.printer);
  }

  async printInvoice(order: any) {
    const savedPrinter = await this.getSavedPrinter();
    if (!savedPrinter) throw new Error("Chưa chọn máy in");

    await BluetoothEscposPrinter.printerInit();
    await BluetoothEscposPrinter.printText("=== HOÁ ĐƠN BÁN HÀNG ===\n", {});
    await BluetoothEscposPrinter.printText(`Mã đơn: ${order.code}\n`, {});
    await BluetoothEscposPrinter.printText(`Khách: ${order.customer_name}\n`, {});
    await BluetoothEscposPrinter.printText("--------------------------------\n", {});

    for (const item of order.items) {
      await BluetoothEscposPrinter.printText(
        `${item.name} x${item.qty} = ${item.price * item.qty}đ\n`,
        {}
      );
    }

    await BluetoothEscposPrinter.printText("--------------------------------\n", {});
    await BluetoothEscposPrinter.printText(`Tổng: ${order.total}đ\n`, {});
    await BluetoothEscposPrinter.printText("Cảm ơn quý khách!\n\n", {});
  }
}

export default new BluetoothPrinterService();
