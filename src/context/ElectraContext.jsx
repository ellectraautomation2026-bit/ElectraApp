import { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react'
import { ref, push, set, update, remove, onValue, off, get, query, orderByChild, equalTo } from 'firebase/database'
import { db } from '../services/firebase'
import { useAuth } from './AuthContext'
import { DEVICE_TYPES, DEVICE_SCHEMA, MQTT_TOPICS } from '../models/schemas'

const ElectraContext = createContext(null)

export function ElectraProvider({ children }) {
  const { user } = useAuth()
  const [homes, setHomes] = useState([])
  const [selectedHome, setSelectedHome] = useState(null)
  const [selectedRoom, setSelectedRoom] = useState(null)
  const [devices, setDevices] = useState([])
  const [bookings, setBookings] = useState([])
  const [tickets, setTickets] = useState([])
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)

  const userId = user?.uid

  // ─── Homes ───
  useEffect(() => {
    if (!userId) {
      setHomes([])
      setSelectedHome(null)
      return
    }
    const homesRef = query(ref(db, 'homes'), orderByChild('owner'), equalTo(userId))
    const unsub = onValue(homesRef, (snap) => {
      const data = snap.val()
      if (data) {
        const list = Object.entries(data).map(([id, val]) => ({ id, ...val }))
        setHomes(list)
        setSelectedHome((prev) => prev || list[0] || null)
      } else {
        setHomes([])
      }
    })
    return () => off(homesRef)
  }, [userId])

  // ─── Devices ───
  useEffect(() => {
    if (!userId) { setDevices([]); return }
    const devRef = query(ref(db, 'devices'), orderByChild('owner'), equalTo(userId))
    const unsub = onValue(devRef, (snap) => {
      const data = snap.val()
      if (data) {
        const list = Object.entries(data).map(([id, val]) => ({ id, ...val }))
        setDevices(list)
      } else setDevices([])
    })
    return () => off(devRef)
  }, [userId])

  // ─── Bookings ───
  useEffect(() => {
    if (!userId) { setBookings([]); return }
    const bookRef = query(ref(db, 'bookings'), orderByChild('userId'), equalTo(userId))
    const unsub = onValue(bookRef, (snap) => {
      const data = snap.val()
      if (data) {
        const list = Object.entries(data).map(([id, val]) => ({ id, ...val }))
        setBookings(list)
      } else setBookings([])
    })
    return () => off(bookRef)
  }, [userId])

  // ─── Service Tickets ───
  useEffect(() => {
    if (!userId) { setTickets([]); return }
    const tickRef = query(ref(db, 'serviceTickets'), orderByChild('userId'), equalTo(userId))
    const unsub = onValue(tickRef, (snap) => {
      const data = snap.val()
      if (data) {
        const list = Object.entries(data).map(([id, val]) => ({ id, ...val }))
        setTickets(list)
      } else setTickets([])
    })
    return () => off(tickRef)
  }, [userId])

  // ─── Notifications ───
  useEffect(() => {
    if (!userId) { setNotifications([]); return }
    const notifRef = ref(db, `notifications/${userId}`)
    const unsub = onValue(notifRef, (snap) => {
      const data = snap.val()
      if (data) {
        const list = Object.entries(data).map(([id, val]) => ({ id, ...val }))
        list.sort((a, b) => b.createdAt - a.createdAt)
        setNotifications(list)
      } else setNotifications([])
    })
    return () => off(notifRef)
  }, [userId])

  // ─── Loading state ───
  useEffect(() => {
    setLoading(false)
  }, [])

  // ─── Add Home ───
  const addHome = useCallback(async (homeData) => {
    if (!userId) return null
    const homesRef = ref(db, 'homes')
    const newRef = push(homesRef)
    const data = {
      ...homeData,
      owner: userId,
      rooms: homeData.rooms || {},
      createdAt: Date.now(),
    }
    await set(newRef, data)
    // Update user's homes list
    await update(ref(db, `users/${userId}/homes`), { [newRef.key]: { name: homeData.name, role: 'owner' } })
    return newRef.key
  }, [userId])

  // ─── Add Room ───
  const addRoom = useCallback(async (homeId, roomData) => {
    const roomRef = ref(db, `homes/${homeId}/rooms`)
    const newRef = push(roomRef)
    await set(newRef, { name: roomData.name, icon: roomData.icon || 'Home', type: roomData.type || 'room' })
    return newRef.key
  }, [])

  // ─── Add Device ───
  const addDevice = useCallback(async (deviceData) => {
    if (!userId) return null
    const deviceRef = ref(db, 'devices')
    const newRef = push(deviceRef)
    const deviceId = newRef.key
    const deviceInfo = {
      ...DEVICE_SCHEMA,
      ...deviceData,
      id: deviceId,
      owner: userId,
      mqttTopic: {
        command: MQTT_TOPICS.command(deviceId),
        status: MQTT_TOPICS.status(deviceId),
      },
      createdAt: Date.now(),
    }
    await set(newRef, deviceInfo)
    return { id: deviceId, ...deviceInfo }
  }, [userId])

  // ─── Update Device State ───
  const updateDeviceState = useCallback(async (deviceId, newState) => {
    await update(ref(db, `devices/${deviceId}/state`), newState)
  }, [])

  // ─── Remove Device ───
  const removeDevice = useCallback(async (deviceId) => {
    await remove(ref(db, `devices/${deviceId}`))
  }, [])

  // ─── Transfer Device ───
  const transferDevice = useCallback(async (deviceId, newOwnerEmail) => {
    // Look up new owner by email
    const usersRef = ref(db, 'users')
    const snap = await get(usersRef)
    const users = snap.val()
    const newOwner = users ? Object.entries(users).find(([, u]) => u.email === newOwnerEmail) : null
    if (!newOwner) throw new Error('User not found')

    await update(ref(db, `devices/${deviceId}`), {
      owner: newOwner[0],
      transferredAt: Date.now(),
    })

    // Record transfer
    const transferRef = push(ref(db, 'deviceTransfers'))
    await set(transferRef, {
      deviceId,
      fromOwner: userId,
      toOwner: newOwner[0],
      toEmail: newOwnerEmail,
      status: 'completed',
      createdAt: Date.now(),
    })

    return newOwner[0]
  }, [userId])

  // ─── Create Booking ───
  const createBooking = useCallback(async (bookingData) => {
    if (!userId) return null
    const bookRef = ref(db, 'bookings')
    const newRef = push(bookRef)
    const data = { ...bookingData, userId, status: 'pending', createdAt: Date.now() }
    await set(newRef, data)
    return newRef.key
  }, [userId])

  // ─── Cancel Booking ───
  const cancelBooking = useCallback(async (bookingId) => {
    await update(ref(db, `bookings/${bookingId}`), { status: 'cancelled' })
  }, [])

  // ─── Create Service Ticket ───
  const createTicket = useCallback(async (ticketData) => {
    if (!userId) return null
    const tickRef = ref(db, 'serviceTickets')
    const newRef = push(tickRef)
    const data = {
      ...ticketData,
      userId,
      status: 'open',
      updates: [{ message: 'Ticket created', timestamp: Date.now(), by: userId }],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }
    await set(newRef, data)
    return newRef.key
  }, [userId])

  // ─── Add Ticket Update ───
  const addTicketUpdate = useCallback(async (ticketId, message, by) => {
    const tickRef = ref(db, `serviceTickets/${ticketId}/updates`)
    const newRef = push(tickRef)
    await set(newRef, { message, timestamp: Date.now(), by })
    await update(ref(db, `serviceTickets/${ticketId}`), { updatedAt: Date.now() })
  }, [])

  // ─── Notification Actions ───
  const markNotifRead = useCallback(async (notifId) => {
    if (!userId) return
    await update(ref(db, `notifications/${userId}/${notifId}`), { read: true })
  }, [userId])

  const markAllNotifsRead = useCallback(async () => {
    if (!userId) return
    const updates = {}
    notifications.forEach((n) => {
      if (!n.read) updates[`notifications/${userId}/${n.id}/read`] = true
    })
    if (Object.keys(updates).length) await update(ref(db), updates)
  }, [userId, notifications])

  const value = useMemo(() => ({
    homes,
    selectedHome,
    setSelectedHome,
    selectedRoom,
    setSelectedRoom,
    devices,
    bookings,
    tickets,
    notifications,
    loading,
    addHome,
    addRoom,
    addDevice,
    updateDeviceState,
    removeDevice,
    transferDevice,
    createBooking,
    cancelBooking,
    createTicket,
    addTicketUpdate,
    markNotifRead,
    markAllNotifsRead,
    deviceTypes: DEVICE_TYPES,
    // Derived data
    homeDevices: devices.filter((d) => d.homeId === selectedHome?.id),
    roomDevices: (roomId) => devices.filter((d) => d.homeId === selectedHome?.id && d.roomId === roomId),
    roomsList: selectedHome?.rooms ? Object.entries(selectedHome.rooms).map(([k, v]) => ({ id: k, ...v })) : [],
    onlineDevices: devices.filter((d) => d.status === 'online'),
    activeBookings: bookings.filter((b) => b.status !== 'cancelled' && b.status !== 'completed'),
    openTickets: tickets.filter((t) => t.status !== 'closed' && t.status !== 'resolved'),
    unreadNotifs: notifications.filter((n) => !n.read),
  }), [homes, selectedHome, selectedRoom, devices, bookings, tickets, notifications, loading,
      addHome, addRoom, addDevice, updateDeviceState, removeDevice, transferDevice,
      createBooking, cancelBooking, createTicket, addTicketUpdate, markNotifRead, markAllNotifsRead])

  return (
    <ElectraContext.Provider value={value}>
      {children}
    </ElectraContext.Provider>
  )
}

export function useElectra() {
  const context = useContext(ElectraContext)
  if (!context) throw new Error('useElectra must be used within ElectraProvider')
  return context
}

export default ElectraContext
