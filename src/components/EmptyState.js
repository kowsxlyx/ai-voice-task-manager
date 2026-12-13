import { StyleSheet, Text, View } from 'react-native';
import { Sparkles } from 'lucide-react-native';
import { colors, radii, spacing, typography } from '../constants/theme';

export default function EmptyState({ icon: Icon = Sparkles, title, description, action }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.icon}><Icon color={colors.primary} size={25} strokeWidth={1.8} /></View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
      {action ? <View style={styles.action}>{action}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingHorizontal: spacing.xl, paddingVertical: spacing.xxl, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg },
  icon: { width: 58, height: 58, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primarySoft, marginBottom: spacing.md },
  title: { ...typography.title, color: colors.text, textAlign: 'center' }, description: { ...typography.body, color: colors.muted, textAlign: 'center', marginTop: spacing.xs }, action: { marginTop: spacing.lg },
});
