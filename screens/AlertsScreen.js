import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import api from '../api/client';
import colors from '../navigation/colors';

const severityColors = { HIGH: '#e74c3c', MEDIUM: '#f39c12', LOW: '#3498db' };

export default function AlertsScreen() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      const res = await api.get('/alerts');
      if (res.data.success) {
        setAlerts(res.data.alerts);
      }
    } catch (e) { /* ignore */ }
    setLoading(false);
  };

  const filtered = filter === 'all' ? alerts : alerts.filter(a => a.severity === filter);

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>{item.disaster_type}</Text>
        <Text style={[styles.severity, { backgroundColor: severityColors[item.severity] }]}>{item.severity}</Text>
      </View>
      <Text style={styles.cardDetails}>📍 {item.address || `${item.lat}, ${item.lng}`}</Text>
      <Text style={styles.cardMeta}>{new Date(item.report_created_at).toLocaleString()}</Text>
      <Text style={styles.verification}>{item.verified ? '✅ Verified' : '⚠️ Pending'} ({item.verification_score}% confidence)</Text>
    </View>
  );

  if (loading) return <ActivityIndicator style={{ flex: 1 }} />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Active Alerts</Text>
        <Text style={styles.headerSub}>{alerts.length} alerts · Buea area</Text>
      </View>
      <View style={styles.filterBar}>
        {['all', 'HIGH', 'MEDIUM', 'LOW'].map(level => (
          <TouchableOpacity key={level} onPress={() => setFilter(level)} style={[styles.filterBtn, filter === level && styles.filterActive]}>
            <Text style={filter === level ? styles.filterActiveText : {}}>{level}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <FlatList data={filtered} renderItem={renderItem} keyExtractor={item => item.id.toString()} contentContainerStyle={{ padding: 16 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { backgroundColor: colors.primary, padding: 20, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
  headerSub: { color: '#fff', opacity: 0.8 },
  filterBar: { flexDirection: 'row', paddingVertical: 12, paddingHorizontal: 16 },
  filterBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 40, marginRight: 8, backgroundColor: '#f0f6fa' },
  filterActive: { backgroundColor: colors.primary },
  filterActiveText: { color: '#fff' },
  card: { backgroundColor: '#fff', borderRadius: 24, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: colors.border },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  cardTitle: { fontWeight: 'bold', fontSize: 16 },
  severity: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 40, color: '#fff', fontSize: 12, fontWeight: 'bold' },
  cardDetails: { marginTop: 6, color: colors.textLight },
  cardMeta: { fontSize: 12, color: colors.textLight },
  verification: { marginTop: 8, fontWeight: '500' },
});