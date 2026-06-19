import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../api/client';
import colors from '../navigation/colors';

export default function HomeScreen({ navigation }) {
  const [stats, setStats] = useState({ high: 0, active: 3, shelters: 4, reports: 12 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/alerts');
        if (res.data.success) {
          const high = res.data.alerts.filter(a => a.severity === 'High').length;
          setStats(prev => ({ ...prev, high, active: res.data.alerts.length }));
        }
      } catch (e) { /* ignore */ }
    };
    fetchStats();
  }, []);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Good morning,</Text>
        <Text style={styles.location}>Buea, Cameroon</Text>
        <Text style={styles.online}>● Online</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.stat}><Text style={styles.statNum}>{stats.high}</Text><Text style={styles.statLabel}>HIGH alert</Text></View>
        <View style={styles.stat}><Text style={styles.statNum}>{stats.active}</Text><Text style={styles.statLabel}>Active Alerts</Text></View>
        <View style={styles.stat}><Text style={styles.statNum}>{stats.shelters}</Text><Text style={styles.statLabel}>Safe Shelters</Text></View>
        <View style={styles.stat}><Text style={styles.statNum}>{stats.reports}</Text><Text style={styles.statLabel}>Reports today</Text></View>
      </View>

      <TouchableOpacity style={styles.highAlert}>
        <View><Text style={styles.highText}>🚨 1 HIGH alert nearby</Text><Text style={styles.highSub}>Flash flood detected — take care</Text></View>
        <Ionicons name="warning" size={24} color="#e74c3c" />
      </TouchableOpacity>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Nearby Alerts</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Alerts')}><Text style={styles.seeAll}>See all →</Text></TouchableOpacity>
      </View>

      {['Flash Flood • HIGH', 'Heavy Rain • MEDIUM', 'Landslide Risk • MEDIUM'].map((item, i) => (
        <View key={i} style={styles.alertItem}>
          <Text>{item}</Text>
        </View>
      ))}

      <TouchableOpacity style={styles.reportButton} onPress={() => navigation.navigate('Report')}>
        <Text style={styles.reportText}>📢 Report a Disaster — 3 quick steps</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingBottom: 20 },
  header: { padding: 20, backgroundColor: colors.primary, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  greeting: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
  location: { fontSize: 16, color: '#fff', opacity: 0.8 },
  online: { fontSize: 12, color: '#2bbd7e', backgroundColor: 'rgba(255,255,255,0.2)', alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 40, marginTop: 8 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', padding: 20 },
  stat: { alignItems: 'center', flex: 1 },
  statNum: { fontSize: 22, fontWeight: 'bold', color: colors.primary },
  statLabel: { fontSize: 12, color: colors.textLight },
  highAlert: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#ffefe5', marginHorizontal: 20, padding: 16, borderRadius: 30, borderLeftWidth: 4, borderLeftColor: '#e74c3c' },
  highText: { fontWeight: 'bold', color: '#c0392b' },
  highSub: { fontSize: 12, color: '#a5715c' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, marginVertical: 16 },
  sectionTitle: { fontWeight: 'bold', fontSize: 18 },
  seeAll: { color: colors.primary },
  alertItem: { padding: 16, marginHorizontal: 20, backgroundColor: '#fefefe', borderRadius: 24, borderWidth: 1, borderColor: colors.border, marginBottom: 12 },
  reportButton: { margin: 20, backgroundColor: colors.primary, padding: 16, borderRadius: 60, alignItems: 'center' },
  reportText: { color: '#fff', fontWeight: 'bold' },
});