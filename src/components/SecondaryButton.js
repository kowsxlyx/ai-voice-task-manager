import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, radii, spacing, typography } from '../constants/theme';

export default function SecondaryButton({ label, icon: Icon, onPress, compact = false, style }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.button, compact && styles.compact, style, pressed && styles.pressed]}>
      <Text style={styles.label}>{label}</Text>{Icon ? <Icon color={colors.primary} size={compact ? 14 : 17} strokeWidth={2} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 46, paddingHorizontal: spacing.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: colors.primarySoft, borderRadius: radii.md, borderWidth: 1, borderColor: '#E4E0F7' },
  compact: { minHeight: 34, paddingHorizontal: 10, borderRadius: radii.sm, gap: 5 }, label: { ...typography.body, color: colors.primary, fontWeight: '700', fontSize: 13 }, pressed: { opacity: 0.8 },
});
