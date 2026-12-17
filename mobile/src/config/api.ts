import {Platform} from 'react-native';

const LOCAL_NETWORK_IP = '172.16.1.212'; // Replace with your local network IP address

export const API_BASE_URL = 
    Platform.OS === 'web' ? 'http://127.0.0.1:8000' : `http://${LOCAL_NETWORK_IP}:8000`;