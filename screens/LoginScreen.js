import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import api from '../api/client';
import { storeToken, storeUser } from '../utils/storage';
import colors from '../navigation/colors';

export default function LoginScreen({ navigation }) {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    if (!phone || !password) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }
    try {
      const res = await api.post('/auth/login', { phone, password });
      if (res.data.success) {
        await storeToken(res.data.token);
        await storeUser(res.data.user);
        navigation.replace('Main');
      } else {
        Alert.alert('Login Failed', res.data.error);
      }
    } catch (err) {
      Alert.alert('Error', 'Network error');
    }
  };

  const guestLogin = () => {
    navigation.replace('Main');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.brand}>BE SAFE</Text>
      <Text style={styles.welcome}>Welcome back</Text>
      <Text style={styles.sub}>Sign in to stay safe</Text>
      <TextInput
        style={styles.input}
        placeholder="Phone Number"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Sign In</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
        <Text style={styles.link}>Don't have an account? Create one</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.guestButton} onPress={guestLogin}>
        <Text style={styles.guestText}>Guest — just show me the alerts</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: 24, backgroundColor: '#fff' },
  brand: { fontSize: 32, fontWeight: 'bold', color: colors.primary, textAlign: 'center' },
  welcome: { fontSize: 24, fontWeight: '600', marginTop: 20 },
  sub: { fontSize: 16, color: colors.textLight, marginBottom: 20 },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 24, padding: 14, marginBottom: 16 },
  button: { backgroundColor: colors.primary, borderRadius: 40, padding: 14, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '600' },
  link: { marginTop: 16, color: colors.primary, textAlign: 'center' },
  guestButton: { marginTop: 30, borderWidth: 1, borderColor: colors.border, borderRadius: 40, padding: 12 },
  guestText: { textAlign: 'center', color: colors.textLight },
});