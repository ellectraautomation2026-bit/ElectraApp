import { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, useWindowDimensions } from 'react-native'
import { Zap, Mail, Lock, User, Eye, EyeOff, LogIn, Globe } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

export default function Auth() {
  const { login, signup, signInWithGoogle, error, setError } = useAuth()
  const { theme } = useTheme()
  const { width } = useWindowDimensions()
  const isMobile = width < 768

  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')

  const handleSubmit = async () => {
    setError(null)
    setMessage('')
    if (!email || !password) { setMessage('Please fill in all fields.'); return }
    if (mode === 'signup' && !displayName) { setMessage('Please enter your name.'); return }

    setLoading(true)
    try {
      if (mode === 'login') {
        await login(email, password)
      } else {
        await signup(email, password, displayName)
      }
    } catch (err) {
      setMessage(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleGoogle = async () => {
    setLoading(true)
    setError(null)
    setMessage('')
    try {
      await signInWithGoogle()
    } catch (err) {
      setMessage(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <View style={[styles.container, isMobile && styles.containerMobile]}>
      <View style={[styles.card, {
        backgroundColor: theme.card,
        borderColor: theme.cardBorder,
      }, isMobile && styles.cardMobile]}>
        {/* Logo */}
        <View style={styles.logoSection}>
          <View style={[styles.logo, { backgroundColor: theme.accentBg, borderColor: theme.accentBorder }]}>
            <Zap size={isMobile ? 24 : 28} color={theme.accent} />
          </View>
          <Text style={[styles.title, { color: theme.text }, isMobile && styles.titleMobile]}>Electra</Text>
          <Text style={[styles.subtitle, { color: theme.textMuted }]}>Home Automation</Text>
        </View>

        {/* Tabs */}
        <View style={[styles.tabs, { backgroundColor: theme.input }]}>
          <TouchableOpacity
            style={[styles.tab, mode === 'login' && { backgroundColor: theme.card, borderColor: theme.cardBorder }]}
            onPress={() => { setMode('login'); setError(null); setMessage('') }}
            activeOpacity={0.7}
          >
            <Text style={[styles.tabText, { color: theme.textMuted }, mode === 'login' && { color: theme.text }]}>Sign In</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, mode === 'signup' && { backgroundColor: theme.card, borderColor: theme.cardBorder }]}
            onPress={() => { setMode('signup'); setError(null); setMessage('') }}
            activeOpacity={0.7}
          >
            <Text style={[styles.tabText, { color: theme.textMuted }, mode === 'signup' && { color: theme.text }]}>Sign Up</Text>
          </TouchableOpacity>
        </View>

        {/* Form */}
        <View style={styles.form}>
          {mode === 'signup' && (
            <View style={[styles.inputGroup, { backgroundColor: theme.input, borderColor: theme.inputBorder }]}>
              <User size={16} color={theme.textMuted} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { color: theme.text }]}
                placeholder="Full Name"
                placeholderTextColor={theme.textMuted}
                value={displayName}
                onChangeText={setDisplayName}
                autoCapitalize="words"
              />
            </View>
          )}
          <View style={[styles.inputGroup, { backgroundColor: theme.input, borderColor: theme.inputBorder }]}>
            <Mail size={16} color={theme.textMuted} style={styles.inputIcon} />
            <TextInput
              style={[styles.input, { color: theme.text }]}
              placeholder="Email Address"
              placeholderTextColor={theme.textMuted}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>
          <View style={[styles.inputGroup, { backgroundColor: theme.input, borderColor: theme.inputBorder }]}>
            <Lock size={16} color={theme.textMuted} style={styles.inputIcon} />
            <TextInput
              style={[styles.input, { color: theme.text }]}
              placeholder="Password"
              placeholderTextColor={theme.textMuted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn} activeOpacity={0.7}>
              {showPassword ? <EyeOff size={16} color={theme.textMuted} /> : <Eye size={16} color={theme.textMuted} />}
            </TouchableOpacity>
          </View>

          {message ? (
            <View style={[
              styles.messageBox,
              message.includes('success')
                ? { backgroundColor: theme.successBg, borderColor: theme.success + '33' }
                : { backgroundColor: theme.dangerBg, borderColor: theme.danger + '33' },
            ]}>
              <Text style={[
                styles.messageText,
                { color: message.includes('success') ? theme.success : theme.danger },
              ]}>{message}</Text>
            </View>
          ) : null}

          <TouchableOpacity
            style={[styles.submitBtn, loading && { opacity: 0.6 }, { backgroundColor: '#7c3aed' }]}
            onPress={handleSubmit}
            activeOpacity={0.8}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <View style={styles.submitInner}>
                <LogIn size={16} color="#fff" />
                <Text style={styles.submitText}>{mode === 'login' ? 'Sign In' : 'Create Account'}</Text>
              </View>
            )}
          </TouchableOpacity>

          <View style={styles.divider}>
            <View style={[styles.dividerLine, { backgroundColor: theme.cardBorder }]} />
            <Text style={[styles.dividerText, { color: theme.textMuted }]}>or</Text>
            <View style={[styles.dividerLine, { backgroundColor: theme.cardBorder }]} />
          </View>

          <TouchableOpacity
            style={[styles.googleBtn, { backgroundColor: theme.input, borderColor: theme.inputBorder }]}
            onPress={handleGoogle}
            activeOpacity={0.8}
            disabled={loading}
          >
            <Globe size={18} color={theme.text} />
            <Text style={[styles.googleText, { color: theme.text }]}>Continue with Google</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.footerText, { color: theme.textMuted }]}>
          By continuing, you agree to the Terms of Service and Privacy Policy.
        </Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', minHeight: '80vh', padding: 24 },
  containerMobile: { padding: 16, minHeight: '70vh' },
  card: { borderRadius: 24, padding: 36, maxWidth: 420, width: '100%', borderWidth: 1 },
  cardMobile: { padding: 24, borderRadius: 20 },
  logoSection: { alignItems: 'center', marginBottom: 28 },
  logo: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1, marginBottom: 12 },
  title: { fontSize: 24, fontWeight: '700', letterSpacing: -0.5 },
  titleMobile: { fontSize: 22 },
  subtitle: { fontSize: 13, marginTop: 2 },
  tabs: { flexDirection: 'row', borderRadius: 12, padding: 4, marginBottom: 24 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: 'transparent' },
  tabText: { fontSize: 14, fontWeight: '500' },
  form: { gap: 14 },
  inputGroup: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, borderWidth: 1, paddingHorizontal: 14 },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, paddingVertical: 14, fontSize: 15, outlineStyle: 'none' },
  eyeBtn: { padding: 6 },
  messageBox: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: 10, borderWidth: 1 },
  messageText: { fontSize: 13, fontWeight: '500', textAlign: 'center' },
  submitBtn: { paddingVertical: 14, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  submitInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 4 },
  dividerLine: { flex: 1, height: 1 },
  dividerText: { fontSize: 13 },
  googleBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 14, borderRadius: 12, borderWidth: 1 },
  googleText: { fontSize: 15, fontWeight: '500' },
  footerText: { fontSize: 11, textAlign: 'center', marginTop: 16, lineHeight: 16 },
})
