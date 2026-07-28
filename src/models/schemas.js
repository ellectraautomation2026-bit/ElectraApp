// ═══════════════════════════════════════════
// Electra Home Automation – Data Models
// ═══════════════════════════════════════════

/**
 * ─── User ───
 * {
 *   uid: string,
 *   email: string,
 *   displayName: string,
 *   phone: string,
 *   photoURL: string,
 *   homes: { [homeId]: { name: string, role: 'owner'|'admin'|'member' } },
 *   createdAt: number (timestamp)
 * }
 */

export const USER_SCHEMA = {
  uid: '',
  email: '',
  displayName: '',
  phone: '',
  photoURL: '',
  homes: {},
  createdAt: Date.now(),
}

/**
 * ─── Home ───
 * {
 *   id: string,
 *   name: string,
 *   address: string,
 *   rooms: { [roomId]: { name: string, icon: string, type: string } },
 *   createdAt: number
 * }
 */
export const HOME_SCHEMA = {
  id: '',
  name: '',
  address: '',
  rooms: {},
  createdAt: Date.now(),
}

/**
 * ─── Device ───
 * {
 *   id: string,
 *   name: string,
 *   type: 'light'|'fan'|'ac'|'switch'|'sensor'|'lock'|'thermostat'|'curtain',
 *   model: string,
 *   firmware: string,
 *   homeId: string,
 *   roomId: string,
 *   status: 'online'|'offline'|'pairing',
 *   state: object (depends on type),
 *   mqttTopic: { command: string, status: string },
 *   owner: string (uid),
 *   qrData: string,
 *   createdAt: number
 * }
 */
export const DEVICE_TYPES = [
  { value: 'light', label: 'Light', icon: 'Lightbulb', controls: ['power', 'brightness', 'color'] },
  { value: 'fan', label: 'Fan', icon: 'Fan', controls: ['power', 'speed'] },
  { value: 'ac', label: 'AC', icon: 'Snowflake', controls: ['power', 'temp', 'mode', 'fanSpeed'] },
  { value: 'switch', label: 'Smart Switch', icon: 'ToggleLeft', controls: ['power'] },
  { value: 'sensor', label: 'Sensor', icon: 'Activity', controls: [] },
  { value: 'lock', label: 'Smart Lock', icon: 'Lock', controls: ['lock'] },
  { value: 'thermostat', label: 'Thermostat', icon: 'Thermometer', controls: ['power', 'temp'] },
  { value: 'curtain', label: 'Curtain', icon: 'Blinds', controls: ['position'] },
]

export const DEVICE_SCHEMA = {
  id: '',
  name: '',
  type: 'switch',
  model: '',
  firmware: '1.0.0',
  homeId: '',
  roomId: '',
  status: 'offline',
  state: { power: 'off' },
  mqttTopic: { command: '', status: '' },
  owner: '',
  qrData: '',
  createdAt: Date.now(),
}

/**
 * ─── Booking (Installation) ───
 * {
 *   id: string,
 *   userId: string,
 *   product: string,
 *   productType: string,
 *   date: string (YYYY-MM-DD),
 *   timeSlot: string,
 *   technicianId: string|null,
 *   technicianName: string,
 *   address: string,
 *   notes: string,
 *   status: 'pending'|'confirmed'|'in_progress'|'completed'|'cancelled',
 *   amount: number,
 *   paymentStatus: 'pending'|'paid'|'refunded',
 *   createdAt: number
 * }
 */
export const BOOKING_STATUSES = [
  { value: 'pending', label: 'Pending', color: '#f59e0b' },
  { value: 'confirmed', label: 'Confirmed', color: '#3b82f6' },
  { value: 'in_progress', label: 'In Progress', color: '#8b5cf6' },
  { value: 'completed', label: 'Completed', color: '#22c55e' },
  { value: 'cancelled', label: 'Cancelled', color: '#ef4444' },
]

export const BOOKING_SCHEMA = {
  id: '',
  userId: '',
  product: '',
  productType: '',
  date: '',
  timeSlot: '',
  technicianId: null,
  technicianName: '',
  address: '',
  notes: '',
  status: 'pending',
  amount: 0,
  paymentStatus: 'pending',
  createdAt: Date.now(),
}

/**
 * ─── Service Ticket ───
 * {
 *   id: string,
 *   userId: string,
 *   deviceId: string,
 *   deviceName: string,
 *   problem: string,
 *   category: string,
 *   description: string,
 *   imageUrl: string,
 *   technicianId: string|null,
 *   technicianName: string,
 *   status: 'open'|'assigned'|'in_progress'|'resolved'|'closed',
 *   priority: 'low'|'medium'|'high'|'critical',
 *   updates: [{ message, timestamp, by }],
 *   createdAt: number,
 *   updatedAt: number
 * }
 */
export const TICKET_STATUSES = [
  { value: 'open', label: 'Open', color: '#f59e0b' },
  { value: 'assigned', label: 'Assigned', color: '#3b82f6' },
  { value: 'in_progress', label: 'In Progress', color: '#8b5cf6' },
  { value: 'resolved', label: 'Resolved', color: '#22c55e' },
  { value: 'closed', label: 'Closed', color: '#6b7280' },
]

export const TICKET_PRIORITIES = [
  { value: 'low', label: 'Low', color: '#22c55e' },
  { value: 'medium', label: 'Medium', color: '#f59e0b' },
  { value: 'high', label: 'High', color: '#ef4444' },
  { value: 'critical', label: 'Critical', color: '#dc2626' },
]

export const SERVICE_CATEGORIES = [
  'Device Not Responding',
  'Connectivity Issue',
  'Physical Damage',
  'Firmware Update',
  'Installation Issue',
  'Power Problem',
  'Noise / Abnormal Sound',
  'Other',
]

export const TICKET_SCHEMA = {
  id: '',
  userId: '',
  deviceId: '',
  deviceName: '',
  problem: '',
  category: '',
  description: '',
  imageUrl: '',
  technicianId: null,
  technicianName: '',
  status: 'open',
  priority: 'medium',
  updates: [],
  createdAt: Date.now(),
  updatedAt: Date.now(),
}

/**
 * ─── Notification ───
 * {
 *   id: string,
 *   userId: string,
 *   type: 'installation'|'service'|'device'|'ev'|'power'|'system',
 *   title: string,
 *   body: string,
 *   data: object,
 *   read: boolean,
 *   createdAt: number
 * }
 */
export const NOTIFICATION_TYPES = [
  { value: 'installation', label: 'Installation', icon: 'Tool', color: '#3b82f6' },
  { value: 'service', label: 'Service', icon: 'Wrench', color: '#8b5cf6' },
  { value: 'device', label: 'Device Alert', icon: 'Cpu', color: '#f59e0b' },
  { value: 'ev', label: 'EV / Power', icon: 'Battery', color: '#22c55e' },
  { value: 'system', label: 'System', icon: 'Bell', color: '#6b7280' },
]

export const NOTIFICATION_SCHEMA = {
  id: '',
  userId: '',
  type: 'system',
  title: '',
  body: '',
  data: {},
  read: false,
  createdAt: Date.now(),
}

/**
 * ─── Technician ───
 * {
 *   id: string,
 *   name: string,
 *   email: string,
 *   phone: string,
 *   specialization: string[],
 *   status: 'available'|'busy'|'offline',
 *   location: { lat: number, lng: number },
 *   rating: number,
 *   createdAt: number
 * }
 */
export const TECHNICIAN_SCHEMA = {
  id: '',
  name: '',
  email: '',
  phone: '',
  specialization: [],
  status: 'available',
  location: { lat: 0, lng: 0 },
  rating: 0,
  createdAt: Date.now(),
}

/**
 * ─── MQTT Topic Structure ───
 * electra/{deviceId}/command    – publish commands
 * electra/{deviceId}/status     – subscribe to status
 * electra/{deviceId}/ota        – OTA update topic
 * electra/broadcast             – system-wide broadcast
 */
export const MQTT_TOPICS = {
  command: (deviceId) => `electra/${deviceId}/command`,
  status: (deviceId) => `electra/${deviceId}/status`,
  ota: (deviceId) => `electra/${deviceId}/ota`,
  broadcast: 'electra/broadcast',
}

/**
 * ─── Time Slots for Booking ───
 */
export const TIME_SLOTS = [
  '09:00 – 10:00',
  '10:00 – 11:00',
  '11:00 – 12:00',
  '12:00 – 13:00',
  '14:00 – 15:00',
  '15:00 – 16:00',
  '16:00 – 17:00',
]

/**
 * ─── Products for Installation ───
 */
export const PRODUCTS = [
  { id: 'smart-switch-1', name: 'Smart Switch 1CH', type: 'switch', price: 1299 },
  { id: 'smart-switch-4', name: 'Smart Switch 4CH', type: 'switch', price: 2499 },
  { id: 'smart-light-rgb', name: 'Smart RGB Bulb', type: 'light', price: 799 },
  { id: 'smart-light-warm', name: 'Smart Warm Light', type: 'light', price: 599 },
  { id: 'smart-fan', name: 'Smart Fan Controller', type: 'fan', price: 1499 },
  { id: 'smart-lock', name: 'Smart Door Lock', type: 'lock', price: 4999 },
  { id: 'smart-ac', name: 'Smart AC Controller', type: 'ac', price: 1999 },
  { id: 'smart-sensor', name: 'Motion Sensor', type: 'sensor', price: 999 },
  { id: 'smart-thermostat', name: 'Smart Thermostat', type: 'thermostat', price: 3999 },
  { id: 'smart-curtain', name: 'Smart Curtain Motor', type: 'curtain', price: 2999 },
  { id: 'starter-kit', name: 'Home Starter Kit (4 devices)', type: 'bundle', price: 6999 },
  { id: 'security-kit', name: 'Security Bundle', type: 'bundle', price: 8999 },
]

/**
 * ─── FAQ Data for Help & Support ───
 */
export const FAQ_DATA = [
  {
    q: 'How do I add a new device?',
    a: 'Go to Devices → Add Device. Scan the QR code on your device or enter the device ID manually. Follow the on-screen instructions to complete WiFi configuration.',
  },
  {
    q: 'My device is offline. What should I do?',
    a: 'Check if the device is powered on and within WiFi range. Try restarting the device by power cycling it. If the issue persists, check your WiFi network or contact support.',
  },
  {
    q: 'How do I share device access with family members?',
    a: 'Go to Home Settings → Manage Members. Enter their email address and select the access level. They will receive an invitation to join your home.',
  },
  {
    q: 'How to schedule an installation?',
    a: 'Navigate to Bookings → Installation. Select your products, choose a convenient date and time slot, and confirm the booking. A technician will be assigned.',
  },
  {
    q: 'How do I reset a device?',
    a: 'Press and hold the reset button on the device for 5 seconds until the LED blinks rapidly. Then go to Add Device in the app to reconfigure it.',
  },
  {
    q: 'What is the warranty period?',
    a: 'All Electra devices come with a 1-year manufacturer warranty. Extended warranty and AMC plans are available for purchase.',
  },
  {
    q: 'How to raise a service request?',
    a: 'Go to Service → New Request. Select the device, describe the issue, upload an image if needed, and submit. Our team will assign a technician.',
  },
  {
    q: 'Can I control devices when I\'m away from home?',
    a: 'Yes! All Electra devices can be controlled remotely through the app as long as you have an internet connection. Your home hub ensures secure remote access.',
  },
]
