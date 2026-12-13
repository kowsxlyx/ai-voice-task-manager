import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Check, Clock3 } from 'lucide-react-native';
import PriorityBadge from './PriorityBadge';
import { colors, radii, shadows, spacing, typography } from '../constants/theme';

export default function TaskCard({ task, onPress }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.card, pressed && onPress ? styles.pressed : null]}>
      <View style={[styles.check, task.completed && styles.checked]}>{task.completed ? <Check color={colors.white} size={13} strokeWidth={3} /> : null}</View>
      <View style={styles.details}>
        <Text numberOfLines={2} style={[styles.title, task.completed && styles.completed]}>{task.title}</Text>
        <View style={styles.meta}><Clock3 color={colors.muted} size={12} /><Text style={styles.time}>{task.time}</Text><View style={styles.separator} /><Text style={styles.category}>{task.category}</Text></View>
      </View>
      <PriorityBadge priority={task.priority} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { minHeight: 78, padding: spacing.md, flexDirection: 'row', alignItems: 'center', gap: 11, backgroundColor: colors.white, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.border, ...shadows.card },
  check: { width: 21, height: 21, borderRadius: 7, borderWidth: 1.5, borderColor: '#D5D1E1', alignItems: 'center', justifyContent: 'center' },
  checked: { backgroundColor: colors.success, borderColor: colors.success }, details: { flex: 1, minWidth: 0 },
  title: { ...typography.body, color: colors.text, fontWeight: '600' }, completed: { color: colors.muted, textDecorationLine: 'line-through' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6 }, time: { ...typography.caption, color: colors.muted, fontSize: 11 },
  separator: { width: 3, height: 3, borderRadius: 2, backgroundColor: '#C3C0CE', marginHorizontal: 1 }, category: { ...typography.caption, color: colors.muted, fontSize: 11 }, pressed: { opacity: 0.8 },
});
