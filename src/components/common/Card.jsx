import { View, StyleSheet } from 'react-native'
import { useTheme } from '../../context/ThemeContext'

export default function Card({ children, style, padding = 20, hoverable = false }) {
  const { theme } = useTheme()
  return (
    <View style={[styles.card, {
      backgroundColor: theme.card,
      borderColor: theme.cardBorder,
      shadowColor: theme.shadow,
    }, { padding }, hoverable && styles.hoverable, style]}>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  hoverable: {},
})
