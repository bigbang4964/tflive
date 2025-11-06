import { createSlice, PayloadAction } from '@reduxjs/toolkit';


interface OrderState {
orders: any[];
}


const initialState: OrderState = { orders: [] };


const orderSlice = createSlice({
name: 'order',
initialState,
reducers: {
setOrders(state, action: PayloadAction<any[]>) { state.orders = action.payload; },
addOrder(state, action: PayloadAction<any>) { state.orders.unshift(action.payload); },
updateOrder(state, action: PayloadAction<any>) {
state.orders = state.orders.map(o => o.id === action.payload.id ? action.payload : o);
}
}
});


export const { setOrders, addOrder, updateOrder } = orderSlice.actions;
export default orderSlice.reducer;