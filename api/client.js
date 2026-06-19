import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

//Base URL – adjust to your backend (Python Flask on port 5000)
const BASE_URL = 'http://10.0.2.2:5000'; // Android emulator
const BASE_URL = 'http://localhost:5000'; // iOS simulator
const BASE_URL = 'http://192.168.1.x:5000'; // physical device

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;