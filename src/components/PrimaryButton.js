import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { colors, radii, spacing, typography } from '../constants/theme';

export default function PrimaryButton({ label, icon: Icon, onPress, style, loading = false, disabled = false, tone = 'primary' }) {
  const light = tone === 'light';
  return (
    <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled || loading} style={({ pressed }) => [styles.button, style, pressed && styles.pressed, (disabled || loading) && styles.disabled]}>
      {loading ? <ActivityIndicator color={light ? colors.primary : colors.white} /> : <>{Icon ? <Icon color={light ? colors.primary : colors.white} size={17} strokeWidth={2.2} /> : null}<Text style={[styles.label, light && styles.lightLabel]}>{label}</Text></>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 48, paddingHorizontal: spacing.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, backgroundColor: colors.primary, borderRadius: radii.md },
  label: { ...typography.body, color: colors.white, fontWeight: '700' }, lightLabel: { color: colors.primary },
  pressed: { opacity: 0.88, transform: [{ scale: 0.99 }] }, disabled: { opacity: 0.55 },
});
