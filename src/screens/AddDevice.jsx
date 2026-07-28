import { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView, useWindowDimensions } from 'react-native'
import { QrCode, Wifi, Cpu, Check, ArrowRight, Loader, Zap, Shield, Radio, Smartphone, Lock, Plus } from 'lucide-react'
import Card from '../components/common/Card'
import { useElectra } from '../context/ElectraContext'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { DEVICE_TYPES } from '../models/schemas'

const WIZARD_STEPS = [
  { id: 'scan', label: 'Scan QR', icon: QrCode },
  { id: 'verify', label: 'Verify', icon: Shield },
  { id: 'wifi', label: 'Configure WiFi', icon: Wifi },
  { id: 'register', label: 'Register', icon: Radio },
  { id: 'done', label: 'Done', icon: Check },
]

export default function AddDevice({ onNavigate }) {
  const { addDevice } = useElectra()
  const { userProfile } = useAuth()
  const { theme } = useTheme()
  const { width } = useWindowDimensions()
  const isMobile = width < 768
  const [step, setStep] = useState(0)
  const [qrData, setQrData] = useState('')
  const [deviceId, setDeviceId] = useState('')
  const [deviceName, setDeviceName] = useState('')
  const [deviceType, setDeviceType] = useState('switch')
  const [homeId, setHomeId] = useState('')
  const [roomId, setRoomId] = useState('')
  const [wifiSSID, setWifiSSID] = useState('')
  const [wifiPassword, setWifiPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [registeredDevice, setRegisteredDevice] = useState(null)

  // Simulated QR scan
  const handleScanQR = () => {
    setLoading(true)
    setTimeout(() => {
      const fakeQR = `electra://device/EL-${Math.random().toString(36).slice(2, 8).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
      setQrData(fakeQR)
      setDeviceId(fakeQR.split('/').pop())
      setLoading(false)
      setStep(1)
    }, 1500)
  }

  const handleVerify = () => {
    if (!deviceId) { setError('Invalid device ID'); return }
    setStep(2)
    setError('')
  }

  const handleConfigureWifi = () => {
    if (!wifiSSID) { setError('Please enter WiFi network name'); return }
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      setStep(3)
      setError('')
    }, 2000)
  }

  const handleRegister = async () => {
    if (!deviceName || !deviceType) { setError('Please fill device details'); return }
    setLoading(true)
    setError('')
    try {
      const result = await addDevice({
        name: deviceName,
        type: deviceType,
        model: `EL-${deviceType.toUpperCase()}-1`,
        homeId: homeId || userProfile?.homes ? Object.keys(userProfile.homes)[0] : '',
        roomId,
        qrData,
        status: 'online',
      })
      setRegisteredDevice(result)
      setSuccess('Device registered successfully!')
      setStep(4)
    } catch (err) {
      setError('Failed to register device')
    } finally {
      setLoading(false)
    }
  }

  const reset = () => {
    setStep(0); setQrData(''); setDeviceId(''); setDeviceName(''); setDeviceType('switch')
    setWifiSSID(''); setWifiPassword(''); setError(''); setSuccess(''); setRegisteredDevice(null)
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.bg }]} contentContainerStyle={styles.inner}>
      {/* Progress Steps */}
      <View style={styles.progressBar}>
        {WIZARD_STEPS.map((s, i) => (
          <View key={s.id} style={styles.progressItem}>
            <View style={[styles.progressDot, i <= step && styles.progressDotActive, i === step && styles.progressDotCurrent]}>
              <s.icon size={14} color={i <= step ? '#a78bfa' : '#4b5563'} />
            </View>
            <Text style={[styles.progressLabel, i <= step && styles.progressLabelActive]}>{s.label}</Text>
            {i < WIZARD_STEPS.length - 1 && <View style={[styles.progressLine, i < step && styles.progressLineActive]} />}
          </View>
        ))}
      </View>

      <Card padding={28} style={styles.mainCard}>
        {/* Step 0: Scan QR */}
        {step === 0 && (
          <View style={styles.stepContent}>
            <View style={styles.stepIconWrap}>
              <QrCode size={48} color="#a78bfa" />
            </View>
            <Text style={styles.stepTitle}>Scan Device QR Code</Text>
            <Text style={styles.stepDesc}>Point your camera at the QR code on the back of your Electra device to begin pairing.</Text>
            <TouchableOpacity style={styles.primaryBtn} onPress={handleScanQR} activeOpacity={0.8} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <QrCode size={18} color="#fff" />}
              <Text style={styles.primaryBtnText}>{loading ? 'Scanning...' : 'Start Scanning'}</Text>
            </TouchableOpacity>
            <View style={styles.alternativeRow}>
              <View style={styles.alternativeLine} />
              <Text style={styles.alternativeText}>or enter manually</Text>
              <View style={styles.alternativeLine} />
            </View>
            <TextInput
              style={styles.input}
              placeholder="Enter Device ID"
              placeholderTextColor="#6b7280"
              value={deviceId}
              onChangeText={(t) => { setDeviceId(t); setError('') }}
            />
            {deviceId ? (
              <TouchableOpacity style={[styles.primaryBtn, styles.secondaryBtn]} onPress={() => { setStep(1); setError('') }} activeOpacity={0.8}>
                <ArrowRight size={18} color="#a78bfa" />
                <Text style={[styles.primaryBtnText, { color: '#a78bfa' }]}>Continue</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        )}

        {/* Step 1: Verify */}
        {step === 1 && (
          <View style={styles.stepContent}>
            <View style={[styles.stepIconWrap, { backgroundColor: 'rgba(96,165,250,0.12)', borderColor: 'rgba(96,165,250,0.2)' }]}>
              <Shield size={48} color="#60a5fa" />
            </View>
            <Text style={styles.stepTitle}>Verify Device</Text>
            <View style={styles.verifyCard}>
              <View style={styles.verifyRow}>
                <Text style={styles.verifyLabel}>Device ID</Text>
                <Text style={styles.verifyValue}>{deviceId}</Text>
              </View>
              <View style={styles.verifyRow}>
                <Text style={styles.verifyLabel}>Model</Text>
                <Text style={styles.verifyValue}>Electra Smart {DEVICE_TYPES.find((t) => t.value === deviceType)?.label || 'Device'}</Text>
              </View>
              <View style={styles.verifyRow}>
                <Text style={styles.verifyLabel}>Firmware</Text>
                <Text style={styles.verifyValue}>v1.0.0</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.primaryBtn} onPress={handleVerify} activeOpacity={0.8}>
              <Check size={18} color="#fff" />
              <Text style={styles.primaryBtnText}>Confirm & Continue</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Step 2: WiFi Config */}
        {step === 2 && (
          <View style={styles.stepContent}>
            <View style={[styles.stepIconWrap, { backgroundColor: 'rgba(96,165,250,0.12)', borderColor: 'rgba(96,165,250,0.2)' }]}>
              <Wifi size={48} color="#60a5fa" />
            </View>
            <Text style={styles.stepTitle}>Configure WiFi</Text>
            <Text style={styles.stepDesc}>Connect your device to your home WiFi network.</Text>
            <View style={styles.inputGroup}>
              <Wifi size={16} color="#6b7280" />
              <TextInput style={styles.inputField} placeholder="WiFi Network Name (SSID)" placeholderTextColor="#6b7280" value={wifiSSID} onChangeText={setWifiSSID} />
            </View>
            <View style={styles.inputGroup}>
              <Lock size={16} color="#6b7280" />
              <TextInput style={styles.inputField} placeholder="WiFi Password" placeholderTextColor="#6b7280" value={wifiPassword} onChangeText={setWifiPassword} secureTextEntry />
            </View>
            <TouchableOpacity style={styles.primaryBtn} onPress={handleConfigureWifi} activeOpacity={0.8} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Radio size={18} color="#fff" />}
              <Text style={styles.primaryBtnText}>{loading ? 'Connecting...' : 'Connect Device'}</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Step 3: Register */}
        {step === 3 && (
          <View style={styles.stepContent}>
            <View style={[styles.stepIconWrap, { backgroundColor: 'rgba(167,139,250,0.12)', borderColor: 'rgba(167,139,250,0.2)' }]}>
              <Cpu size={48} color="#a78bfa" />
            </View>
            <Text style={styles.stepTitle}>Register Device</Text>
            <Text style={styles.stepDesc}>Give your device a name and assign it to a room.</Text>
            <View style={styles.inputGroup}>
              <Smartphone size={16} color="#6b7280" />
              <TextInput style={styles.inputField} placeholder="Device Name (e.g. Living Room Light)" placeholderTextColor="#6b7280" value={deviceName} onChangeText={setDeviceName} />
            </View>
            <Text style={styles.fieldLabel}>Device Type</Text>
            <View style={styles.chipRow}>
              {DEVICE_TYPES.map((t) => (
                <TouchableOpacity
                  key={t.value}
                  style={[styles.chip, deviceType === t.value && styles.chipActive]}
                  onPress={() => setDeviceType(t.value)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.chipText, deviceType === t.value && styles.chipTextActive]}>{t.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput style={styles.input} placeholder="Room (e.g. Living Room)" placeholderTextColor="#6b7280" value={roomId} onChangeText={setRoomId} />
            <TouchableOpacity style={styles.primaryBtn} onPress={handleRegister} activeOpacity={0.8} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Check size={18} color="#fff" />}
              <Text style={styles.primaryBtnText}>{loading ? 'Registering...' : 'Register Device'}</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Step 4: Done */}
        {step === 4 && (
          <View style={styles.stepContent}>
            <View style={[styles.stepIconWrap, { backgroundColor: 'rgba(34,197,94,0.12)', borderColor: 'rgba(34,197,94,0.2)' }]}>
              <Check size={48} color="#22c55e" />
            </View>
            <Text style={styles.stepTitle}>Device Added Successfully!</Text>
            <Text style={styles.stepDesc}>Your {deviceName} is now connected and ready to use.</Text>
            <View style={styles.doneCard}>
              <Zap size={20} color="#a78bfa" />
              <View style={styles.doneInfo}>
                <Text style={styles.doneLabel}>{deviceName}</Text>
                <Text style={styles.doneSub}>{deviceId}</Text>
              </View>
            </View>
            <View style={styles.doneActions}>
              <TouchableOpacity style={[styles.primaryBtn, styles.secondaryBtn]} onPress={reset} activeOpacity={0.8}>
                <Plus size={18} color="#a78bfa" />
                <Text style={[styles.primaryBtnText, { color: '#a78bfa' }]}>Add Another Device</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.primaryBtn} onPress={() => onNavigate('control-device')} activeOpacity={0.8}>
                <Smartphone size={18} color="#fff" />
                <Text style={styles.primaryBtnText}>Control Devices</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}
      </Card>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: { gap: 20, maxWidth: 600 },
  progressBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4 },
  progressItem: { flexDirection: 'row', alignItems: 'center', flex: 1 },

  mainCard: { gap: 20 },
  stepContent: { alignItems: 'center', gap: 16 },
  stepIconWrap: { width: 80, height: 80, borderRadius: 20, backgroundColor: 'rgba(167,139,250,0.12)', borderWidth: 1, borderColor: 'rgba(167,139,250,0.2)', alignItems: 'center', justifyContent: 'center' },

  primaryBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#7c3aed', paddingVertical: 14, paddingHorizontal: 24, borderRadius: 12, alignSelf: 'stretch', justifyContent: 'center' },
  primaryBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  secondaryBtn: { backgroundColor: 'transparent', borderWidth: 1, borderColor: 'rgba(167,139,250,0.3)' },
  input: { backgroundColor: '#1a1a22', borderRadius: 12, borderWidth: 1, borderColor: '#27272a', paddingVertical: 14, paddingHorizontal: 16, fontSize: 15, color: '#fafafa', alignSelf: 'stretch', outlineStyle: 'none' },
  inputGroup: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1a1a22', borderRadius: 12, borderWidth: 1, borderColor: '#27272a', paddingHorizontal: 14, alignSelf: 'stretch', gap: 10 },
  inputField: { flex: 1, paddingVertical: 14, fontSize: 15, color: '#fafafa', outlineStyle: 'none' },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: '#a1a1aa', alignSelf: 'flex-start', marginTop: 4 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 8, backgroundColor: '#1a1a22', borderWidth: 1, borderColor: '#27272a' },
  chipActive: { backgroundColor: 'rgba(167,139,250,0.12)', borderColor: 'rgba(167,139,250,0.3)' },
  chipText: { fontSize: 12, color: '#6b7280', fontWeight: '500' },
  chipTextActive: { color: '#a78bfa' },
  alternativeRow: { flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'stretch' },
  alternativeLine: { flex: 1, height: 1, backgroundColor: '#27272a' },
  alternativeText: { fontSize: 12 },
  verifyCard: { backgroundColor: '#1a1a22', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#27272a', alignSelf: 'stretch', gap: 12 },
  verifyRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },

  doneCard: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#1a1a22', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#27272a', alignSelf: 'stretch' },
  doneInfo: { flex: 1 },
  doneLabel: { fontSize: 15, fontWeight: '600', color: '#fafafa' },
  doneSub: { fontSize: 12, color: '#6b7280', fontFamily: 'monospace', marginTop: 2 },
  doneActions: { gap: 10, alignSelf: 'stretch', marginTop: 8 },
  errorBox: { backgroundColor: 'rgba(239,68,68,0.1)', borderWidth: 1, borderColor: 'rgba(239,68,68,0.2)', borderRadius: 10, padding: 12 },
  errorText: { color: '#ef4444', fontSize: 13, textAlign: 'center', fontWeight: '500' },
})
