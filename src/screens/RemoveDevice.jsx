import { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView, useWindowDimensions } from 'react-native'
import { Trash2, AlertTriangle, Smartphone, ChevronRight, Check, Shield } from 'lucide-react'
import Card from '../components/common/Card'
import { useElectra } from '../context/ElectraContext'
import { useTheme } from '../context/ThemeContext'

export default function RemoveDevice() {
  const { devices, removeDevice } = useElectra()
  const { theme } = useTheme()
  const { width } = useWindowDimensions()
  const isMobile = width < 768
  const [selectedDevice, setSelectedDevice] = useState(null)
  const [step, setStep] = useState('select') // select | confirm | done
  const [confirmText, setConfirmText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [removed, setRemoved] = useState(null)

  const handleRemove = async () => {
    if (confirmText !== `REMOVE/${selectedDevice.name}`) {
      setError('Type REMOVE/deviceName to confirm')
      return
    }
    setLoading(true)
    setError('')
    try {
      await removeDevice(selectedDevice.id)
      setRemoved(selectedDevice.name)
      setStep('done')
    } catch (err) {
      setError('Failed to remove device')
    } finally {
      setLoading(false)
    }
  }

  const reset = () => {
    setSelectedDevice(null); setConfirmText(''); setStep('select'); setError(''); setRemoved(null)
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.bg }]} contentContainerStyle={styles.inner}>
      {step === 'select' && (
        <>
          <View style={styles.header}>
            <Trash2 size={24} color="#ef4444" />
            <Text style={styles.title}>Remove Device</Text>
            <Text style={styles.desc}>Select a device to permanently remove from your home.</Text>
          </View>
          <View style={styles.deviceList}>
            {devices.length === 0 ? (
              <Card padding={24} style={{ alignItems: 'center', gap: 12 }}>
                <Smartphone size={36} color="#4b5563" />
                <Text style={{ color: '#6b7280', fontSize: 15 }}>No devices to remove</Text>
              </Card>
            ) : devices.map((device) => (
              <TouchableOpacity
                key={device.id}
                style={styles.deviceCard}
                onPress={() => setSelectedDevice(device)}
                activeOpacity={0.7}
              >
                <View style={[styles.deviceIcon, { backgroundColor: 'rgba(239,68,68,0.1)' }]}>
                  <Smartphone size={20} color="#ef4444" />
                </View>
                <View style={styles.deviceInfo}>
                  <Text style={styles.deviceName}>{device.name}</Text>
                  <Text style={styles.deviceMeta}>{device.type} · {device.roomId || 'No room'}</Text>
                </View>
                <ChevronRight size={16} color="#4b5563" />
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}

      {step === 'confirm' && selectedDevice && (
        <Card padding={28} style={{ gap: 20, maxWidth: 520 }}>
          <View style={styles.header}>
            <AlertTriangle size={32} color="#ef4444" />
            <Text style={[styles.title, { color: '#ef4444' }]}>Are you sure?</Text>
            <Text style={styles.desc}>This action is permanent and cannot be undone.</Text>
          </View>

          <View style={styles.detailBox}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Device</Text>
              <Text style={styles.detailValue}>{selectedDevice.name}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Type</Text>
              <Text style={styles.detailValue}>{selectedDevice.type}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>ID</Text>
              <Text style={[styles.detailValue, { fontFamily: 'monospace', fontSize: 11 }]}>{selectedDevice.id}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>MQTT</Text>
              <Text style={[styles.detailValue, { fontFamily: 'monospace', fontSize: 11 }]}>{selectedDevice.mqttTopic?.command}</Text>
            </View>
          </View>

          <View style={styles.warningBox}>
            <Text style={styles.warningTitle}>This will:</Text>
            <Text style={styles.warningBullet}>• Delete the device from your account</Text>
            <Text style={styles.warningBullet}>• Remove all MQTT topic mappings</Text>
            <Text style={styles.warningBullet}>• Disconnect the device from your home</Text>
            <Text style={styles.warningBullet}>• Notify all home members</Text>
          </View>

          <Text style={styles.confirmLabel}>
            Type <Text style={{ color: '#ef4444', fontWeight: '700' }}>REMOVE/{selectedDevice.name}</Text> to confirm
          </Text>
          <TextInput
            style={[styles.input, error && { borderColor: 'rgba(239,68,68,0.5)' }]}
            placeholder={`REMOVE/${selectedDevice.name}`}
            placeholderTextColor="#4b5563"
            value={confirmText}
            onChangeText={setConfirmText}
            autoCapitalize="characters"
          />

          {error && <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View>}

          <View style={styles.btnRow}>
            <TouchableOpacity style={styles.cancelBtn} onPress={reset} activeOpacity={0.7}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.removeBtn, confirmText !== `REMOVE/${selectedDevice.name}` && styles.removeBtnDisabled]}
              onPress={handleRemove}
              activeOpacity={0.8}
              disabled={loading || confirmText !== `REMOVE/${selectedDevice.name}`}
            >
              {loading ? <ActivityIndicator color="#fff" /> : <Trash2 size={16} color="#fff" />}
              <Text style={styles.removeText}>{loading ? 'Removing...' : 'Permanently Remove'}</Text>
            </TouchableOpacity>
          </View>
        </Card>
      )}

      {step === 'done' && (
        <Card padding={28} style={{ gap: 20, maxWidth: 520, alignItems: 'center' }}>
          <View style={[styles.successIcon, { backgroundColor: 'rgba(239,68,68,0.12)', borderColor: 'rgba(239,68,68,0.2)' }]}>
            <Check size={40} color="#ef4444" />
          </View>
          <Text style={styles.title}>Device Removed</Text>
          <Text style={styles.desc}><Text style={{ fontWeight: '600', color: '#fafafa' }}>{removed}</Text> has been removed from your account.</Text>
          <View style={styles.doneInfo}>
            <Shield size={16} color="#6b7280" />
            <Text style={styles.doneText}>MQTT topics have been cleaned up</Text>
          </View>
          <View style={styles.doneInfo}>
            <Trash2 size={16} color="#6b7280" />
            <Text style={styles.doneText}>All device data has been deleted</Text>
          </View>
          <TouchableOpacity style={styles.doneBtn} onPress={reset} activeOpacity={0.8}>
            <Text style={styles.doneBtnText}>Remove Another Device</Text>
          </TouchableOpacity>
        </Card>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: { gap: 20, maxWidth: 600 },
  header: { alignItems: 'center', gap: 6 },
  title: { fontSize: 20, fontWeight: '700', color: '#fafafa' },
  desc: { fontSize: 14, color: '#6b7280', textAlign: 'center' },
  deviceList: { gap: 10 },
  deviceCard: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#14141a', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#27272a' },
  deviceIcon: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  deviceInfo: { flex: 1 },
  deviceName: { fontSize: 15, fontWeight: '600', color: '#fafafa' },
  deviceMeta: { fontSize: 12, color: '#6b7280', marginTop: 2 },
  detailBox: { backgroundColor: '#1a1a22', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#27272a', gap: 10 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between' },
  detailLabel: { fontSize: 13, color: '#6b7280' },
  detailValue: { fontSize: 13, fontWeight: '600', color: '#fafafa' },
  warningBox: { backgroundColor: 'rgba(239,68,68,0.08)', borderWidth: 1, borderColor: 'rgba(239,68,68,0.15)', borderRadius: 10, padding: 14, gap: 4 },
  warningTitle: { fontSize: 14, fontWeight: '600', color: '#ef4444', marginBottom: 4 },
  warningBullet: { fontSize: 13, color: '#fca5a5', lineHeight: 20 },
  confirmLabel: { fontSize: 13, color: '#a1a1aa' },
  input: { backgroundColor: '#1a1a22', borderRadius: 12, borderWidth: 1, borderColor: '#27272a', paddingVertical: 14, paddingHorizontal: 16, fontSize: 15, color: '#fafafa', textAlign: 'center', outlineStyle: 'none' },
  errorBox: { backgroundColor: 'rgba(239,68,68,0.1)', borderWidth: 1, borderColor: 'rgba(239,68,68,0.2)', borderRadius: 10, padding: 12 },
  errorText: { color: '#ef4444', fontSize: 13, textAlign: 'center' },
  btnRow: { flexDirection: 'row', gap: 12 },
  cancelBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, backgroundColor: '#1a1a22', borderWidth: 1, borderColor: '#27272a', alignItems: 'center' },
  cancelText: { color: '#6b7280', fontSize: 15, fontWeight: '500' },
  removeBtn: { flex: 2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 12, backgroundColor: '#ef4444' },
  removeBtnDisabled: { opacity: 0.4 },
  removeText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  successIcon: { width: 72, height: 72, borderRadius: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  doneInfo: { flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'flex-start' },
  doneText: { fontSize: 13, color: '#6b7280' },
  doneBtn: { paddingVertical: 14, paddingHorizontal: 24, borderRadius: 12, backgroundColor: '#7c3aed', alignSelf: 'stretch', alignItems: 'center' },
  doneBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
})
