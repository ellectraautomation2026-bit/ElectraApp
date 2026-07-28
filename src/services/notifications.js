// ═══════════════════════════════════════════
// Notification Service – FCM & Local
// ═══════════════════════════════════════════
// Integrates Firebase Cloud Messaging for push
// ═══════════════════════════════════════════

import { ref, push, set, update, query, orderByChild, equalTo, onValue, off } from 'firebase/database'
import { db, requestFCMToken, onFCMessage } from './firebase'

class NotificationService {
  constructor() {
    this.fcmToken = null
    this.listeners = new Map()
    this.unsubscribers = new Map()
  }

  /**
   * Initialize notifications – request permission & get FCM token
   */
  async init(userId) {
    try {
      const token = await requestFCMToken()
      if (token) {
        this.fcmToken = token
        // Save token to user record
        const tokenRef = ref(db, `fcmTokens/${userId}`)
        await set(tokenRef, {
          token,
          platform: 'web',
          updatedAt: Date.now(),
        })
      }

      // Listen for foreground messages
      const unsub = onFCMessage((payload) => {
        const { title, body, ...rest } = payload.notification || {}
        const data = payload.data || {}
        this._notifyListeners({ title, body, data, type: data.type || 'system' })
      })

      return token
    } catch (err) {
      console.warn('Notification init failed:', err)
      return null
    }
  }

  /**
   * Subscribe to real-time notifications from Firebase RTDB
   */
  subscribeToNotifications(userId, callback) {
    if (this.unsubscribers.has(userId)) return

    const notifRef = query(
      ref(db, `notifications/${userId}`),
      orderByChild('createdAt')
    )

    const unsub = onValue(notifRef, (snapshot) => {
      const data = snapshot.val()
      if (!data) return callback([])
      const list = Object.entries(data)
        .map(([id, val]) => ({ id, ...val }))
        .sort((a, b) => b.createdAt - a.createdAt)
      callback(list)
    })

    this.unsubscribers.set(userId, unsub)
    this.listeners.set(userId, callback)
    return () => {
      off(notifRef)
      this.unsubscribers.delete(userId)
      this.listeners.delete(userId)
    }
  }

  /**
   * Send a notification (via Firebase Function or direct write)
   */
  async send(userId, notification) {
    const notifRef = ref(db, `notifications/${userId}`)
    const newRef = push(notifRef)
    await set(newRef, {
      ...notification,
      read: false,
      createdAt: Date.now(),
    })
    return newRef.key
  }

  /**
   * Mark a notification as read
   */
  async markAsRead(userId, notifId) {
    await update(ref(db, `notifications/${userId}/${notifId}`), {
      read: true,
    })
  }

  /**
   * Mark all notifications as read for a user
   */
  async markAllAsRead(userId) {
    const notifRef = ref(db, `notifications/${userId}`)
    const snapshot = await (await import('firebase/database')).get(notifRef)
    const data = snapshot.val()
    if (!data) return

    const updates = {}
    Object.keys(data).forEach((key) => {
      updates[`notifications/${userId}/${key}/read`] = true
    })
    await update(ref(db), updates)
  }

  /**
   * Get unread count for badge
   */
  async getUnreadCount(userId) {
    const notifRef = query(
      ref(db, `notifications/${userId}`),
      orderByChild('read'),
      equalTo(false)
    )
    const snapshot = await (await import('firebase/database')).get(notifRef)
    return snapshot.val() ? Object.keys(snapshot.val()).length : 0
  }

  // Internal
  _notifyListeners(notification) {
    this.listeners.forEach((callback) => callback([notification]))
  }
}

export const notificationService = new NotificationService()
export default notificationService
