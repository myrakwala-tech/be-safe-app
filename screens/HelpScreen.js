import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking, ScrollView } from 'react-native';
import colors from '../navigation/colors';

export default function HelpScreen() {
  const call = (number) => {
    Linking.openURL(`tel:${number}`);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Emergency Help</Text>
        <Text style={styles.headerSub}>One tap to call for help</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🚨 Police / Fire / Rescue</Text>
        <TouchableOpacity onPress={() => call('117')} style={styles.callBtn}>
          <Text style={styles.callText}>Tap to call 117</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🏥 Buea Regional Hospital</Text>
        <Text style={styles.cardSub}>24/7 Emergency ward</Text>
        <TouchableOpacity onPress={() => call('+237233323131')} style={styles.callBtn}>
          <Text style={styles.callText}>Tap to call +237 233 323 131</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>📞 National Disaster Hotline</Text>
        <Text style={styles.cardSub}>NADIS Cameroon</Text>
        <TouchableOpacity onPress={() => call('1510')} style={styles.callBtn}>
          <Text style={styles.callText}>Tap to call 1510</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.warning}>
        <Text style={styles.warningText}>⚠️ In HIGH severity, BE SAFE will alert your contacts with GPS.</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { backgroundColor: colors.primary, padding: 20, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
  headerSub: { color: '#fff', opacity: 0.8 },
  card: { margin: 16, padding: 16, backgroundColor: '#fff', borderRadius: 28, borderWidth: 1, borderColor: colors.border },
  cardTitle: { fontSize: 18, fontWeight: '600' },
  cardSub: { fontSize: 14, color: colors.textLight },
  callBtn: { marginTop: 12, backgroundColor: colors.primary, padding: 12, borderRadius: 40, alignItems: 'center' },
  callText: { color: '#fff', fontWeight: 'bold' },
  warning: { margin: 16, backgroundColor: '#fff3e0', padding: 16, borderRadius: 24, borderLeftWidth: 4, borderLeftColor: '#e67e22' },
  warningText: { fontSize: 14, color: '#a55707' },
});