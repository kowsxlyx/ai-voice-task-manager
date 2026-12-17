import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Check, Clock3 } from 'lucide-react-native';
import PriorityBadge from './PriorityBadge';
import TaskActionsMenu from './TaskActionsMenu';
import { colors, radii, shadows, spacing, typography } from '../constants/theme';
import { formatTaskDue, isOverdue } from '../utils/taskUtils';

function CompletionCheckbox({ task, onToggle }) {
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: task.completed }} accessibilityLabel={`${task.completed ? 'Mark incomplete' : 'Complete'} ${task.title}`} onPress={() => onToggle?.(task.id)} style={({ pressed }) => [styles.check, task.completed && styles.checked, pressed && styles.checkboxPressed]}>
      {task.completed ? <Check color={colors.white} size={13} strokeWidth={3} /> : null}
    </Pressable>
  );
}

export default function TaskCard({ task, onPress, onToggle, onEdit, onDelete, variant = 'simple' }) {
  const overdue = isOverdue(task);
  if (variant === 'detailed') {
    return (
      <View style={[styles.detailedCard, overdue && styles.overdueCard, task.completed && styles.completedCard]}>
        <CompletionCheckbox task={task} onToggle={onToggle} />
        <View style={styles.detailedContent}>
          <View style={styles.titleRow}>
            <Pressable accessibilityRole="button" accessibilityLabel={`Edit ${task.title}`} onPress={onPress} style={styles.titlePress}>
              <Text numberOfLines={2} style={[styles.detailedTitle, task.completed && styles.completed]}>{task.title}</Text>
            </Pressable>
            <TaskActionsMenu task={task} onEdit={onEdit} onDelete={onDelete} triggerStyle={styles.moreButton} />
          </View>
          {task.description ? <Text numberOfLines={2} style={styles.description}>{task.description}</Text> : null}
          <View style={styles.detailedFooter}>
            <View style={styles.metaGroup}><View style={styles.categoryPill}><Text numberOfLines={1} style={styles.category}>{task.category}</Text></View><View style={styles.deadline}><Clock3 color={overdue ? colors.danger : colors.muted} size={12} /><Text style={[styles.time, overdue && styles.overdueText]}>{overdue ? 'Overdue · ' : ''}{formatTaskDue(task.dueAt)}</Text></View></View>
            <PriorityBadge priority={task.priority} />
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <CompletionCheckbox task={task} onToggle={onToggle} />
      <Pressable accessibilityRole="button" onPress={onPress} disabled={!onPress} style={styles.details}>
        <Text numberOfLines={2} style={[styles.title, task.completed && styles.completed]}>{task.title}</Text>
        <View style={styles.meta}><Clock3 color={overdue ? colors.danger : colors.muted} size={12} /><Text style={[styles.time, overdue && styles.overdueText]}>{task.dueAt ? formatTaskDue(task.dueAt) : task.time}</Text><View style={styles.separator} /><Text style={styles.category}>{task.category}</Text></View>
      </Pressable>
      <PriorityBadge priority={task.priority} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { minHeight: 78, padding: spacing.md, flexDirection: 'row', alignItems: 'center', gap: 11, backgroundColor: colors.white, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.border, ...shadows.card },
  check: { width: 21, height: 21, borderRadius: 7, borderWidth: 1.5, borderColor: '#D5D1E1', alignItems: 'center', justifyContent: 'center' },
  checked: { backgroundColor: colors.success, borderColor: colors.success }, details: { flex: 1, minWidth: 0 },
  title: { ...typography.body, color: colors.text, fontWeight: '600' }, completed: { color: colors.muted, textDecorationLine: 'line-through' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6 }, time: { ...typography.caption, color: colors.muted, fontSize: 10 },
  separator: { width: 3, height: 3, borderRadius: 2, backgroundColor: '#C3C0CE', marginHorizontal: 1 }, category: { ...typography.caption, color: colors.muted, fontSize: 10 },
  detailedCard: { minHeight: 120, flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, padding: spacing.md, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, ...shadows.card },
  overdueCard: { borderColor: '#F2D9DE' }, completedCard: { opacity: 0.76 }, detailedContent: { flex: 1, minWidth: 0 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.xs }, titlePress: { flex: 1, minWidth: 0 }, detailedTitle: { ...typography.title, color: colors.text, fontSize: 14 },
  moreButton: { width: 27, height: 27, alignItems: 'center', justifyContent: 'center', marginTop: -5, marginRight: -4 }, description: { ...typography.caption, color: colors.muted, fontSize: 11, lineHeight: 16, marginTop: 4 },
  detailedFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.xs, marginTop: spacing.md }, metaGroup: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.xs, minWidth: 0 },
  categoryPill: { maxWidth: 94, paddingHorizontal: 8, paddingVertical: 4, borderRadius: radii.pill, backgroundColor: colors.surfaceMuted }, deadline: { flexDirection: 'row', alignItems: 'center', gap: 4, minWidth: 0 },
  overdueText: { color: colors.danger, fontWeight: '700' }, checkboxPressed: { opacity: 0.72, transform: [{ scale: 0.94 }] },
});
