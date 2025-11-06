import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Alert } from "react-native";
import { Picker } from "@react-native-picker/picker";
import api from "../api/api";
import CommentItem from "../components/CommentItem";
import { useDispatch } from "react-redux";
import { addDraft } from "../store/slices/draftSlice";

export default function LiveFacebookScreen() {
  // use undefined (not null) so it matches Picker<string>'s types
  const [accounts, setAccounts] = useState<any[]>([]);
  const [selected, setSelected] = useState<string | undefined>(undefined);
  const [comments, setComments] = useState<any[]>([]);
  const dispatch = useDispatch();

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const res = await api.get("/social-accounts?platform=facebook");
      const data = res.data || [];
      setAccounts(data);
      if (data.length) setSelected(String(data[0].id));
    } catch (err) {
      console.log("fetchAccounts error:", err);
      Alert.alert("Lỗi", "Không tải được danh sách tài khoản");
    }
  };

  const fetchComments = async (accountId?: string) => {
    if (!accountId) return setComments([]);
    try {
      const res = await api.get(`/live-comments/facebook/${accountId}`);
      setComments(res.data || []);
    } catch (err) {
      console.log("fetchComments error:", err);
    }
  };

  useEffect(() => {
    if (selected) fetchComments(selected);
    else setComments([]);
  }, [selected]);

  const handleAdd = async (comment: any, index: number) => {
    try {
      const payload = {
        social_platform: "facebook",
        social_id: comment.userId,
        comment: comment.text,
      };
      const res = await api.post("/draft-orders", payload);
      dispatch(addDraft(res.data));

      // mark comment as added locally
      const newComments = [...comments];
      newComments[index] = { ...newComments[index], added: true };
      setComments(newComments);

      // TODO: call Bluetooth print service here

      Alert.alert("Thành công", "Đã tạo đơn nháp");
    } catch (err) {
      console.log("handleAdd error:", err);
      Alert.alert("Lỗi", "Tạo đơn nháp thất bại");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Chốt live Facebook</Text>

      <View style={styles.pickerRow}>
        <View style={{ flex: 1, borderWidth: 1, borderColor: "#ccc", borderRadius: 6 }}>
          <Picker
            selectedValue={selected} // string | undefined
            onValueChange={(val: string | undefined) => {
              // val can be undefined for the placeholder item
              setSelected(val);
            }}
          >
            {/* use undefined (not null) */}
            <Picker.Item label="Chọn tài khoản" value={undefined} />
            {accounts.map((a) => (
              <Picker.Item key={String(a.id)} label={a.account_name} value={String(a.id)} />
            ))}
          </Picker>
        </View>

        <TouchableOpacity
          style={styles.addAccount}
          onPress={() => Alert.alert("Thêm tài khoản", "Mở OAuth Facebook (chưa triển khai)")}
        >
          <Text style={{ color: "white" }}>Thêm</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={comments}
        keyExtractor={(i: any, idx) => {
          // ensure string key (guard if commentId missing)
          return (i?.commentId ? String(i.commentId) : String(idx));
        }}
        renderItem={({ item, index }) => (
          <CommentItem item={item} onAdd={() => handleAdd(item, index)} disabled={!!item.added} />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12, backgroundColor: "#fff" },
  title: { fontSize: 18, fontWeight: "700", marginBottom: 10 },
  pickerRow: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  addAccount: {
    marginLeft: 8,
    backgroundColor: "#2980b9",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 6,
  },
});
