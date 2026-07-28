import { View, Text, TouchableOpacity, StyleSheet, ScrollView, useWindowDimensions } from 'react-native'
import { Zap, Smartphone, CalendarCheck, Wrench, Bell, TrendingUp, Plus, ArrowRight, ChevronRight, Cpu, Home, Activity, Clock } from 'lucide-react'
import Card from '../components/common/Card'
import { useElectra } from '../context/ElectraContext'
import { useTheme } from '../context/ThemeContext'
import { BOOKING_STATUSES, TICKET_STATUSES } from '../models/schemas'

export default function Dashboard({ onNavigate }) {
  const { devices, bookings, tickets, notifications, onlineDevices, activeBookings, openTickets, unreadNotifs } = useElectra()
  const { theme } = useTheme()
  const { width } = useWindowDimensions()
  const isMobile = width < 768
  const isTablet = width >= 768 && width < 1024

  const stats = [
    { label: 'Devices', value: devices.length, sub: `${onlineDevices.length} online`, icon: Cpu, color: '#a78bfa', bg: 'rgba(167,139,250,0.12)' },
    { label: 'Active Bookings', value: activeBookings.length, sub: `${bookings.length} total`, icon: CalendarCheck, color: '#60a5fa', bg: 'rgba(96,165,250,0.12)' },
    { label: 'Open Tickets', value: openTickets.length, sub: `${tickets.length} total`, icon: Wrench, color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' },
    { label: 'Unread Alerts', value: unreadNotifs.length, sub: `${notifications.length} total`, icon: Bell, color: '#ef4444', bg: 'rgba(239,68,68,0.12)' },
  ]

  const recentActivity = [
    ...bookings.slice(0, 2).map((b) => ({
      icon: CalendarCheck,
      color: '#60a5fa',
      text: `Installation ${b.status}: ${b.product || 'Product'}`,
      time: new Date(b.createdAt).toLocaleDateString(),
    })),
    ...tickets.slice(0, 2).map((t) => ({
      icon: Wrench,
      color: '#f59e0b',
      text: `Service #${t.id?.slice(-6)}: ${t.problem?.slice(0, 30)}`,
      time: new Date(t.createdAt).toLocaleDateString(),
    })),
    ...devices.filter((d) => d.status === 'online').slice(0, 1).map((d) => ({
      icon: Cpu,
      color: '#22c55e',
      text: `${d.name} is online`,
      time: 'Just now',
    })),
  ]

  if (recentActivity.length === 0) {
    recentActivity.push(
      { icon: Zap, color: '#a78bfa', text: 'Welcome to Electra! Get started by adding your first device.', time: '' },
    )
  }

  const quickActions = [
    { label: 'Add Device', key: 'add-device', icon: Plus, color: '#a78bfa' },
    { label: 'Book Installation', key: 'bookings', icon: CalendarCheck, color: '#60a5fa' },
    { label: 'Raise Service', key: 'service', icon: Wrench, color: '#f59e0b' },
  ]

  const rooms = devices.reduce((acc, d) => {
    const room = d.roomId || 'Default'
    if (!acc[room]) acc[room] = []
    acc[room].push(d)
    return acc
  }, {})

  const statCardsCount = isMobile ? 2 : 4

  return (
    <View style={[styles.container, isMobile && styles.containerMobile]}>
      {/* Welcome */}
      <View style={[styles.welcome, isMobile && styles.welcomeMobile]}>
        <View style={isMobile && { flex: 1 }}>
          <Text style={[styles.welcomeTitle, { color: theme.text }, isMobile && styles.welcomeTitleMobile]}>
            Good {getGreeting()}
          </Text>
          <Text style={[styles.welcomeSub, { color: theme.textMuted }, isMobile && styles.welcomeSubMobile]}>
            Your home is running smoothly
          </Text>
        </View>
        <View style={[styles.welcomeChip, { backgroundColor: 'rgba(34,197,94,0.1)', borderColor: 'rgba(34,197,94,0.2)' }]}>
          <Activity size={14} color="#22c55e" />
          <Text style={[styles.welcomeChipText, { color: '#22c55e' }]}>{onlineDevices.length} online</Text>
        </View>
      </View>

      {/* Stats Grid */}
      <View style={[styles.statsGrid, isMobile && styles.statsGridMobile]}>
        {stats.slice(0, statCardsCount).map((stat, i) => (
          <Card key={i} padding={isMobile ? 14 : 16} style={[styles.statCard, isMobile && styles.statCardMobile]}>
            <View style={[styles.statIcon, { backgroundColor: stat.bg, width: isMobile ? 34 : 40, height: isMobile ? 34 : 40 }]}>
              <stat.icon size={isMobile ? 16 : 20} color={stat.color} />
            </View>
            <Text style={[styles.statValue, { color: theme.text }, isMobile && styles.statValueMobile]}>{stat.value}</Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }, isMobile && styles.statLabelMobile]}>{stat.label}</Text>
            <Text style={[styles.statSub, { color: theme.textMuted }]}>{stat.sub}</Text>
          </Card>
        ))}
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Quick Actions</Text>
        <View style={[styles.actionsRow, isMobile && styles.actionsRowMobile]}>
          {quickActions.map((action, i) => (
            <TouchableOpacity
              key={i}
              style={[
                styles.actionBtn,
                isMobile && styles.actionBtnMobile,
                { backgroundColor: action.color + '12', borderColor: action.color + '25' },
              ]}
              onPress={() => onNavigate(action.key)}
              activeOpacity={0.7}
            >
              <action.icon size={isMobile ? 18 : 22} color={action.color} />
              <Text style={[styles.actionLabel, { color: action.color }, isMobile && styles.actionLabelMobile]}>{action.label}</Text>
              <ChevronRight size={14} color={action.color} />
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Devices by Room */}
      {Object.keys(rooms).length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Devices by Room</Text>
          <View style={[styles.roomGrid, isMobile && styles.roomGridMobile]}>
            {Object.entries(rooms).slice(0, 6).map(([room, devs]) => (
              <TouchableOpacity
                key={room}
                style={[styles.roomCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}
                onPress={() => onNavigate('control-device')}
                activeOpacity={0.7}
              >
                <Home size={isMobile ? 16 : 18} color={theme.accent} />
                <Text style={[styles.roomName, { color: theme.text }, isMobile && styles.roomNameMobile]}>{room}</Text>
                <Text style={[styles.roomCount, { color: theme.textMuted }]}>{devs.length} device{devs.length > 1 ? 's' : ''}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Recent Activity */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Recent Activity</Text>
          <TouchableOpacity onPress={() => onNavigate('notifications')} activeOpacity={0.7}>
            <Text style={[styles.seeAll, { color: theme.accent }]}>View All</Text>
          </TouchableOpacity>
        </View>
        <Card padding={isMobile ? 14 : 16}>
          {recentActivity.map((item, i) => (
            <View key={i} style={[styles.activityItem, i < recentActivity.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.border }]}>
              <View style={[styles.activityIcon, { backgroundColor: item.color + '15' }]}>
                <item.icon size={16} color={item.color} />
              </View>
              <View style={styles.activityContent}>
                <Text style={[styles.activityText, { color: theme.textSecondary }, isMobile && styles.activityTextMobile]}>{item.text}</Text>
                {item.time ? <Text style={[styles.activityTime, { color: theme.textMuted }]}>{item.time}</Text> : null}
              </View>
            </View>
          ))}
        </Card>
      </View>
    </View>
  )
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Morning'
  if (h < 17) return 'Afternoon'
  return 'Evening'
}

const styles = StyleSheet.create({
  container: { gap: 24 },
  containerMobile: { gap: 16 },
  welcome: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  welcomeMobile: { flexDirection: 'column', alignItems: 'flex-start', gap: 10 },
  welcomeTitle: { fontSize: 26, fontWeight: '700', letterSpacing: -0.5 },
  welcomeTitleMobile: { fontSize: 22 },
  welcomeSub: { fontSize: 14, marginTop: 4 },
  welcomeSubMobile: { fontSize: 13 },
  welcomeChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1 },
  welcomeChipText: { fontSize: 13, fontWeight: '500' },
  statsGrid: { flexDirection: 'row', gap: 14, flexWrap: 'wrap' },
  statsGridMobile: { gap: 10 },
  statCard: { flex: 1, minWidth: 160, gap: 8 },
  statCardMobile: { minWidth: '46%' },
  statIcon: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  statValue: { fontSize: 28, fontWeight: '700', letterSpacing: -1 },
  statValueMobile: { fontSize: 22 },
  statLabel: { fontSize: 13, fontWeight: '500' },
  statLabelMobile: { fontSize: 12 },
  statSub: { fontSize: 11 },
  section: { gap: 12 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 16, fontWeight: '600' },
  seeAll: { fontSize: 13, fontWeight: '500' },
  actionsRow: { flexDirection: 'row', gap: 12, flexWrap: 'wrap' },
  actionsRowMobile: { gap: 8 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 14, paddingHorizontal: 18, borderRadius: 14, borderWidth: 1, flex: 1, minWidth: 140 },
  actionBtnMobile: { paddingVertical: 12, paddingHorizontal: 14, minWidth: '100%' },
  actionLabel: { fontSize: 14, fontWeight: '600', flex: 1 },
  actionLabelMobile: { fontSize: 13 },
  roomGrid: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  roomGridMobile: { gap: 8 },
  roomCard: { borderRadius: 12, borderWidth: 1, gap: 6, minWidth: 140, flex: 1 },
  roomName: { fontSize: 14, fontWeight: '600' },
  roomNameMobile: { fontSize: 13 },
  roomCount: { fontSize: 12 },
  activityItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  activityIcon: { width: 34, height: 34, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  activityContent: { flex: 1 },
  activityText: { fontSize: 13, lineHeight: 18 },
  activityTextMobile: { fontSize: 12 },
  activityTime: { fontSize: 11, marginTop: 2 },
})
