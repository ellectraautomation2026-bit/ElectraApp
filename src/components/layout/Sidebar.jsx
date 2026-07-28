import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native'
import {
  LayoutDashboard, PlusCircle, Smartphone, ArrowRightLeft, Trash2,
  CalendarCheck, Wrench, HeadphonesIcon, Bell, LogOut, Home,
  Menu, X, Zap, ChevronRight, LogIn, Sun, Moon,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useElectra } from '../../context/ElectraContext'
import { useTheme } from '../../context/ThemeContext'

const NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'add-device', label: 'Add Device', icon: PlusCircle },
  { key: 'control-device', label: 'Control Device', icon: Smartphone },
  { key: 'transfer-device', label: 'Transfer Device', icon: ArrowRightLeft },
  { key: 'remove-device', label: 'Remove Device', icon: Trash2 },
  { key: 'bookings', label: 'Installation Booking', icon: CalendarCheck },
  { key: 'service', label: 'Service Request', icon: Wrench },
  { key: 'support', label: 'Help & Support', icon: HeadphonesIcon },
  { key: 'notifications', label: 'Notifications', icon: Bell },
]

export default function Sidebar({ activeRoute, onNavigate, collapsed, isMobile, onToggle, onClose }) {
  const { userProfile, isAuthenticated, logout } = useAuth()
  const { unreadNotifs } = useElectra()
  const { theme, themeName, toggleTheme } = useTheme()

  const handleNav = (key) => {
    onNavigate(key)
  }

  return (
    <View style={[
      styles.container,
      { backgroundColor: theme.sidebarBg, borderRightColor: theme.border },
      collapsed && !isMobile && styles.collapsed,
    ]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <View style={styles.brand}>
          <View style={[styles.logo, { backgroundColor: theme.accentBg, borderColor: theme.accentBorder }]}>
            <Zap size={collapsed && !isMobile ? 20 : 22} color={theme.accent} />
          </View>
          {(!collapsed || isMobile) && (
            <View>
              <Text style={[styles.brandName, { color: theme.text }]}>Electra</Text>
              <Text style={[styles.brandSub, { color: theme.textMuted }]}>Home Automation</Text>
            </View>
          )}
        </View>
        {isMobile && onClose && (
          <TouchableOpacity onPress={onClose} style={[styles.toggleBtn, { backgroundColor: theme.input }]} activeOpacity={0.7}>
            <X size={20} color={theme.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Nav Items */}
      <ScrollView style={styles.navScroll} showsVerticalScrollIndicator={false}>
        {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
          const isActive = activeRoute === key
          const isNotifs = key === 'notifications'
          return (
            <TouchableOpacity
              key={key}
              style={[
                styles.navItem,
                isActive && { backgroundColor: theme.accentBg },
              ]}
              onPress={() => handleNav(key)}
              activeOpacity={0.7}
            >
              <View style={styles.navIconWrap}>
                <Icon size={collapsed && !isMobile ? 20 : 18} color={isActive ? theme.accent : theme.textSecondary} />
              </View>
              {(!collapsed || isMobile) && (
                <View style={styles.navLabelWrap}>
                  <Text style={[
                    styles.navLabel,
                    { color: theme.textSecondary },
                    isActive && { color: theme.text, fontWeight: '600' },
                  ]}>
                    {label}
                  </Text>
                </View>
              )}
              {isNotifs && unreadNotifs.length > 0 && (
                <View style={[styles.badge, collapsed && !isMobile && styles.badgeCollapsed]}>
                  <Text style={styles.badgeText}>{unreadNotifs.length > 9 ? '9+' : unreadNotifs.length}</Text>
                </View>
              )}
            </TouchableOpacity>
          )
        })}
      </ScrollView>

      {/* Footer */}
      <View style={[styles.footer, { borderTopColor: theme.border }]}>
        {/* Theme Toggle */}
        <TouchableOpacity
          style={[styles.themeBtn, { backgroundColor: theme.input, borderColor: theme.inputBorder }]}
          onPress={toggleTheme}
          activeOpacity={0.7}
        >
          {themeName === 'dark' ? (
            <Sun size={16} color={theme.textSecondary} />
          ) : (
            <Moon size={16} color={theme.textSecondary} />
          )}
          {(!collapsed || isMobile) && (
            <Text style={[styles.themeBtnText, { color: theme.textMuted }]}>
              {themeName === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </Text>
          )}
        </TouchableOpacity>

        {/* User Info & Logout / Sign In */}
        {(!collapsed || isMobile) && (
          <View style={styles.userSection}>
            {isAuthenticated ? (
              <>
                <View style={styles.userCard}>
                  <View style={[styles.avatar, { backgroundColor: theme.accentBg }]}>
                    <Text style={[styles.avatarText, { color: theme.accent }]}>
                      {userProfile?.displayName?.charAt(0)?.toUpperCase() || 'U'}
                    </Text>
                  </View>
                  <View style={styles.userInfo}>
                    <Text style={[styles.userName, { color: theme.text }]} numberOfLines={1}>
                      {userProfile?.displayName || 'User'}
                    </Text>
                    <Text style={[styles.userEmail, { color: theme.textMuted }]} numberOfLines={1}>
                      {userProfile?.email || ''}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={[styles.logoutBtn, { backgroundColor: theme.dangerBg }]}
                  onPress={logout}
                  activeOpacity={0.7}
                >
                  <LogOut size={16} color={theme.danger} />
                  <Text style={[styles.logoutText, { color: theme.danger }]}>Sign Out</Text>
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity
                style={[styles.signInBtn, { backgroundColor: theme.accentBg, borderColor: theme.accentBorder }]}
                onPress={() => handleNav('auth')}
                activeOpacity={0.7}
              >
                <LogIn size={16} color={theme.accent} />
                <Text style={[styles.signInText, { color: theme.accent }]}>Sign In</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: 260,
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    borderRightWidth: 1,
    transition: 'width 0.3s ease',
  },
  collapsed: {
    width: 72,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 18,
    borderBottomWidth: 1,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logo: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  brandName: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  brandSub: {
    fontSize: 10,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginTop: 1,
  },
  toggleBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navScroll: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginBottom: 2,
    gap: 12,
    position: 'relative',
  },
  navIconWrap: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navLabelWrap: {
    flex: 1,
  },
  navLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  badge: {
    backgroundColor: '#ef4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  badgeCollapsed: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 0,
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
  footer: {
    borderTopWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 10,
  },
  themeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  themeBtnText: {
    fontSize: 13,
    fontWeight: '500',
  },
  userSection: {
    gap: 10,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 15,
    fontWeight: '700',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 13,
    fontWeight: '600',
  },
  userEmail: {
    fontSize: 11,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  logoutText: {
    fontSize: 13,
    fontWeight: '500',
  },
  signInBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
  },
  signInText: {
    fontSize: 14,
    fontWeight: '600',
  },
})
