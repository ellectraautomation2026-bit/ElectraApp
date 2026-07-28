import { useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, useWindowDimensions } from 'react-native'
import { Home, ChevronRight, Lightbulb, Fan, Snowflake, ToggleLeft, Lock, Thermometer, Blinds, Activity, Wifi, WifiOff, Power, Sliders, Sun, Moon, Smartphone } from 'lucide-react'
import Card from '../components/common/Card'
import { useElectra } from '../context/ElectraContext'
import { useTheme } from '../context/ThemeContext'
import { DEVICE_TYPES } from '../models/schemas'

const DEVICE_ICONS = {
  light: Lightbulb, fan: Fan, ac: Snowflake, switch: ToggleLeft,
  sensor: Activity, lock: Lock, thermostat: Thermometer, curtain: Blinds,
}

export default function ControlDevice() {
  const { homes, selectedHome, setSelectedHome, roomsList, devices, updateDeviceState } = useElectra()
  const { theme } = useTheme()
  const { width } = useWindowDimensions()
  const isMobile = width < 768
  const [view, setView] = useState('homes')

  const filteredDevices = devices.filter((d) => {
    if (view === 'homes') return true
    if (view === 'rooms') return d.homeId === selectedHome?.id
    return true
  })

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.bg }]} contentContainerStyle={styles.inner}>
      {/* Breadcrumb */}
      <View style={styles.breadcrumb}>
        <TouchableOpacity onPress={() => setView('homes')} activeOpacity={0.7}>
          <Text style={[styles.breadcrumbItem, view === 'homes' && styles.breadcrumbActive]}>All Devices</Text>
        </TouchableOpacity>
        {selectedHome && (
          <>
            <ChevronRight size={14} color="#4b5563" />
            <TouchableOpacity onPress={() => setView('rooms')} activeOpacity={0.7}>
              <Text style={[styles.breadcrumbItem, view === 'rooms' && styles.breadcrumbActive]}>{selectedHome.name}</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {/* Home Selection */}
      {view === 'homes' && (
        <View style={styles.grid}>
          {homes.length === 0 ? (
            <Card padding={24} style={{ alignItems: 'center', gap: 12, width: '100%' }}>
              <Home size={36} color="#4b5563" />
              <Text style={{ color: '#6b7280', fontSize: 15, fontWeight: '500' }}>No homes yet</Text>
              <Text style={{ color: '#4b5563', fontSize: 13 }}>Add a home to start organizing your devices</Text>
            </Card>
          ) : homes.map((home) => (
            <TouchableOpacity
              key={home.id}
              style={styles.homeCard}
              onPress={() => { setSelectedHome(home); setView('rooms') }}
              activeOpacity={0.7}
            >
              <Home size={24} color="#a78bfa" />
              <Text style={styles.homeName}>{home.name}</Text>
              <Text style={styles.homeCount}>{home.rooms ? Object.keys(home.rooms).length : 0} rooms</Text>
              <Text style={styles.homeCount}>{devices.filter((d) => d.homeId === home.id).length} devices</Text>
              <ChevronRight size={16} color="#4b5563" />
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Room Selection */}
      {view === 'rooms' && selectedHome && (
        <View style={styles.grid}>
          <TouchableOpacity style={styles.roomCard} onPress={() => setView('all-devices')} activeOpacity={0.7}>
            <View style={styles.roomIconWrap}>
              <Sliders size={20} color="#a78bfa" />
            </View>
            <Text style={styles.roomName}>All Rooms</Text>
            <Text style={styles.roomCount}>{filteredDevices.length} devices</Text>
          </TouchableOpacity>

          {roomsList.map((room) => (
            <TouchableOpacity
              key={room.id}
              style={styles.roomCard}
              onPress={() => setView('all-devices')}
              activeOpacity={0.7}
            >
              <View style={styles.roomIconWrap}>
                <Home size={20} color="#60a5fa" />
              </View>
              <Text style={styles.roomName}>{room.name}</Text>
              <Text style={styles.roomCount}>{devices.filter((d) => d.roomId === room.id).length} devices</Text>
            </TouchableOpacity>
          ))}

          {/* Device Cards */}
          {filteredDevices.length > 0 && (
            <View style={styles.deviceSection}>
              <Text style={styles.sectionTitle}>Devices</Text>
              <View style={styles.deviceGrid}>
                {filteredDevices.map((device) => (
                  <DeviceCard key={device.id} device={device} onToggle={updateDeviceState} />
                ))}
              </View>
            </View>
          )}
        </View>
      )}

      {/* All Devices View */}
      {view === 'all-devices' && (
        <View style={styles.deviceGrid}>
          {filteredDevices.length === 0 ? (
            <Card padding={24} style={{ alignItems: 'center', gap: 12, width: '100%' }}>
              <Smartphone size={36} color="#4b5563" style={{ marginBottom: 4 }} />
              <Text style={{ color: '#6b7280', fontSize: 15, fontWeight: '500' }}>No devices in this room</Text>
              <Text style={{ color: '#4b5563', fontSize: 13, textAlign: 'center' }}>Add devices to control them from here</Text>
            </Card>
          ) : filteredDevices.map((device) => (
            <DeviceCard key={device.id} device={device} onToggle={updateDeviceState} />
          ))}
        </View>
      )}
    </ScrollView>
  )
}

function DeviceCard({ device, onToggle }) {
  const Icon = DEVICE_ICONS[device.type] || Smartphone
  const isOn = device.state?.power === 'on'
  const isOnline = device.status === 'online'

  const handleToggle = () => {
    onToggle(device.id, { power: isOn ? 'off' : 'on' })
  }

  return (
    <TouchableOpacity
      style={[styles.deviceCard, isOn && styles.deviceCardOn]}
      onPress={handleToggle}
      activeOpacity={0.8}
    >
      <View style={styles.deviceHeader}>
        <View style={[styles.deviceIconWrap, { backgroundColor: isOn ? 'rgba(167,139,250,0.15)' : '#1a1a22' }]}>
          <Icon size={22} color={isOn ? '#a78bfa' : '#6b7280'} />
        </View>
        <View style={[styles.statusDot, isOnline ? (isOn ? styles.statusOnline : styles.statusOffline) : styles.statusAway]} />
      </View>
      <Text style={[styles.deviceName, isOn && styles.deviceNameOn]}>{device.name}</Text>
      <Text style={styles.deviceRoom}>{device.roomId || 'No room'}</Text>
      <View style={[styles.powerBtn, isOn && styles.powerBtnOn]}>
        <Power size={16} color={isOn ? '#a78bfa' : '#6b7280'} />
        <Text style={[styles.powerText, isOn && styles.powerTextOn]}>{isOn ? 'ON' : 'OFF'}</Text>
      </View>
      {isOnline ? (
        <View style={styles.onlineBadge}>
          <Wifi size={10} color="#22c55e" />
          <Text style={styles.onlineText}>Online</Text>
        </View>
      ) : (
        <View style={[styles.onlineBadge, { backgroundColor: 'rgba(239,68,68,0.1)' }]}>
          <WifiOff size={10} color="#ef4444" />
          <Text style={[styles.onlineText, { color: '#ef4444' }]}>Offline</Text>
        </View>
      )}
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: { gap: 20, maxWidth: 900 },
  breadcrumb: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  breadcrumbItem: { fontSize: 13, color: '#6b7280', fontWeight: '500' },
  breadcrumbActive: { color: '#a78bfa' },
  grid: { gap: 14 },

  deviceSection: { gap: 12, marginTop: 8 },
  deviceGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  deviceCard: { borderRadius: 16, padding: 16, borderWidth: 1, gap: 10, width: '47%', minWidth: 160, maxWidth: 220 },
  deviceHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  deviceIconWrap: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusOnline: { backgroundColor: '#22c55e' },
  statusOffline: { backgroundColor: '#6b7280' },
  statusAway: { backgroundColor: '#ef4444' },

})
