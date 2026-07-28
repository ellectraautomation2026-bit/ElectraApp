import { useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, useWindowDimensions } from 'react-native'
import { Bell, CheckCheck, Filter, Wrench, Cpu, Battery, Settings, Clock, Zap } from 'lucide-react'
import Card from '../components/common/Card'
import { useElectra } from '../context/ElectraContext'
import { useTheme } from '../context/ThemeContext'
import { NOTIFICATION_TYPES } from '../models/schemas'

export default function NotificationCenter() {
  const { notifications, markNotifRead, markAllNotifsRead } = useElectra()
  const { theme } = useTheme()
  const { width } = useWindowDimensions()
  const isMobile = width < 768
  const [filter, setFilter] = useState('all')
  const [showFilters, setShowFilters] = useState(false)

  const filtered = filter === 'all'
    ? notifications
    : notifications.filter((n) => n.type === filter)

  const unreadCount = notifications.filter((n) => !n.read).length

  const getNotifIcon = (type) => {
    const config = NOTIFICATION_TYPES.find((t) => t.value === type)
    return config || NOTIFICATION_TYPES[4]
  }

  const getTimeAgo = (timestamp) => {
    const diff = Date.now() - timestamp
    const mins = Math.floor(diff / 60000)
    if (mins < 1) return 'Just now'
    if (mins < 60) return `${mins}m ago`
    const hrs = Math.floor(mins / 60)
    if (hrs < 24) return `${hrs}h ago`
    const days = Math.floor(hrs / 24)
    return `${days}d ago`
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.bg }]} contentContainerStyle={styles.inner}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Notifications</Text>
          <Text style={styles.subtitle}>
            {unreadCount > 0
              ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}`
              : 'All caught up!'}
          </Text>
        </View>
        <View style={styles.headerActions}>
          {unreadCount > 0 && (
            <TouchableOpacity style={styles.markAllBtn} onPress={markAllNotifsRead} activeOpacity={0.7}>
              <CheckCheck size={18} color="#a78bfa" />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.filterToggle, showFilters && { backgroundColor: 'rgba(167,139,250,0.1)', borderColor: 'rgba(167,139,250,0.3)' }]}
            onPress={() => setShowFilters(!showFilters)}
            activeOpacity={0.7}
          >
            <Filter size={18} color={showFilters ? '#a78bfa' : '#6b7280'} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Filters */}
      {showFilters && (
        <View style={styles.filterBar}>
          <TouchableOpacity style={[styles.filterChip, filter === 'all' && styles.filterChipActive]} onPress={() => setFilter('all')} activeOpacity={0.7}>
            <Text style={[styles.filterChipText, filter === 'all' && styles.filterChipTextActive]}>All</Text>
          </TouchableOpacity>
          {NOTIFICATION_TYPES.map((t) => (
            <TouchableOpacity key={t.value} style={[styles.filterChip, filter === t.value && styles.filterChipActive]} onPress={() => setFilter(t.value)} activeOpacity={0.7}>
              <t.icon size={12} color={filter === t.value ? t.color : '#6b7280'} />
              <Text style={[styles.filterChipText, filter === t.value && styles.filterChipTextActive]}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Notifications List */}
      {filtered.length === 0 ? (
        <Card padding={32} style={{ alignItems: 'center', gap: 12 }}>
          <Bell size={40} color="#4b5563" />
          <Text style={{ color: '#6b7280', fontSize: 15, fontWeight: '500' }}>No notifications</Text>
          <Text style={{ color: '#4b5563', fontSize: 13, textAlign: 'center' }}>You're all caught up! Notifications about devices, bookings, and services will appear here.</Text>
        </Card>
      ) : (
        <View style={styles.notifList}>
          {filtered.map((notif) => {
            const typeConfig = getNotifIcon(notif.type)
            return (
              <TouchableOpacity
                key={notif.id}
                style={[styles.notifCard, !notif.read && styles.notifUnread]}
                onPress={() => { if (!notif.read) markNotifRead(notif.id) }}
                activeOpacity={0.7}
              >
                <View style={[styles.notifIcon, { backgroundColor: typeConfig.color + '15' }]}>
                  <typeConfig.icon size={18} color={typeConfig.color} />
                </View>
                <View style={styles.notifContent}>
                  <View style={styles.notifHeader}>
                    <Text style={[styles.notifTitle, !notif.read && styles.notifTitleUnread]}>{notif.title}</Text>
                    {!notif.read && <View style={styles.unreadDot} />}
                  </View>
                  <Text style={styles.notifBody} numberOfLines={2}>{notif.body}</Text>
                  <View style={styles.notifFooter}>
                    <View style={[styles.notifTypeBadge, { backgroundColor: typeConfig.color + '10' }]}>
                      <Text style={[styles.notifTypeText, { color: typeConfig.color }]}>{typeConfig.label}</Text>
                    </View>
                    <Text style={styles.notifTime}>{getTimeAgo(notif.createdAt)}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            )
          })}
        </View>
      )}

      {/* Type Legend */}
      <View style={styles.legend}>
        {NOTIFICATION_TYPES.map((t) => (
          <View key={t.value} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: t.color }]} />
            <Text style={styles.legendText}>{t.label}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: { gap: 16, maxWidth: 700 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  title: { fontSize: 22, fontWeight: '700', color: '#fafafa' },
  subtitle: { fontSize: 13, color: '#6b7280', marginTop: 4 },
  headerActions: { flexDirection: 'row', gap: 8 },
  markAllBtn: { width: 40, height: 40, borderRadius: 10, backgroundColor: '#14141a', borderWidth: 1, borderColor: '#27272a', alignItems: 'center', justifyContent: 'center' },
  filterToggle: { width: 40, height: 40, borderRadius: 10, backgroundColor: '#14141a', borderWidth: 1, borderColor: '#27272a', alignItems: 'center', justifyContent: 'center' },
  filterBar: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  filterChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8, paddingHorizontal: 14, borderRadius: 10, backgroundColor: '#14141a', borderWidth: 1, borderColor: '#27272a' },
  filterChipActive: { backgroundColor: 'rgba(167,139,250,0.1)', borderColor: 'rgba(167,139,250,0.3)' },
  filterChipText: { fontSize: 12, fontWeight: '500', color: '#6b7280' },
  filterChipTextActive: { color: '#a78bfa' },
  notifList: { gap: 8 },
  notifCard: { flexDirection: 'row', gap: 14, backgroundColor: '#14141a', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#27272a' },
  notifUnread: { borderColor: 'rgba(167,139,250,0.2)', backgroundColor: '#16161d' },
  notifIcon: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  notifContent: { flex: 1, gap: 4 },
  notifHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  notifTitle: { fontSize: 14, fontWeight: '500', color: '#a1a1aa', flex: 1 },
  notifTitleUnread: { color: '#fafafa', fontWeight: '600' },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#a78bfa' },
  notifBody: { fontSize: 13, color: '#6b7280', lineHeight: 18 },
  notifFooter: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 },
  notifTypeBadge: { paddingVertical: 3, paddingHorizontal: 8, borderRadius: 6 },
  notifTypeText: { fontSize: 10, fontWeight: '600' },
  notifTime: { fontSize: 11, color: '#4b5563' },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, paddingTop: 8 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 11, color: '#4b5563' },
})
