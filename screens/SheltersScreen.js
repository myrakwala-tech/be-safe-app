import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import api from '../api/client';
import colors from '../navigation/colors';
import { getCurrentLocation, requestLocationPermission } from '../utils/location';

export default function SheltersScreen() {
  const [shelters, setShelters] = useState([]);
  const [view, setView] = useState('list'); // 'list' or 'map'
  const [loading, setLoading] = useState(true);
  const [userLoc, setUserLoc] = useState(null);

  useEffect(() => {
    loadShelters();
    getUserLocation();
  }, []);

  const getUserLocation = async () => {
    const has = await requestLocationPermission();
    if (has) {
      const loc = await getCurrentLocation();
      setUserLoc(loc);
    }
  };

  const loadShelters = async () => {
    try {
      const res = await api.get('/shelters');
      if (res.data.success) setShelters(res.data.shelters);
    } catch (e) { /* ignore */ }
    setLoading(false);
  };

  if (loading) return <ActivityIndicator style={{ flex: 1 }} />;

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{item.name}</Text>
      <Text style={styles.cardType}>{item.type}</Text>
      <View style={styles.metaRow}>
        <Text>📍 {item.distance_km || '?'} km</Text>
        <Text style={styles.open}>{item.is_open ? '● Open' : '● Closed'}</Text>
      </View>
      <Text style={styles.spaces}>{item.available}/{item.capacity} spaces</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Safe Shelters</Text>
        <Text style={styles.headerSub}>{shelters.length} open near Buea</Text>
        <View style={styles.toggleRow}>
          <TouchableOpacity onPress={() => setView('list')} style={[styles.toggleBtn, view === 'list' && styles.activeToggle]}>
            <Text style={view === 'list' ? styles.activeText : {}}>List</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setView('map')} style={[styles.toggleBtn, view === 'map' && styles.activeToggle]}>
            <Text style={view === 'map' ? styles.activeText : {}}>Map</Text>
          </TouchableOpacity>
        </View>
      </View>

      {view === 'map' ? (
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: userLoc?.lat || 4.15,
            longitude: userLoc?.lng || 9.23,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
          }}
        >
          {shelters.map(s => (
            <Marker key={s.id} coordinate={{ latitude: s.lat, longitude: s.lng }} title={s.name} description={`${s.available} spaces`} />
          ))}
        </MapView>
      ) : (
        <FlatList data={shelters} renderItem={renderItem} keyExtractor={item => item.id.toString()} contentContainerStyle={{ padding: 16 }} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { backgroundColor: colors.primary, padding: 20, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
  headerSub: { color: '#fff', opacity: 0.8 },
  toggleRow: { flexDirection: 'row', marginTop: 12, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 40, alignSelf: 'flex-start' },
  toggleBtn: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 40 },
  activeToggle: { backgroundColor: '#fff' },
  activeText: { color: colors.primary, fontWeight: 'bold' },
  map: { flex: 1 },
  card: { backgroundColor: '#fff', borderRadius: 24, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: colors.border },
  cardTitle: { fontWeight: 'bold', fontSize: 16 },
  cardType: { fontSize: 12, color: colors.primary },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  open: { color: '#2e7d32', fontWeight: '600' },
  spaces: { fontSize: 14, marginTop: 4 },
});