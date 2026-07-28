import { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator, useWindowDimensions } from 'react-native'
import { HeadphonesIcon, MessageSquare, ChevronDown, ChevronRight, Search, Send, Bot, User, BookOpen, ArrowUpRight, Phone, Mail, HelpCircle, FileText, Plus, Smartphone, CalendarCheck, Wrench } from 'lucide-react'
import Card from '../components/common/Card'
import { useTheme } from '../context/ThemeContext'
import { FAQ_DATA } from '../models/schemas'

export default function HelpSupport() {
  const { theme } = useTheme()
  const { width } = useWindowDimensions()
  const isMobile = width < 768
  const [activeTab, setActiveTab] = useState('assistant') // assistant | faq | knowledge
  const [messages, setMessages] = useState([
    { role: 'bot', text: 'Hello! I\'m Electra AI Assistant. How can I help you with your home automation today?' },
  ])
  const [inputText, setInputText] = useState('')
  const [loading, setLoading] = useState(false)
  const [expandedFaq, setExpandedFaq] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [showEscalate, setShowEscalate] = useState(false)

  const handleSend = () => {
    if (!inputText.trim()) return
    const userMsg = inputText.trim()
    setMessages((prev) => [...prev, { role: 'user', text: userMsg }])
    setInputText('')
    setLoading(true)

    // Simulate AI response
    setTimeout(() => {
      const response = getAIResponse(userMsg)
      setMessages((prev) => [...prev, { role: 'bot', text: response }])
      setLoading(false)
    }, 1000 + Math.random() * 1000)
  }

  const getAIResponse = (query) => {
    const q = query.toLowerCase()
    if (q.includes('device') && q.includes('add')) return 'To add a device, go to **Add Device** in the sidebar. Scan the QR code on your device or enter the device ID manually, then follow the WiFi configuration steps.'
    if (q.includes('offline') || q.includes('not work')) return 'If your device is offline, try these steps:\n1. Check if the device is powered on\n2. Verify WiFi connection\n3. Restart the device\n4. Check your home network\nIf the issue persists, please raise a service request.'
    if (q.includes('booking') || q.includes('install')) return 'To schedule an installation, go to **Installation Booking** in the sidebar. Select your product, choose a date and time slot, and confirm the booking.'
    if (q.includes('service') || q.includes('repair')) return 'For service requests, go to **Service Request**. Select the device, describe the issue, and submit. Our team will assign a technician.'
    if (q.includes('transfer')) return 'To transfer device ownership, go to **Transfer Device**. Select the device and enter the new owner\'s email address. Both parties will be notified.'
    if (q.includes('hello') || q.includes('hi')) return 'Hello! How can I assist you with your Electra home automation system today?'
    if (q.includes('warranty')) return 'All Electra devices come with a 1-year manufacturer warranty. Extended warranty and AMC plans are available. Would you like to know more about our plans?'
    return 'I can help you with device setup, troubleshooting, booking installations, service requests, and more. Could you please provide more details about your issue? If you need urgent help, you can escalate to our human support team.'
  }

  const handleEscalate = () => {
    setMessages((prev) => [...prev, { role: 'bot', text: 'Connecting you to a human support agent... Please wait while we transfer your conversation.' }])
    setShowEscalate(true)
  }

  const filteredFaq = FAQ_DATA.filter((faq) =>
    faq.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.a.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const quickTopics = [
    { icon: Plus, label: 'Add Device', action: 'How do I add a new device?' },
    { icon: Smartphone, label: 'Device Offline', action: 'My device is offline' },
    { icon: CalendarCheck, label: 'Book Installation', action: 'How to schedule installation?' },
    { icon: Wrench, label: 'Service Request', action: 'How to raise a service request?' },
  ]

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.bg }]} contentContainerStyle={styles.inner}>
      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity style={[styles.tab, activeTab === 'assistant' && styles.tabActive]} onPress={() => setActiveTab('assistant')} activeOpacity={0.7}>
          <Bot size={16} color={activeTab === 'assistant' ? '#a78bfa' : '#6b7280'} />
          <Text style={[styles.tabText, activeTab === 'assistant' && styles.tabTextActive]}>AI Assistant</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, activeTab === 'faq' && styles.tabActive]} onPress={() => setActiveTab('faq')} activeOpacity={0.7}>
          <HelpCircle size={16} color={activeTab === 'faq' ? '#a78bfa' : '#6b7280'} />
          <Text style={[styles.tabText, activeTab === 'faq' && styles.tabTextActive]}>FAQ</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, activeTab === 'knowledge' && styles.tabActive]} onPress={() => setActiveTab('knowledge')} activeOpacity={0.7}>
          <BookOpen size={16} color={activeTab === 'knowledge' ? '#a78bfa' : '#6b7280'} />
          <Text style={[styles.tabText, activeTab === 'knowledge' && styles.tabTextActive]}>Knowledge Base</Text>
        </TouchableOpacity>
      </View>

      {/* AI Assistant */}
      {activeTab === 'assistant' && (
        <Card padding={0} style={styles.chatCard}>
          <View style={styles.chatHeader}>
            <Bot size={20} color="#a78bfa" />
            <Text style={styles.chatTitle}>Electra AI Assistant</Text>
          </View>

          <ScrollView style={styles.chatMessages} contentContainerStyle={styles.chatMessagesInner}>
            {messages.map((msg, i) => (
              <View key={i} style={[styles.chatBubble, msg.role === 'user' ? styles.userBubble : styles.botBubble]}>
                {msg.role === 'bot' && <Bot size={16} color="#a78bfa" style={{ marginBottom: 4 }} />}
                {msg.role === 'user' && <User size={16} color="#7c3aed" style={{ marginBottom: 4 }} />}
                <Text style={[styles.chatText, msg.role === 'user' && styles.userText]}>{msg.text}</Text>
              </View>
            ))}
            {loading && (
              <View style={[styles.chatBubble, styles.botBubble]}>
                <ActivityIndicator color="#a78bfa" size="small" />
              </View>
            )}
          </ScrollView>

          {/* Quick Topics */}
          {messages.length <= 2 && (
            <View style={styles.quickTopics}>
              <Text style={styles.quickLabel}>Quick Help</Text>
              <View style={styles.quickGrid}>
                {quickTopics.map((topic, i) => (
                  <TouchableOpacity key={i} style={styles.quickChip} onPress={() => { setInputText(topic.action) }} activeOpacity={0.7}>
                    <topic.icon size={14} color="#a78bfa" />
                    <Text style={styles.quickChipText}>{topic.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          <View style={styles.chatInputRow}>
            <TextInput
              style={styles.chatInput}
              placeholder="Type your question..."
              placeholderTextColor="#4b5563"
              value={inputText}
              onChangeText={setInputText}
              onSubmitEditing={handleSend}
            />
            <TouchableOpacity style={[styles.sendBtn, !inputText.trim() && { opacity: 0.4 }]} onPress={handleSend} activeOpacity={0.7} disabled={!inputText.trim()}>
              <Send size={18} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* Escalate */}
          {!showEscalate && messages.length > 4 && (
            <TouchableOpacity style={styles.escalateBtn} onPress={handleEscalate} activeOpacity={0.7}>
              <Phone size={14} color="#f59e0b" />
              <Text style={styles.escalateText}>Talk to a human agent</Text>
              <ArrowUpRight size={14} color="#f59e0b" />
            </TouchableOpacity>
          )}

          {showEscalate && (
            <View style={styles.escalatedCard}>
              <Phone size={18} color="#22c55e" />
              <View>
                <Text style={{ fontSize: 13, fontWeight: '600', color: '#22c55e' }}>Human Support Requested</Text>
                <Text style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>Our team will reach out within 30 minutes</Text>
              </View>
            </View>
          )}
        </Card>
      )}

      {/* FAQ */}
      {activeTab === 'faq' && (
        <View style={{ gap: 14 }}>
          <View style={styles.searchBar}>
            <Search size={16} color="#6b7280" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search FAQs..."
              placeholderTextColor="#4b5563"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          {filteredFaq.map((faq, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.faqCard, expandedFaq === i && styles.faqCardExpanded]}
              onPress={() => setExpandedFaq(expandedFaq === i ? null : i)}
              activeOpacity={0.7}
            >
              <View style={styles.faqHeader}>
                <HelpCircle size={16} color="#a78bfa" />
                <Text style={styles.faqQuestion} numberOfLines={expandedFaq === i ? undefined : 2}>{faq.q}</Text>
                <ChevronDown size={16} color="#6b7280" style={{ transform: expandedFaq === i ? [{ rotate: '180deg' }] : [{ rotate: '0deg' }] }} />
              </View>
              {expandedFaq === i && (
                <Text style={styles.faqAnswer}>{faq.a}</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Knowledge Base */}
      {activeTab === 'knowledge' && (
        <View style={{ gap: 14 }}>
          <View style={styles.searchBar}>
            <Search size={16} color="#6b7280" />
            <TextInput style={styles.searchInput} placeholder="Search knowledge base..." placeholderTextColor="#4b5563" />
          </View>

          {[
            { title: 'Getting Started Guide', desc: 'Set up your Electra system from scratch', icon: BookOpen, articles: 12 },
            { title: 'Device Troubleshooting', desc: 'Common issues and how to fix them', icon: Wrench, articles: 8 },
            { title: 'Installation Manuals', desc: 'Step-by-step installation guides', icon: FileText, articles: 15 },
            { title: 'User Management', desc: 'Manage home members and permissions', icon: User, articles: 6 },
            { title: 'Network & Connectivity', desc: 'WiFi, MQTT, and network setup', icon: Smartphone, articles: 10 },
            { title: 'Billing & Plans', desc: 'Pricing, AMC, and payment info', icon: CalendarCheck, articles: 5 },
          ].map((kb, i) => (
            <TouchableOpacity key={i} style={styles.kbCard} activeOpacity={0.7}>
              <View style={styles.kbIcon}>
                <kb.icon size={22} color="#a78bfa" />
              </View>
              <View style={styles.kbInfo}>
                <Text style={styles.kbTitle}>{kb.title}</Text>
                <Text style={styles.kbDesc}>{kb.desc}</Text>
                <Text style={styles.kbCount}>{kb.articles} articles</Text>
              </View>
              <ChevronRight size={16} color="#4b5563" />
            </TouchableOpacity>
          ))}
        </View>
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
  tabText: { fontSize: 12, fontWeight: '500', color: '#6b7280' },
  tabTextActive: { color: '#a78bfa' },
  chatCard: { borderColor: '#27272a', overflow: 'hidden' },
  chatHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 16, borderBottomWidth: 1, borderBottomColor: '#1f1f26', backgroundColor: '#16161d' },
  chatTitle: { fontSize: 15, fontWeight: '600', color: '#fafafa' },
  chatMessages: { maxHeight: 350 },
  chatMessagesInner: { padding: 16, gap: 12 },
  chatBubble: { padding: 12, borderRadius: 12, maxWidth: '85%' },
  botBubble: { backgroundColor: '#1a1a22', alignSelf: 'flex-start', borderBottomLeftRadius: 4 },
  userBubble: { backgroundColor: 'rgba(124,58,237,0.15)', alignSelf: 'flex-end', borderBottomRightRadius: 4 },
  chatText: { fontSize: 13, color: '#d4d4d8', lineHeight: 20 },
  userText: { color: '#fafafa' },
  quickTopics: { paddingHorizontal: 16, paddingBottom: 12, gap: 8 },
  quickLabel: { fontSize: 11, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: '600' },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  quickChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 7, paddingHorizontal: 12, backgroundColor: '#1a1a22', borderRadius: 8, borderWidth: 1, borderColor: '#27272a' },
  quickChipText: { fontSize: 12, color: '#a1a1aa' },
  chatInputRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 12, paddingBottom: 12 },
  chatInput: { flex: 1, backgroundColor: '#1a1a22', borderRadius: 12, borderWidth: 1, borderColor: '#27272a', paddingVertical: 12, paddingHorizontal: 14, fontSize: 14, color: '#fafafa', outlineStyle: 'none' },
  sendBtn: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#7c3aed', alignItems: 'center', justifyContent: 'center' },
  escalateBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12, borderTopWidth: 1, borderTopColor: '#1f1f26', backgroundColor: 'rgba(245,158,11,0.05)' },
  escalateText: { fontSize: 13, color: '#f59e0b', fontWeight: '500' },
  escalatedCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, backgroundColor: 'rgba(34,197,94,0.08)', borderTopWidth: 1, borderTopColor: '#1f1f26' },
  searchBar: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#14141a', borderRadius: 12, paddingHorizontal: 14, borderWidth: 1, borderColor: '#27272a' },
  searchInput: { flex: 1, paddingVertical: 14, fontSize: 14, color: '#fafafa', outlineStyle: 'none' },
  faqCard: { backgroundColor: '#14141a', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#27272a' },
  faqCardExpanded: { borderColor: 'rgba(167,139,250,0.2)' },
  faqHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  faqQuestion: { flex: 1, fontSize: 14, fontWeight: '500', color: '#fafafa', lineHeight: 20 },
  faqAnswer: { fontSize: 13, color: '#a1a1aa', lineHeight: 20, marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#1f1f26' },
  kbCard: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#14141a', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#27272a' },
  kbIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(167,139,250,0.1)', alignItems: 'center', justifyContent: 'center' },
  kbInfo: { flex: 1 },
  kbTitle: { fontSize: 15, fontWeight: '600', color: '#fafafa' },
  kbDesc: { fontSize: 12, color: '#6b7280', marginTop: 2 },
  kbCount: { fontSize: 11, color: '#4b5563', marginTop: 2 },
})
