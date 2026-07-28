import { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView, useWindowDimensions } from 'react-native'
import { CalendarCheck, Calendar, Clock, MapPin, ChevronRight, Check, CreditCard, Wrench, Zap } from 'lucide-react'
import Card from '../components/common/Card'
import { useElectra } from '../context/ElectraContext'
import { useTheme } from '../context/ThemeContext'
import { PRODUCTS, TIME_SLOTS } from '../models/schemas'

export default function InstallationBooking({ onNavigate }) {
  const { createBooking, bookings, cancelBooking } = useElectra()
  const { theme } = useTheme()
  const { width } = useWindowDimensions()
  const isMobile = width < 768
  const [step, setStep] = useState('select') // select | schedule | confirm | done
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedSlot, setSelectedSlot] = useState('')
  const [address, setAddress] = useState('')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [bookingId, setBookingId] = useState(null)

  // Generate next 14 days
  const getDates = () => {
    const dates = []
    for (let i = 1; i <= 14; i++) {
      const d = new Date()
      d.setDate(d.getDate() + i)
      dates.push(d)
    }
    return dates
  }

  const handleSelectProduct = (product) => {
    setSelectedProduct(product)
    setStep('schedule')
  }

  const handleSchedule = () => {
    if (!selectedDate || !selectedSlot) { setError('Please select date and time'); return }
    setStep('confirm')
    setError('')
  }

  const handleConfirm = async () => {
    setLoading(true)
    setError('')
    try {
      const id = await createBooking({
        product: selectedProduct.name,
        productType: selectedProduct.type,
        date: selectedDate,
        timeSlot: selectedSlot,
        address,
        notes,
        amount: selectedProduct.price,
        paymentStatus: 'pending',
      })
      setBookingId(id)
      setStep('done')
    } catch (err) {
      setError('Failed to create booking')
    } finally {
      setLoading(false)
    }
  }

  const reset = () => {
    setStep('select'); setSelectedProduct(null); setSelectedDate(''); setSelectedSlot('')
    setAddress(''); setNotes(''); setError(''); setBookingId(null)
  }

  const formatDate = (d) => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    return { day: days[d.getDay()], date: d.getDate(), month: months[d.getMonth()], full: d.toISOString().split('T')[0] }
  }

  const activeBookings = bookings.filter((b) => b.status !== 'cancelled' && b.status !== 'completed')

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.bg }]} contentContainerStyle={styles.inner}>
      {step === 'select' && (
        <>
          <View style={styles.header}>
            <CalendarCheck size={24} color="#60a5fa" />
            <Text style={styles.title}>Installation Booking</Text>
            <Text style={styles.desc}>Select a product for installation.</Text>
          </View>

          {activeBookings.length > 0 && (
            <Card padding={16} style={{ gap: 10 }}>
              <Text style={styles.sectionTitle}>Active Bookings</Text>
              {activeBookings.map((b) => (
                <View key={b.id} style={styles.bookingCard}>
                  <View style={styles.bookingInfo}>
                    <Text style={styles.bookingName}>{b.product}</Text>
                    <Text style={styles.bookingMeta}>{b.date} · {b.timeSlot}</Text>
                    <View style={[styles.statusChip, { backgroundColor: getStatusBg(b.status), borderColor: getStatusBorder(b.status) }]}>
                      <Text style={[styles.statusText, { color: getStatusColor(b.status) }]}>{b.status}</Text>
                    </View>
                  </View>
                </View>
              ))}
            </Card>
          )}

          <View style={styles.productGrid}>
            {PRODUCTS.map((product) => (
              <TouchableOpacity
                key={product.id}
                style={styles.productCard}
                onPress={() => handleSelectProduct(product)}
                activeOpacity={0.7}
              >
                <Zap size={24} color="#a78bfa" />
                <Text style={styles.productName}>{product.name}</Text>
                <Text style={styles.productPrice}>₹{product.price}</Text>
                <View style={styles.productType}>
                  <Text style={styles.productTypeText}>{product.type}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}

      {step === 'schedule' && selectedProduct && (
        <Card padding={28} style={{ gap: 20, maxWidth: 600 }}>
          <View style={styles.header}>
            <Calendar size={24} color="#60a5fa" />
            <Text style={styles.title}>Schedule Installation</Text>
            <Text style={styles.desc}>{selectedProduct.name}</Text>
          </View>

          <Text style={styles.fieldLabel}>Select Date</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dateScroll}>
            {getDates().map((d) => {
              const { day, date, month, full } = formatDate(d)
              const isSelected = selectedDate === full
              return (
                <TouchableOpacity
                  key={full}
                  style={[styles.dateCard, isSelected && styles.dateCardActive]}
                  onPress={() => { setSelectedDate(full); setError('') }}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.dateDay, isSelected && styles.dateTextActive]}>{day}</Text>
                  <Text style={[styles.dateNum, isSelected && styles.dateTextActive]}>{date}</Text>
                  <Text style={[styles.dateMonth, isSelected && styles.dateTextActive]}>{month}</Text>
                </TouchableOpacity>
              )
            })}
          </ScrollView>

          <Text style={styles.fieldLabel}>Time Slot</Text>
          <View style={styles.slotGrid}>
            {TIME_SLOTS.map((slot) => (
              <TouchableOpacity
                key={slot}
                style={[styles.slotCard, selectedSlot === slot && styles.slotCardActive]}
                onPress={() => { setSelectedSlot(slot); setError('') }}
                activeOpacity={0.7}
              >
                <Clock size={14} color={selectedSlot === slot ? '#a78bfa' : '#6b7280'} />
                <Text style={[styles.slotText, selectedSlot === slot && styles.slotTextActive]}>{slot}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TextInput style={styles.input} placeholder="Installation Address" placeholderTextColor="#6b7280" value={address} onChangeText={setAddress} multiline />
          <TextInput style={styles.input} placeholder="Notes (optional)" placeholderTextColor="#6b7280" value={notes} onChangeText={setNotes} />

          {error && <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View>}

          <TouchableOpacity style={styles.primaryBtn} onPress={handleSchedule} activeOpacity={0.8}>
            <ChevronRight size={18} color="#fff" />
            <Text style={styles.primaryBtnText}>Continue to Confirmation</Text>
          </TouchableOpacity>
        </Card>
      )}

      {step === 'confirm' && selectedProduct && (
        <Card padding={28} style={{ gap: 20, maxWidth: 600 }}>
          <View style={styles.header}>
            <CreditCard size={24} color="#f59e0b" />
            <Text style={styles.title}>Confirm Booking</Text>
          </View>

          <View style={styles.summaryBox}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Product</Text>
              <Text style={styles.summaryValue}>{selectedProduct.name}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Date</Text>
              <Text style={styles.summaryValue}>{selectedDate}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Time</Text>
              <Text style={styles.summaryValue}>{selectedSlot}</Text>
            </View>
            {address ? <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Address</Text>
              <Text style={styles.summaryValue}>{address}</Text>
            </View> : null}
            <View style={[styles.summaryRow, { borderTopWidth: 1, borderTopColor: '#27272a', paddingTop: 12, marginTop: 4 }]}>
              <Text style={[styles.summaryLabel, { fontWeight: '700', color: '#fafafa' }]}>Total</Text>
              <Text style={[styles.summaryValue, { fontWeight: '700', fontSize: 18, color: '#a78bfa' }]}>₹{selectedProduct.price}</Text>
            </View>
          </View>

          {error && <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View>}

          <View style={styles.btnRow}>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => setStep('schedule')} activeOpacity={0.7}>
              <Text style={styles.cancelText}>Back</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.primaryBtn} onPress={handleConfirm} activeOpacity={0.8} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Check size={18} color="#fff" />}
              <Text style={styles.primaryBtnText}>{loading ? 'Booking...' : 'Confirm Booking'}</Text>
            </TouchableOpacity>
          </View>
        </Card>
      )}

      {step === 'done' && (
        <Card padding={28} style={{ gap: 20, maxWidth: 600, alignItems: 'center' }}>
          <View style={{ width: 72, height: 72, borderRadius: 20, backgroundColor: 'rgba(34,197,94,0.12)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(34,197,94,0.2)' }}>
            <Check size={40} color="#22c55e" />
          </View>
          <Text style={styles.title}>Booking Confirmed!</Text>
          <Text style={styles.desc}>
            Your installation for <Text style={{ fontWeight: '600', color: '#fafafa' }}>{selectedProduct?.name}</Text> has been booked.
            A technician will be assigned shortly.
          </Text>
          <View style={{ backgroundColor: '#1a1a22', borderRadius: 12, padding: 16, alignSelf: 'stretch', borderWidth: 1, borderColor: '#27272a', gap: 10 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 12, color: '#6b7280' }}>Booking ID</Text>
              <Text style={{ fontSize: 12, color: '#a78bfa', fontFamily: 'monospace' }}>{bookingId?.slice(-8)}</Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 12, color: '#6b7280' }}>Date</Text>
              <Text style={{ fontSize: 12, color: '#fafafa' }}>{selectedDate} · {selectedSlot}</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Wrench size={16} color="#6b7280" />
            <Text style={{ fontSize: 13, color: '#6b7280' }}>Technician assignment in progress</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 10, alignSelf: 'stretch' }}>
            <TouchableOpacity style={[styles.primaryBtn, { flex: 1, backgroundColor: '#1a1a22', borderWidth: 1, borderColor: '#27272a' }]} onPress={reset} activeOpacity={0.7}>
              <Text style={{ color: '#a1a1aa', fontSize: 15, fontWeight: '500' }}>Book Another</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.primaryBtn, { flex: 1 }]} onPress={() => onNavigate('dashboard')} activeOpacity={0.8}>
              <Text style={{ color: '#fff', fontSize: 15, fontWeight: '600' }}>Dashboard</Text>
            </TouchableOpacity>
          </View>
        </Card>
      )}
    </ScrollView>
  )
}

function getStatusBg(status) { return { pending: 'rgba(245,158,11,0.1)', confirmed: 'rgba(96,165,250,0.1)', in_progress: 'rgba(139,92,246,0.1)', completed: 'rgba(34,197,94,0.1)', cancelled: 'rgba(239,68,68,0.1)' }[status] || 'rgba(107,114,128,0.1)' }
function getStatusBorder(status) { return { pending: 'rgba(245,158,11,0.2)', confirmed: 'rgba(96,165,250,0.2)', in_progress: 'rgba(139,92,246,0.2)', completed: 'rgba(34,197,94,0.2)', cancelled: 'rgba(239,68,68,0.2)' }[status] || 'rgba(107,114,128,0.2)' }
function getStatusColor(status) { return { pending: '#f59e0b', confirmed: '#60a5fa', in_progress: '#8b5cf6', completed: '#22c55e', cancelled: '#ef4444' }[status] || '#6b7280' }

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: { gap: 20, maxWidth: 800 },
  header: { alignItems: 'center', gap: 6 },
  title: { fontSize: 20, fontWeight: '700', color: '#fafafa' },
  desc: { fontSize: 14, color: '#6b7280', textAlign: 'center' },
  sectionTitle: { fontSize: 14, fontWeight: '600', color: '#a1a1aa', textTransform: 'uppercase', letterSpacing: 0.5 },
  bookingCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#1a1a22', borderRadius: 10, padding: 12 },
  bookingInfo: { flex: 1, gap: 4 },
  bookingName: { fontSize: 14, fontWeight: '600', color: '#fafafa' },
  bookingMeta: { fontSize: 12, color: '#6b7280' },
  statusChip: { paddingVertical: 4, paddingHorizontal: 10, borderRadius: 6, borderWidth: 1, alignSelf: 'flex-start', marginTop: 4 },
  statusText: { fontSize: 11, fontWeight: '600', textTransform: 'capitalize' },
  productGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  productCard: { backgroundColor: '#14141a', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#27272a', gap: 8, width: '47%', minWidth: 150 },
  productName: { fontSize: 14, fontWeight: '600', color: '#fafafa' },
  productPrice: { fontSize: 18, fontWeight: '700', color: '#a78bfa' },
  productType: { backgroundColor: 'rgba(167,139,250,0.1)', paddingVertical: 3, paddingHorizontal: 8, borderRadius: 6, alignSelf: 'flex-start' },
  productTypeText: { fontSize: 10, color: '#a78bfa', fontWeight: '600', textTransform: 'uppercase' },
  fieldLabel: { fontSize: 14, fontWeight: '600', color: '#a1a1aa' },
  dateScroll: { marginHorizontal: -4 },
  dateCard: { alignItems: 'center', paddingVertical: 12, paddingHorizontal: 14, backgroundColor: '#1a1a22', borderRadius: 12, borderWidth: 1, borderColor: '#27272a', marginHorizontal: 4, minWidth: 60, gap: 4 },
  dateCardActive: { borderColor: '#a78bfa', backgroundColor: 'rgba(167,139,250,0.1)' },
  dateDay: { fontSize: 11, color: '#6b7280', fontWeight: '500' },
  dateNum: { fontSize: 18, fontWeight: '700', color: '#fafafa' },
  dateMonth: { fontSize: 11, color: '#6b7280' },
  dateTextActive: { color: '#a78bfa' },
  slotGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slotCard: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 10, paddingHorizontal: 14, backgroundColor: '#1a1a22', borderRadius: 10, borderWidth: 1, borderColor: '#27272a' },
  slotCardActive: { borderColor: '#a78bfa', backgroundColor: 'rgba(167,139,250,0.1)' },
  slotText: { fontSize: 13, color: '#6b7280' },
  slotTextActive: { color: '#a78bfa', fontWeight: '600' },
  input: { backgroundColor: '#1a1a22', borderRadius: 12, borderWidth: 1, borderColor: '#27272a', paddingVertical: 14, paddingHorizontal: 16, fontSize: 15, color: '#fafafa', outlineStyle: 'none', minHeight: 48 },
  errorBox: { backgroundColor: 'rgba(239,68,68,0.1)', borderWidth: 1, borderColor: 'rgba(239,68,68,0.2)', borderRadius: 10, padding: 12 },
  errorText: { color: '#ef4444', fontSize: 13, textAlign: 'center' },
  primaryBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 12, backgroundColor: '#7c3aed' },
  primaryBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  btnRow: { flexDirection: 'row', gap: 12 },
  cancelBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, backgroundColor: '#1a1a22', borderWidth: 1, borderColor: '#27272a', alignItems: 'center' },
  cancelText: { color: '#6b7280', fontSize: 15, fontWeight: '500' },
  summaryBox: { backgroundColor: '#1a1a22', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#27272a', gap: 10 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summaryLabel: { fontSize: 14, color: '#6b7280' },
  summaryValue: { fontSize: 14, fontWeight: '600', color: '#fafafa', textAlign: 'right', flex: 1, marginLeft: 16 },
})
