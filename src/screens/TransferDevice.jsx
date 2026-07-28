import { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView, useWindowDimensions } from 'react-native'
import { ArrowRightLeft, Shield, User, Mail, Check, AlertTriangle, Smartphone } from 'lucide-react'
import Card from '../components/common/Card'
import { useElectra } from '../context/ElectraContext'
import { useTheme } from '../context/ThemeContext'

export default function TransferDevice() {
  const { devices, transferDevice } = useElectra()
  const { theme } = useTheme()
  const { width } = useWindowDimensions()
  const isMobile = width < 768
  const [selectedDevice, setSelectedDevice] = useState(null)
  const [newOwnerEmail, setNewOwnerEmail] = useState('')
  const [confirmEmail, setConfirmEmail] = useState('')
  const [step, setStep] = useState('select') // select | confirm | processing | done
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const handleSelect = (device) => {
    setSelectedDevice(device)
    setStep('confirm')
    setError('')
  }

  const handleTransfer = async () => {
    if (!newOwnerEmail || !confirmEmail) { setError('Please fill all fields'); return }
    if (newOwnerEmail !== confirmEmail) { setError('Emails do not match'); return }
    if (newOwnerEmail === selectedDevice.owner) { setError('Cannot transfer to yourself'); return }

    setLoading(true)
    setError('')
    try {
      const newOwner = await transferDevice(selectedDevice.id, newOwnerEmail)
      setResult({ device: selectedDevice.name, to: newOwnerEmail })
      setStep('done')
    } catch (err) {
      setError(err.message || 'Transfer failed. Check the email address.')
    } finally {
      setLoading(false)
    }
  }

  const reset = () => {
    setSelectedDevice(null); setNewOwnerEmail(''); setConfirmEmail('')
    setStep('select'); setError(''); setResult(null)
  }

  const myDevices = devices.filter((d) => d.status === 'online' || d.status === 'offline')

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.bg }]} contentContainerStyle={styles.inner}>
      {step === 'select' && (
        <>
          <View style={styles.header}>
            <ArrowRightLeft size={24} color="#a78bfa" />
            <Text style={[styles.title, { color: theme.text }]}>Transfer Device Ownership</Text>
            <Text style={[styles.desc, { color: theme.textMuted }]}>Select a device to transfer to another user.</Text>
          </View>

          {myDevices.length === 0 ? (
            <Card padding={24} style={{ alignItems: 'center', gap: 12 }}>
              <Smartphone size={36} color="#4b5563" />
              <Text style={{ color: theme.textMuted, fontSize: 15 }}>No devices available for transfer</Text>
            </Card>
          ) : (
            <View style={styles.deviceList}>
              {myDevices.map((device) => (
                <TouchableOpacity
                  key={device.id}
                  style={styles.deviceCard}
                  onPress={() => handleSelect(device)}
                  activeOpacity={0.7}
                >
                  <View style={styles.deviceIcon}>
                    <Smartphone size={20} color="#a78bfa" />
                  </View>
                  <View style={styles.deviceInfo}>
                    <Text style={styles.deviceName}>{device.name}</Text>
                    <Text style={styles.deviceMeta}>{device.type} · {device.roomId || 'No room'}</Text>
                  </View>
                  <ArrowRightLeft size={16} color="#4b5563" />
                </TouchableOpacity>
              ))}
            </View>
          )}
        </>
      )}

      {step === 'confirm' && selectedDevice && (
        <Card padding={28} style={{ gap: 20, maxWidth: 520 }}>
          <View style={styles.header}>
            <Shield size={32} color="#f59e0b" />
            <Text style={styles.title}>Transfer Confirmation</Text>
            <Text style={styles.desc}>You are about to transfer ownership of this device.</Text>
          </View>

          <View style={styles.verifyBox}>
            <Smartphone size={18} color="#a78bfa" />
            <View>
              <Text style={styles.verifyLabel}>Device</Text>
              <Text style={styles.verifyValue}>{selectedDevice.name}</Text>
              <Text style={styles.verifySub}>{selectedDevice.id}</Text>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Mail size={16} color="#6b7280" />
            <TextInput
              style={styles.inputField}
              placeholder="New Owner's Email"
              placeholderTextColor="#6b7280"
              value={newOwnerEmail}
              onChangeText={setNewOwnerEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Mail size={16} color="#6b7280" />
            <TextInput
              style={styles.inputField}
              placeholder="Confirm Email"
              placeholderTextColor="#6b7280"
              value={confirmEmail}
              onChangeText={setConfirmEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.warningBox}>
            <AlertTriangle size={16} color="#f59e0b" />
            <Text style={styles.warningText}>This action cannot be undone. The new owner will have full control over this device.</Text>
          </View>

          {error ? <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View> : null}

          <View style={styles.btnRow}>
            <TouchableOpacity style={styles.cancelBtn} onPress={reset} activeOpacity={0.7}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.transferBtn} onPress={handleTransfer} activeOpacity={0.8} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <ArrowRightLeft size={16} color="#fff" />}
              <Text style={styles.transferText}>{loading ? 'Transferring...' : 'Transfer Ownership'}</Text>
            </TouchableOpacity>
          </View>
        </Card>
      )}

      {step === 'done' && result && (
        <Card padding={28} style={{ gap: 20, maxWidth: 520, alignItems: 'center' }}>
          <View style={styles.successIcon}>
            <Check size={40} color="#22c55e" />
          </View>
          <Text style={styles.title}>Transfer Complete</Text>
          <Text style={styles.desc}>
            <Text style={{ fontWeight: '600', color: theme.text }}>{result.device}</Text> has been transferred to{' '}
            <Text style={{ fontWeight: '600', color: theme.text }}>{result.to}</Text>
          </Text>
          <View style={styles.doneInfo}>
            <User size={16} color="#6b7280" />
            <Text style={styles.doneText}>Both users will receive a notification</Text>
          </View>
          <View style={styles.doneInfo}>
            <Mail size={16} color="#6b7280" />
            <Text style={styles.doneText}>An email confirmation has been sent</Text>
          </View>
          <TouchableOpacity style={styles.doneBtn} onPress={reset} activeOpacity={0.8}>
            <Text style={styles.doneBtnText}>Transfer Another Device</Text>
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
  deviceIcon: { width: 40, height: 40, borderRadius: 10, backgroundColor: 'rgba(167,139,250,0.1)', alignItems: 'center', justifyContent: 'center' },
  deviceInfo: { flex: 1 },
  deviceName: { fontSize: 15, fontWeight: '600', color: '#fafafa' },
  deviceMeta: { fontSize: 12, color: '#6b7280', marginTop: 2 },
  verifyBox: { flexDirection: 'row', gap: 14, backgroundColor: '#1a1a22', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#27272a' },
  verifyLabel: { fontSize: 11, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5 },
  verifyValue: { fontSize: 15, fontWeight: '600', color: '#fafafa', marginTop: 2 },
  verifySub: { fontSize: 11, color: '#4b5563', fontFamily: 'monospace', marginTop: 2 },
  inputGroup: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1a1a22', borderRadius: 12, borderWidth: 1, borderColor: '#27272a', paddingHorizontal: 14, gap: 10 },
  inputField: { flex: 1, paddingVertical: 14, fontSize: 15, color: '#fafafa', outlineStyle: 'none' },
  warningBox: { flexDirection: 'row', gap: 10, backgroundColor: 'rgba(245,158,11,0.08)', borderWidth: 1, borderColor: 'rgba(245,158,11,0.2)', borderRadius: 10, padding: 12 },
  warningText: { flex: 1, fontSize: 13, color: '#fbbf24', lineHeight: 18 },
  errorBox: { backgroundColor: 'rgba(239,68,68,0.1)', borderWidth: 1, borderColor: 'rgba(239,68,68,0.2)', borderRadius: 10, padding: 12 },
  errorText: { color: '#ef4444', fontSize: 13, textAlign: 'center' },
  btnRow: { flexDirection: 'row', gap: 12 },
  cancelBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, backgroundColor: '#1a1a22', borderWidth: 1, borderColor: '#27272a', alignItems: 'center' },
  cancelText: { color: '#6b7280', fontSize: 15, fontWeight: '500' },
  transferBtn: { flex: 2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 12, backgroundColor: '#7c3aed' },
  transferText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  successIcon: { width: 72, height: 72, borderRadius: 20, backgroundColor: 'rgba(34,197,94,0.12)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(34,197,94,0.2)' },
  doneInfo: { flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'flex-start' },
  doneText: { fontSize: 13, color: '#6b7280' },
  doneBtn: { paddingVertical: 14, paddingHorizontal: 24, borderRadius: 12, backgroundColor: '#7c3aed', alignSelf: 'stretch', alignItems: 'center' },
  doneBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
})
