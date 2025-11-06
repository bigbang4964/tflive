import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';


interface Props {
item: any;
onAdd: () => void;
disabled?: boolean;
}


export default function CommentItem({ item, onAdd, disabled }: Props) {
return (
<View style={styles.row}>
<Image source={ item.avatar ? { uri: item.avatar } : require('../../assets/user-placeholder.png') } style={styles.avatar} />
<View style={styles.content}>
<Text style={styles.name}>{item.name || 'Người dùng'}</Text>
<Text numberOfLines={2} style={styles.comment}>{item.text}</Text>
</View>
<TouchableOpacity style={[styles.addBtn, disabled && { opacity: 0.5 }]} onPress={onAdd} disabled={disabled}>
<Text style={{ color: 'white' }}>{disabled ? 'Đã thêm' : 'Add'}</Text>
</TouchableOpacity>
</View>
);
}


const styles = StyleSheet.create({
row: { flexDirection: 'row', padding: 10, alignItems: 'center', borderBottomWidth: 1, borderColor: '#eee' },
avatar: { width: 48, height: 48, borderRadius: 24, marginRight: 10 },
content: { flex: 1 },
name: { fontWeight: '600' },
comment: { color: '#333', marginTop: 4 },
addBtn: { backgroundColor: '#2ecc71', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 6 }
});