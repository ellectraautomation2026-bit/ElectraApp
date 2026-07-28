// ═══════════════════════════════════════════
// MQTT Service – Device Communication
// ═══════════════════════════════════════════
// Placeholder: Replace with actual MQTT client integration
// Options: HiveMQ Cloud, Mosquitto, AWS IoT Core, EMQX
// ═══════════════════════════════════════════

const MQTT_CONFIG = {
  host: import.meta.env.VITE_MQTT_HOST || 'broker.hivemq.com',
  port: parseInt(import.meta.env.VITE_MQTT_PORT || '8884'),
  protocol: 'wss', // wss for web, mqtts for native
  username: import.meta.env.VITE_MQTT_USERNAME || '',
  password: import.meta.env.VITE_MQTT_PASSWORD || '',
  clientId: `electra_web_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
}

class MQTTService {
  constructor() {
    this.client = null
    this.subscriptions = new Map()
    this.isConnected = false
    this.reconnectTimer = null
  }

  /**
   * Connect to MQTT broker
   * Requires mqtt.js package: npm install mqtt
   */
  async connect() {
    try {
      // Dynamic import – broker details injected when service is ready
      // const mqtt = await import('mqtt')
      // this.client = mqtt.connect(MQTT_CONFIG.host, {
      //   port: MQTT_CONFIG.port,
      //   protocol: MQTT_CONFIG.protocol,
      //   username: MQTT_CONFIG.username,
      //   password: MQTT_CONFIG.password,
      //   clientId: MQTT_CONFIG.clientId,
      //   clean: true,
      // })
      // this.client.on('connect', () => {
      //   this.isConnected = true
      //   console.log('✅ MQTT connected')
      //   this._resubscribeAll()
      // })
      // this.client.on('message', (topic, payload) => {
      //   this._handleMessage(topic, payload.toString())
      // })
      // this.client.on('error', (err) => console.error('MQTT error:', err))
      // this.client.on('close', () => {
      //   this.isConnected = false
      //   this._scheduleReconnect()
      // })

      console.log('📡 MQTT Service initialized (placeholder)')
      console.log(`   Broker: ${MQTT_CONFIG.host}:${MQTT_CONFIG.port}`)
      return true
    } catch (err) {
      console.warn('MQTT connection failed:', err)
      return false
    }
  }

  /**
   * Publish a command to a device
   * @param {string} deviceId
   * @param {object} payload - command payload
   */
  publish(deviceId, payload) {
    const topic = `electra/${deviceId}/command`
    const message = JSON.stringify({
      ...payload,
      timestamp: Date.now(),
      clientId: MQTT_CONFIG.clientId,
    })

    console.log(`📤 MQTT Publish [${topic}]:`, message)
    // if (this.client && this.isConnected) {
    //   this.client.publish(topic, message, { qos: 1 })
    // }
    return true
  }

  /**
   * Subscribe to device status updates
   * @param {string} deviceId
   * @param {function} callback - receives status payload
   */
  subscribe(deviceId, callback) {
    const topic = `electra/${deviceId}/status`
    this.subscriptions.set(topic, callback)
    console.log(`📥 MQTT Subscribe [${topic}]`)
    // if (this.client && this.isConnected) {
    //   this.client.subscribe(topic, { qos: 1 })
    // }
    return () => this.unsubscribe(deviceId)
  }

  unsubscribe(deviceId) {
    const topic = `electra/${deviceId}/status`
    this.subscriptions.delete(topic)
    // if (this.client && this.isConnected) {
    //   this.client.unsubscribe(topic)
    // }
  }

  disconnect() {
    // if (this.client) {
    //   this.client.end(true)
    // }
    this.isConnected = false
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
    console.log('📡 MQTT disconnected')
  }

  // Private helpers
  _handleMessage(topic, message) {
    try {
      const payload = JSON.parse(message)
      const callback = this.subscriptions.get(topic)
      if (callback) callback(payload)
    } catch (err) {
      console.warn('MQTT message parse error:', err)
    }
  }

  _resubscribeAll() {
    this.subscriptions.forEach((_, topic) => {
      // this.client.subscribe(topic, { qos: 1 })
    })
  }

  _scheduleReconnect() {
    if (this.reconnectTimer) return
    this.reconnectTimer = setTimeout(async () => {
      this.reconnectTimer = null
      await this.connect()
    }, 5000)
  }
}

// Singleton
export const mqttService = new MQTTService()

/**
 * Subscribe to device status via MQTT and update callback
 * @param {string} deviceId
 * @param {function} onStatus - (status) => void
 * @returns {function} unsubscribe
 */
export function subscribeToDevice(deviceId, onStatus) {
  return mqttService.subscribe(deviceId, onStatus)
}

/**
 * Send command to device
 * @param {string} deviceId
 * @param {object} command - e.g. { power: 'on' }, { brightness: 80 }
 */
export async function sendDeviceCommand(deviceId, command) {
  // Also write command to Firebase RTDB for sync
  const { ref, set, serverTimestamp } = await import('firebase/database')
  const { db } = await import('./firebase')

  mqttService.publish(deviceId, command)
  await set(ref(db, `deviceCommands/${deviceId}`), {
    ...command,
    timestamp: Date.now(),
    deliveredAt: null,
  })
}

export default mqttService
