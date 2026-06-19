import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import api from '../api/client';
import { storeToken, storeUser } from '../utils/storage';
import colors from '../navigation/colors';

const steps = ['Personal Info', 'Emergency Contacts', 'Medical Profile'];

export default function SignupScreen({ navigation }) {
  const [step, setStep] = useState(1);
  // Step 1
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [city, setCity] = useState('Buea');
  const [location, setLocation] = useState('');
  // Step 2
  const [contacts, setContacts] = useState([
    { name: '', phone: '', relation: '' },
    { name: '', phone: '', relation: '' },
    { name: '', phone: '', relation: '' },
  ]);
  // Step 3
  const [bloodType, setBloodType] = useState('Unknown');
  const [conditions, setConditions] = useState([]);
  const [allergies, setAllergies] = useState('');
  const [medicalHistory, setMedicalHistory] = useState('');

  const updateContact = (idx, field, val) => {
    const newContacts = [...contacts];
    newContacts[idx][field] = val;
    setContacts(newContacts);
  };

  const nextStep = () => {
    if (step === 1) {
      if (!fullName || !phone || !password || !location) {
        Alert.alert('Error', 'Please fill all required fields');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      for (let i = 0; i < contacts.length; i++) {
        if (!contacts[i].name || !contacts[i].phone || !contacts[i].relation) {
          Alert.alert('Error', `Please fill all contact ${i + 1} fields`);
          return;
        }
      }
      setStep(3);
    }
  };

  const prevStep = () => setStep(step - 1);

  const handleSubmit = async () => {
    const payload = {
      action: 'signup',
      full_name: fullName,
      phone,
      password,
      city,
      precise_location: location,
      blood_type: bloodType,
      medical_conditions: conditions.join(', '),
      allergies,
      medical_history: medicalHistory,
      contacts,
    };
    try {
      const res = await api.post('/auth/signup', payload);
      if (res.data.success) {
        await storeToken(res.data.token);
        await storeUser(res.data.user);
        navigation.replace('Main');
      } else {
        Alert.alert('Signup Failed', res.data.error);
      }
    } catch (err) {
      Alert.alert('Error', 'Network error');
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <>
            <Text style={styles.label}>Full Name</Text>
            <TextInput style={styles.input} value={fullName} onChangeText={setFullName} placeholder="e.g. Ngozi Ambe" />
            <Text style={styles.label}>Phone Number</Text>
            <TextInput style={styles.input} value={phone} onChangeText={setPhone} placeholder="+237 6XX XXX XXX" keyboardType="phone-pad" />
            <Text style={styles.label}>Password (min 6 chars)</Text>
            <TextInput style={styles.input} value={password} onChangeText={setPassword} secureTextEntry />
            <Text style={styles.label}>City</Text>
            <View style={styles.row}>
              <TouchableOpacity onPress={() => setCity('Buea')} style={[styles.radio, city === 'Buea' && styles.radioActive]}>
                <Text>Buea (SW)</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setCity('Bamenda')} style={[styles.radio, city === 'Bamenda' && styles.radioActive]}>
                <Text>Bamenda (NW)</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.label}>Precise Location</Text>
            <TextInput style={styles.input} value={location} onChangeText={setLocation} placeholder="Neighbourhood, street..." />
          </>
        );
      case 2:
        return contacts.map((c, idx) => (
          <View key={idx} style={styles.contactCard}>
            <Text style={styles.contactTitle}>Contact {idx + 1} {idx === 0 && '(Most important)'}</Text>
            <TextInput style={styles.input} placeholder="Full name" value={c.name} onChangeText={(v) => updateContact(idx, 'name', v)} />
            <TextInput style={styles.input} placeholder="Phone" value={c.phone} onChangeText={(v) => updateContact(idx, 'phone', v)} keyboardType="phone-pad" />
            <TextInput style={styles.input} placeholder="Relation" value={c.relation} onChangeText={(v) => updateContact(idx, 'relation', v)} />
          </View>
        ));
      case 3:
        return (
          <>
            <Text style={styles.label}>Blood Type</Text>
            <View style={styles.row}>
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'].map((type) => (
                <TouchableOpacity key={type} onPress={() => setBloodType(type)} style={[styles.radio, bloodType === type && styles.radioActive]}>
                  <Text>{type}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.label}>Medical Conditions</Text>
            <View style={styles.row}>
              {['Diabetes', 'Hypertension', 'Asthma', 'Heart condition', 'Epilepsy', 'Pregnancy', 'Disability (mobility)', 'Disability (vision)', 'Allergy (severe)', 'None'].map((cond) => {
                const selected = conditions.includes(cond);
                const toggle = () => {
                  if (cond === 'None') { setConditions(['None']); return; }
                  const newConds = selected ? conditions.filter(c => c !== cond) : [...conditions.filter(c => c !== 'None'), cond];
                  setConditions(newConds);
                };
                return (
                  <TouchableOpacity key={cond} onPress={toggle} style={[styles.radio, selected && styles.radioActive]}>
                    <Text>{cond}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <Text style={styles.label}>Allergies</Text>
            <TextInput style={styles.input} value={allergies} onChangeText={setAllergies} placeholder="e.g. Penicillin, peanuts" />
            <Text style={styles.label}>Medical History</Text>
            <TextInput style={[styles.input, { height: 80 }]} value={medicalHistory} onChangeText={setMedicalHistory} multiline placeholder="Optional" />
          </>
        );
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Create Account</Text>
      <Text style={styles.stepInfo}>Step {step} of 3 — {steps[step - 1]}</Text>
      {renderStep()}
      <View style={styles.buttonRow}>
        {step > 1 && <TouchableOpacity style={[styles.button, styles.secondary]} onPress={prevStep}><Text>Back</Text></TouchableOpacity>}
        {step < 3 ? (
          <TouchableOpacity style={styles.button} onPress={nextStep}><Text style={styles.buttonText}>Continue</Text></TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.button} onPress={handleSubmit}><Text style={styles.buttonText}>Create My Account</Text></TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  header: { fontSize: 24, fontWeight: 'bold', marginBottom: 4 },
  stepInfo: { fontSize: 16, color: colors.textLight, marginBottom: 20 },
  label: { fontWeight: '600', marginBottom: 6 },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 24, padding: 12, marginBottom: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 },
  radio: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 40, borderWidth: 1, borderColor: colors.border, margin: 4 },
  radioActive: { backgroundColor: colors.primary + '20', borderColor: colors.primary },
  contactCard: { marginBottom: 16, padding: 12, borderRadius: 16, backgroundColor: '#f9fbfc' },
  contactTitle: { fontWeight: '600', marginBottom: 8 },
  buttonRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 },
  button: { backgroundColor: colors.primary, paddingVertical: 14, paddingHorizontal: 24, borderRadius: 40, flex: 1, alignItems: 'center' },
  secondary: { backgroundColor: '#eef3f7', marginRight: 12 },
  buttonText: { color: '#fff', fontWeight: '600' },
});