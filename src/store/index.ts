import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import draftReducer from './slices/draftSlice';
import orderReducer from './slices/orderSlice';


const store = configureStore({
reducer: {
auth: authReducer,
draft: draftReducer,
order: orderReducer,
}
});


export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export default store;