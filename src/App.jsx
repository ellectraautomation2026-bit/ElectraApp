import { useState, useCallback, useMemo } from 'react'
import { View, StyleSheet, ActivityIndicator } from 'react-native'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ElectraProvider, useElectra } from './context/ElectraContext'
import { ThemeProvider, useTheme } from './context/ThemeContext'
import AppLayout from './components/layout/AppLayout'

// Screens
import Dashboard from './screens/Dashboard'
import Auth from './screens/Auth'
import AddDevice from './screens/AddDevice'
import ControlDevice from './screens/ControlDevice'
import TransferDevice from './screens/TransferDevice'
import RemoveDevice from './screens/RemoveDevice'
import InstallationBooking from './screens/InstallationBooking'
import ServiceRequest from './screens/ServiceRequest'
import HelpSupport from './screens/HelpSupport'
import NotificationCenter from './screens/NotificationCenter'

function AppContent() {
  const { isAuthenticated, loading: authLoading } = useAuth()
  const { loading: electraLoading } = useElectra()
  const { theme } = useTheme()
  const [activeRoute, setActiveRoute] = useState('dashboard')

  const handleNavigate = useCallback((route) => {
    setActiveRoute(route)
  }, [])

  const renderScreen = useMemo(() => {
    switch (activeRoute) {
      case 'dashboard': return <Dashboard onNavigate={handleNavigate} />
      case 'add-device': return <AddDevice onNavigate={handleNavigate} />
      case 'control-device': return <ControlDevice />
      case 'transfer-device': return <TransferDevice />
      case 'remove-device': return <RemoveDevice />
      case 'bookings': return <InstallationBooking onNavigate={handleNavigate} />
      case 'service': return <ServiceRequest />
      case 'support': return <HelpSupport />
      case 'notifications': return <NotificationCenter />
      case 'auth': return <Auth />
      default: return <Dashboard onNavigate={handleNavigate} />
    }
  }, [activeRoute, handleNavigate])

  if (authLoading || electraLoading) {
    return (
      <View style={[styles.loadingScreen, { backgroundColor: theme.bg }]}>
        <ActivityIndicator size="large" color={theme.accent} />
      </View>
    )
  }

  return (
    <AppLayout activeRoute={activeRoute} onNavigate={handleNavigate}>
      {renderScreen}
    </AppLayout>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ElectraProvider>
          <AppContent />
        </ElectraProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
  },
})
