import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { getCurrentLocation, requestLocationPermission } from '../utils/location';
import api from '../api/client';
import colors from '../navigation/colors';

const disasterTypes = ['Flood', 'Landslide', 'Fire', 'Strong Wind', 'Other'];

export default function ReportScreen({ navigation }) {
  const [step, setStep] = useState(1);
  const [type, setType] = useState(null);
  const [location, setLocation] = useState(null);
  const [severity, setSeverity] = useState(null);
  const [verification, setVerification] = useState(null);
  const [loading, setLoading] = useState(false);

  const getLocation = async () => {
    const hasPermission = await requestLocationPermission();
    if (!hasPermission) {
      Alert.alert('Permission Denied', 'Cannot get your location');
      return;
    }
    setLoading(true);
    try {
      const loc = await getCurrentLocation();
      setLocation(loc);
    } catch (e) {
      Alert.alert('Error', 'Could not get location');
    }
    setLoading(false);
  };

  useEffect(() => {
    if (step === 2) getLocation();
  }, [step]);

  const submitReport = async () => {
    if (!type || !location || !severity) {
      Alert.alert('Error', 'Please complete all steps');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/reports', {
        disaster_type: type,
        severity,
        lat: location.lat,
        lng: location.lng,
      });
      if (res.data.success) {
        Alert.alert('Report Submitted', `Verification: ${res.data.verification.verified ? '✅ Verified' : '⚠️ Pending'}`);
        navigation.navigate('Home');
      } else {
        Alert.alert('Error', res.data.error || 'Submission failed');
      }
    } catch (e) {
      Alert.alert('Error', 'Network error');
    }
    setLoading(false);
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <>
            <Text style={styles.question}>What type of disaster?</Text>
            <View style={styles.grid}>
              {disasterTypes.map(d => (
                <TouchableOpacity key={d} onPress={() => { setType(d); setStep(2); }} style={[styles.typeCard, type === d && styles.selected]}>
                  <Text>{d}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        );
      case 2:
        return (
          <>
            <Text style={styles.question}>Confirm your location</Text>
            <Text style={styles.sub}>Your GPS coordinates will be shared</Text>
            {loading ? <ActivityIndicator /> : location ? (
              <View style={styles.locationCard}>
                <Text>📍 {location.lat.toFixed(5)}, {location.lng.toFixed(5)}</Text>
                <Text style={styles.accuracy}>Accuracy ±{Math.round(location.accuracy)}m</Text>
                <TouchableOpacity onPress={getLocation} style={styles.retryBtn}><Text>⟳ Retry</Text></TouchableOpacity>
                <TouchableOpacity style={styles.confirmBtn} onPress={() => setStep(3)}><Text style={styles.confirmText}>Confirm Location →</Text></TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity onPress={getLocation} style={styles.retryBtn}><Text>Get Location</Text></TouchableOpacity>
            )}
            <TouchableOpacity onPress={() => setStep(1)}><Text style={styles.backLink}>← Back</Text></TouchableOpacity>
          </>
        );
      case 3:
        return (
          <>
            <Text style={styles.question}>How severe is it?</Text>
            <Text style={styles.sub}>Your safety matters — be honest</Text>
            {['Low', 'Medium', 'High'].map(lev => (
              <TouchableOpacity key={lev} onPress={() => setSeverity(lev)} style={[styles.severityOption, severity === lev && styles.selected]}>
                <Text style={styles.severityTitle}>{lev}</Text>
                <Text style={styles.severityDesc}>{lev === 'Low' ? 'Manageable — slight risk' : lev === 'Medium' ? 'Requires attention' : 'Immediate danger — authorities notified'}</Text>
              </TouchableOpacity>
            ))}
            {verification && (
              <View style={styles.verificationBox}>
                <Text>{verification.verified ? '✅ Verified' : '⚠️ Unverified'} ({verification.confidence}% confidence)</Text>
                <Text>{verification.reason}</Text>
              </View>
            )}
            <TouchableOpacity style={styles.submitBtn} onPress={submitReport} disabled={!severity}>
              <Text style={styles.submitText}>Submit Report</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setStep(2)}><Text style={styles.backLink}>← Back</Text></TouchableOpacity>
          </>
        );
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.stepIndicator}>Step {step} of 3</Text>
      {renderStep()}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  stepIndicator: { fontSize: 18, fontWeight: '600', marginBottom: 16 },
  question: { fontSize: 22, fontWeight: 'bold', marginBottom: 16 },
  sub: { fontSize: 14, color: colors.textLight, marginBottom: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  typeCard: { width: '48%', padding: 20, borderWidth: 1, borderColor: colors.border, borderRadius: 28, marginBottom: 12, alignItems: 'center' },
  selected: { borderColor: colors.primary, backgroundColor: colors.primary + '10' },
  locationCard: { backgroundColor: '#f0f6fa', padding: 20, borderRadius: 28 },
  accuracy: { fontSize: 12, color: colors.textLight },
  retryBtn: { marginTop: 12, padding: 10, backgroundColor: '#eef3f7', borderRadius: 40, alignItems: 'center' },
  confirmBtn: { marginTop: 12, backgroundColor: colors.primary, padding: 14, borderRadius: 40, alignItems: 'center' },
  confirmText: { color: '#fff', fontWeight: 'bold' },
  backLink: { marginTop: 16, color: colors.primary, textAlign: 'center' },
  severityOption: { borderWidth: 1, borderColor: colors.border, borderRadius: 28, padding: 16, marginBottom: 12 },
  severityTitle: { fontWeight: 'bold', fontSize: 16 },
  severityDesc: { fontSize: 14, color: colors.textLight },
  submitBtn: { backgroundColor: colors.primary, padding: 16, borderRadius: 40, marginTop: 20 },
  submitText: { color: '#fff', fontWeight: 'bold', textAlign: 'center' },
  verificationBox: { backgroundColor: '#fff3e0', padding: 12, borderRadius: 24, marginTop: 12 },
});