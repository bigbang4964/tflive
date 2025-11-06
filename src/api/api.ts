import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';


const api = axios.create({
baseURL: 'https://tflive-backend.onrender.com/api', // Android emulator local, or change to your backend IP
timeout: 10000,
});


api.interceptors.request.use(async (config) => {
const token = await AsyncStorage.getItem('token');
if (token && config.headers) config.headers.Authorization = `Bearer ${token}`;
return config;
});


export default api;