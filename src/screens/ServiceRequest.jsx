import { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView, Image, useWindowDimensions } from 'react-native'
import { Wrench, Smartphone, Camera, Upload, Send, MessageSquare, Clock, Check, ChevronRight, AlertTriangle } from 'lucide-react'
import Card from '../components/common/Card'
import { useElectra } from '../context/ElectraContext'
import { useTheme } from '../context/ThemeContext'
import { SERVICE_CATEGORIES, TICKET_STATUSES, TICKET_PRIORITIES } from '../models/schemas'

export default function ServiceRequest() {
  const { devices, tickets, createTicket, addTicketUpdate } = useElectra()
  const { theme } = useTheme()
  const { width } = useWindowDimensions()
  const isMobile = width < 768
  const [step, setStep] = useState('select') // select | form | track
  const [selectedDevice, setSelectedDevice] = useState(null)
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [createdTicket, setCreatedTicket] = useState(null)
  const [replyText, setReplyText] = useState('')

  const handleSubmit = async () => {
    if (!category || !description) { setError('Please fill in all fields'); return }
    setLoading(true)
    setError('')
    try {
      const ticketId = await createTicket({
        deviceId: selectedDevice?.id || '',
        deviceName: selectedDevice?.name || 'Unknown',
        problem: category,
        category,
        description,
        imageUrl,
        priority: 'medium',
      })
      setCreatedTicket({ id: ticketId, name: selectedDevice?.name })
      setStep('track')
    } catch (err) {
      setError('Failed to create ticket')
    } finally {
      setLoading(false)
    }
  }

  const handleAddReply = async (ticketId) => {
    if (!replyText.trim()) return
    await addTicketUpdate(ticketId, replyText.trim(), 'user')
    setReplyText('')
  }

  const myTickets = tickets

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.bg }]} contentContainerStyle={styles.inner}>
      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity style={[styles.tab, step === 'select' && styles.tabActive]} onPress={() => setStep('select')} activeOpacity={0.7}>
          <Wrench size={16} color={step === 'select' ? '#a78bfa' : '#6b7280'} />
          <Text style={[styles.tabText, step === 'select' && styles.tabTextActive]}>New Request</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, step === 'track' && styles.tabActive]} onPress={() => setStep('track')} activeOpacity={0.7}>
          <Clock size={16} color={step === 'track' ? '#a78bfa' : '#6b7280'} />
          <Text style={[styles.tabText, step === 'track' && styles.tabTextActive]}>Track Status ({myTickets.length})</Text>
        </TouchableOpacity>
      </View>

      {step === 'select' && (
        <>
          <View style={styles.header}>
            <Wrench size={24} color="#f59e0b" />
            <Text style={styles.title}>Service Request</Text>
            <Text style={styles.desc}>Select a device and describe the issue.</Text>
          </View>

          {/* Device Selection */}
          {devices.length > 0 && (
            <Card padding={16} style={{ gap: 10 }}>
              <Text style={styles.sectionLabel}>Select Device</Text>
              {devices.map((device) => (
                <TouchableOpacity
                  key={device.id}
                  style={[styles.deviceCard, selectedDevice?.id === device.id && styles.deviceCardActive]}
                  onPress={() => setSelectedDevice(device)}
                  activeOpacity={0.7}
                >
                  <Smartphone size={18} color={selectedDevice?.id === device.id ? '#a78bfa' : '#6b7280'} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.deviceName, selectedDevice?.id === device.id && { color: '#fafafa' }]}>{device.name}</Text>
                    <Text style={styles.deviceMeta}>{device.type} · {device.roomId || 'No room'}</Text>
                  </View>
                  {selectedDevice?.id === device.id && <Check size={16} color="#a78bfa" />}
                </TouchableOpacity>
              ))}
            </Card>
          )}

          {/* Problem Category */}
          <Card padding={16} style={{ gap: 10 }}>
            <Text style={styles.sectionLabel}>What's the issue?</Text>
            <View style={styles.categoryGrid}>
              {SERVICE_CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.categoryChip, category === cat && styles.categoryChipActive]}
                  onPress={() => { setCategory(cat); setError('') }}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.categoryText, category === cat && styles.categoryTextActive]}>{cat}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Card>

          {/* Description */}
          <Card padding={16} style={{ gap: 10 }}>
            <Text style={styles.sectionLabel}>Description</Text>
            <TextInput
              style={styles.textArea}
              placeholder="Describe the issue in detail..."
              placeholderTextColor="#4b5563"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
            />
            {/* Image Upload */}
            <TouchableOpacity style={styles.uploadBtn} onPress={() => setImageUrl('https://picsum.photos/400/300')} activeOpacity={0.7}>
              <Camera size={18} color="#6b7280" />
              <Text style={styles.uploadText}>Add Photo (optional)</Text>
              {imageUrl ? <Check size={16} color="#22c55e" /> : null}
            </TouchableOpacity>
            {imageUrl && (
              <View style={{ borderRadius: 8, overflow: 'hidden', height: 120, backgroundColor: '#1a1a22' }}>
                <Image source={{ uri: imageUrl }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
              </View>
            )}
          </Card>

          {error && <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View>}

          <TouchableOpacity style={[styles.primaryBtn, loading && { opacity: 0.6 }]} onPress={handleSubmit} activeOpacity={0.8} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Send size={18} color="#fff" />}
            <Text style={styles.primaryBtnText}>{loading ? 'Submitting...' : 'Submit Request'}</Text>
          </TouchableOpacity>
        </>
      )}

      {step === 'track' && (
        <View style={{ gap: 14 }}>
          {myTickets.length === 0 ? (
            <Card padding={24} style={{ alignItems: 'center', gap: 12 }}>
              <Wrench size={36} color="#4b5563" />
              <Text style={{ color: '#6b7280', fontSize: 15 }}>No service tickets yet</Text>
            </Card>
          ) : myTickets.sort((a, b) => b.createdAt - a.createdAt).map((ticket) => {
            const statusInfo = TICKET_STATUSES.find((s) => s.value === ticket.status)
            const priorityInfo = TICKET_PRIORITIES.find((p) => p.value === ticket.priority)

            return (
              <Card key={ticket.id} padding={16} style={{ gap: 12 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 15, fontWeight: '600', color: '#fafafa' }}>{ticket.problem || ticket.category}</Text>
                    <Text style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>{ticket.deviceName} · {new Date(ticket.createdAt).toLocaleDateString()}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    {priorityInfo && (
                      <View style={{ paddingVertical: 3, paddingHorizontal: 8, borderRadius: 6, backgroundColor: priorityInfo.color + '15' }}>
                        <Text style={{ fontSize: 10, fontWeight: '600', color: priorityInfo.color }}>{priorityInfo.label}</Text>
                      </View>
                    )}
                    {statusInfo && (
                      <View style={{ paddingVertical: 3, paddingHorizontal: 8, borderRadius: 6, backgroundColor: statusInfo.color + '15' }}>
                        <Text style={{ fontSize: 10, fontWeight: '600', color: statusInfo.color }}>{statusInfo.label}</Text>
                      </View>
                    )}
                  </View>
                </View>

                {ticket.description ? (
                  <Text style={{ fontSize: 13, color: '#a1a1aa', lineHeight: 18 }}>{ticket.description}</Text>
                ) : null}

                {ticket.technicianName && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(167,139,250,0.08)', borderRadius: 8, padding: 10 }}>
                    <Wrench size={14} color="#a78bfa" />
                    <Text style={{ fontSize: 13, color: '#a78bfa' }}>Technician: {ticket.technicianName}</Text>
                  </View>
                )}

                {/* Updates */}
                {ticket.updates && ticket.updates.length > 0 && (
                  <View style={{ gap: 8 }}>
                    <Text style={{ fontSize: 12, fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5 }}>Updates</Text>
                    {ticket.updates.slice(-3).map((update, i) => (
                      <View key={i} style={{ flexDirection: 'row', gap: 8, paddingVertical: 4 }}>
                        <MessageSquare size={14} color="#4b5563" style={{ marginTop: 2 }} />
                        <View style={{ flex: 1 }}>
                          <Text style={{ fontSize: 13, color: '#d4d4d8' }}>{update.message}</Text>
                          <Text style={{ fontSize: 11, color: '#4b5563', marginTop: 2 }}>{new Date(update.timestamp).toLocaleString()}</Text>
                        </View>
                      </View>
                    ))}
                  </View>
                )}

                {/* Reply */}
                {ticket.status !== 'closed' && ticket.status !== 'resolved' && (
                  <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                    <TextInput
                      style={{ flex: 1, backgroundColor: '#1a1a22', borderRadius: 10, paddingVertical: 10, paddingHorizontal: 14, fontSize: 13, color: '#fafafa', borderWidth: 1, borderColor: '#27272a', outlineStyle: 'none' }}
                      placeholder="Add update..."
                      placeholderTextColor="#4b5563"
                      value={replyText}
                      onChangeText={setReplyText}
                    />
                    <TouchableOpacity
                      style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: replyText.trim() ? '#7c3aed' : '#1a1a22', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#27272a' }}
                      onPress={() => handleAddReply(ticket.id)}
                      activeOpacity={0.7}
                      disabled={!replyText.trim()}
                    >
                      <Send size={16} color={replyText.trim() ? '#fff' : '#4b5563'} />
                    </TouchableOpacity>
                  </View>
                )}
              </Card>
            )
          })}
        </View>
      )}

      {createdTicket && (
        <Card padding={20} style={{ gap: 14, borderColor: 'rgba(34,197,94,0.3)' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Check size={20} color="#22c55e" />
            <Text style={{ fontSize: 15, fontWeight: '600', color: '#fafafa' }}>Ticket Created</Text>
          </View>
          <Text style={{ fontSize: 13, color: '#6b7280' }}>
            Service request for <Text style={{ fontWeight: '600', color: '#fafafa' }}>{createdTicket.name}</Text> has been submitted successfully.
            Track its status above.
          </Text>
        </Card>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: { gap: 16, maxWidth: 700 },
  tabs: { flexDirection: 'row', backgroundColor: '#14141a', borderRadius: 12, padding: 4, borderWidth: 1, borderColor: '#27272a' },
  tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12, borderRadius: 10 },
  tabActive: { backgroundColor: '#1f1f26' },
  tabText: { fontSize: 13, fontWeight: '500', color: '#6b7280' },
  tabTextActive: { color: '#a78bfa' },
  header: { alignItems: 'center', gap: 6 },
  title: { fontSize: 20, fontWeight: '700', color: '#fafafa' },
  desc: { fontSize: 14, color: '#6b7280', textAlign: 'center' },
  sectionLabel: { fontSize: 13, fontWeight: '600', color: '#a1a1aa', textTransform: 'uppercase', letterSpacing: 0.5 },
  deviceCard: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 12, borderRadius: 10, backgroundColor: '#1a1a22', borderWidth: 1, borderColor: '#27272a' },
  deviceCardActive: { borderColor: 'rgba(167,139,250,0.3)', backgroundColor: 'rgba(167,139,250,0.06)' },
  deviceName: { fontSize: 14, fontWeight: '500', color: '#a1a1aa' },
  deviceMeta: { fontSize: 11, color: '#4b5563', marginTop: 1 },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  categoryChip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 10, backgroundColor: '#1a1a22', borderWidth: 1, borderColor: '#27272a' },
  categoryChipActive: { backgroundColor: 'rgba(167,139,250,0.1)', borderColor: 'rgba(167,139,250,0.3)' },
  categoryText: { fontSize: 12, color: '#6b7280', fontWeight: '500' },
  categoryTextActive: { color: '#a78bfa' },
  textArea: { backgroundColor: '#1a1a22', borderRadius: 12, borderWidth: 1, borderColor: '#27272a', paddingVertical: 14, paddingHorizontal: 16, fontSize: 14, color: '#fafafa', minHeight: 100, outlineStyle: 'none', textAlignVertical: 'top' },
  uploadBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, paddingHorizontal: 16, backgroundColor: '#1a1a22', borderRadius: 10, borderWidth: 1, borderColor: '#27272a', borderStyle: 'dashed' },
  uploadText: { fontSize: 13, color: '#6b7280', flex: 1 },
  errorBox: { backgroundColor: 'rgba(239,68,68,0.1)', borderWidth: 1, borderColor: 'rgba(239,68,68,0.2)', borderRadius: 10, padding: 12 },
  errorText: { color: '#ef4444', fontSize: 13, textAlign: 'center' },
  primaryBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 12, backgroundColor: '#7c3aed' },
  primaryBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
})
