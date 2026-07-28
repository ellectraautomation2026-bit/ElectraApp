import { useState, useCallback, useEffect } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, useWindowDimensions } from 'react-native'
import { Menu, Bell, Zap, Sun, Moon, X } from 'lucide-react'
import Sidebar from './Sidebar'
import { useElectra } from '../../context/ElectraContext'
import { useTheme } from '../../context/ThemeContext'

export default function AppLayout({ activeRoute, onNavigate, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const { unreadNotifs } = useElectra()
  const { theme, themeName, toggleTheme, mobileOpen, openMobile, closeMobile } = useTheme()
  const { width } = useWindowDimensions()
  const isMobile = width < 768

  // Auto-close sidebar on mobile
  useEffect(() => {
    if (isMobile) setSidebarOpen(false)
  }, [isMobile])

  const handleToggleSidebar = useCallback(() => {
    if (isMobile) {
      if (mobileOpen) closeMobile()
      else openMobile()
    } else {
      setSidebarOpen((prev) => !prev)
    }
  }, [isMobile, mobileOpen, openMobile, closeMobile])

  const handleNav = useCallback((route) => {
    onNavigate(route)
    if (isMobile) closeMobile()
  }, [onNavigate, isMobile, closeMobile])

  const pageTitle = {
    'dashboard': 'Dashboard',
    'add-device': 'Add Device',
    'control-device': 'Control Device',
    'transfer-device': 'Transfer Device',
    'remove-device': 'Remove Device',
    'bookings': 'Installation Booking',
    'service': 'Service Request',
    'support': 'Help & Support',
    'notifications': 'Notifications',
    'auth': 'Sign In',
  }[activeRoute] || 'Electra'

  return (
    <View style={[styles.layout, { backgroundColor: theme.bg }]}>
      {/* Mobile overlay backdrop */}
      {isMobile && mobileOpen && (
        <TouchableOpacity
          style={styles.overlay}
          onPress={closeMobile}
          activeOpacity={1}
        >
          <View style={styles.overlayBg} />
        </TouchableOpacity>
      )}

      {/* Sidebar */}
      <View style={[
        styles.sidebarWrapper,
        isMobile && styles.sidebarMobile,
        isMobile && !sidebarOpen && !mobileOpen && styles.sidebarHidden,
        isMobile && mobileOpen && styles.sidebarMobileOpen,
        { backgroundColor: isMobile ? theme.sidebarBg : 'transparent' },
      ]}>
        <Sidebar
          activeRoute={activeRoute}
          onNavigate={handleNav}
          collapsed={!isMobile && !sidebarOpen}
          isMobile={isMobile}
          mobileOpen={mobileOpen}
          onClose={closeMobile}
          onToggle={handleToggleSidebar}
        />
      </View>

      {/* Main Content */}
      <View style={styles.main}>
        {/* Top Bar */}
        <View style={[styles.topbar, { backgroundColor: theme.topbarBg, borderBottomColor: theme.border }]}>
          <View style={styles.topbarLeft}>
            <TouchableOpacity
              style={[styles.menuBtn, { backgroundColor: theme.input, borderColor: theme.inputBorder }]}
              onPress={handleToggleSidebar}
              activeOpacity={0.7}
            >
              {isMobile && mobileOpen ? (
                <X size={20} color={theme.textSecondary} />
              ) : (
                <Menu size={20} color={theme.textSecondary} />
              )}
            </TouchableOpacity>
            <Text style={[styles.topbarTitle, { color: theme.text }]}>{pageTitle}</Text>
          </View>
          <View style={styles.topbarRight}>
            <TouchableOpacity
              style={[styles.iconBtn, { backgroundColor: theme.input, borderColor: theme.inputBorder }]}
              onPress={toggleTheme}
              activeOpacity={0.7}
            >
              {themeName === 'dark' ? (
                <Sun size={16} color={theme.textSecondary} />
              ) : (
                <Moon size={16} color={theme.textSecondary} />
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.notifBtn, { backgroundColor: theme.input, borderColor: theme.inputBorder }]}
              onPress={() => handleNav('notifications')}
              activeOpacity={0.7}
            >
              <Bell size={18} color={theme.textSecondary} />
              {unreadNotifs.length > 0 && (
                <View style={styles.notifDot}>
                  <Text style={styles.notifDotText}>{unreadNotifs.length > 9 ? '9+' : unreadNotifs.length}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Content */}
        <ScrollView
          style={styles.content}
          contentContainerStyle={[styles.contentInner, isMobile && styles.contentInnerMobile]}
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  layout: {
    flexDirection: 'row',
    minHeight: '100vh',
    width: '100%',
  },
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 40,
  },
  overlayBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  sidebarWrapper: {
    position: 'relative',
    zIndex: 50,
  },
  sidebarMobile: {
    position: 'fixed',
    top: 0,
    left: 0,
    bottom: 0,
    width: 280,
    zIndex: 50,
    transform: 'translateX(-100%)',
    transition: 'transform 0.3s ease',
  },
  sidebarMobileOpen: {
    transform: 'translateX(0)',
  },
  sidebarHidden: {
    display: 'none',
  },
  main: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    minWidth: 0,
  },
  topbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  topbarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  topbarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  menuBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  topbarTitle: {
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  notifBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    position: 'relative',
  },
  notifDot: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#ef4444',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: '#0a0a0f',
  },
  notifDotText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: '700',
  },
  content: {
    flex: 1,
  },
  contentInner: {
    padding: 24,
    paddingBottom: 40,
  },
  contentInnerMobile: {
    padding: 16,
    paddingBottom: 32,
  },
})
