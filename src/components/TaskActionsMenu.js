import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { AlertTriangle, Edit3, MoreHorizontal, Trash2 } from 'lucide-react-native';
import { colors, radii, shadows, spacing, typography } from '../constants/theme';

export default function TaskActionsMenu({ task, onEdit, onDelete, triggerStyle }) {
  const [visible, setVisible] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const close = () => { setVisible(false); setConfirmDelete(false); };
  const edit = () => { close(); onEdit(task); };
  const remove = () => { onDelete(task); close(); };

  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel={`More options for ${task.title}`} onPress={() => setVisible(true)} hitSlop={8} style={[styles.trigger, triggerStyle]}><MoreHorizontal color={colors.muted} size={20} /></Pressable>
      <Modal visible={visible} transparent animationType="fade" onRequestClose={close}>
        <View style={styles.overlay}>
          <Pressable style={styles.scrim} accessibilityRole="button" accessibilityLabel="Close task options" onPress={close} />
          {confirmDelete ? (
            <View style={styles.dialog}>
              <View style={styles.warningIcon}><AlertTriangle color={colors.danger} size={22} /></View>
              <Text style={styles.dialogTitle}>Delete this task?</Text>
              <Text numberOfLines={2} style={styles.dialogCopy}>“{task.title}” will be removed from My Tasks.</Text>
              <Pressable accessibilityRole="button" onPress={remove} style={styles.deleteButton}><Trash2 color={colors.white} size={16} /><Text style={styles.deleteText}>Delete task</Text></Pressable>
              <Pressable accessibilityRole="button" onPress={() => setConfirmDelete(false)} style={styles.keepButton}><Text style={styles.keepText}>Keep task</Text></Pressable>
            </View>
          ) : (
            <View style={styles.menu}>
              <View style={styles.menuHandle} /><Text numberOfLines={1} style={styles.menuTitle}>{task.title}</Text>
              <Pressable accessibilityRole="button" onPress={edit} style={styles.menuRow}><Edit3 color={colors.primary} size={17} /><Text style={styles.menuLabel}>Edit task</Text></Pressable>
              <Pressable accessibilityRole="button" onPress={() => setConfirmDelete(true)} style={styles.menuRow}><Trash2 color={colors.danger} size={17} /><Text style={styles.deleteLabel}>Delete task</Text></Pressable>
              <Pressable accessibilityRole="button" onPress={close} style={styles.cancel}><Text style={styles.cancelText}>Cancel</Text></Pressable>
            </View>
          )}
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: { width: 30, height: 28, alignItems: 'center', justifyContent: 'center', borderRadius: radii.sm },
  overlay: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg }, scrim: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(25,20,48,0.38)' },
  dialog: { width: '100%', maxWidth: 350, alignItems: 'center', padding: spacing.xl, backgroundColor: colors.white, borderRadius: radii.xl, ...shadows.floating },
  warningIcon: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 17, backgroundColor: colors.dangerSoft }, dialogTitle: { ...typography.heading, color: colors.text, marginTop: spacing.md }, dialogCopy: { ...typography.body, color: colors.muted, textAlign: 'center', marginTop: 5 },
  deleteButton: { minHeight: 46, alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: spacing.lg, backgroundColor: colors.danger, borderRadius: radii.md }, deleteText: { ...typography.body, color: colors.white, fontWeight: '700' }, keepButton: { padding: spacing.md }, keepText: { ...typography.body, color: colors.primary, fontWeight: '700' },
  menu: { width: '100%', maxWidth: 350, paddingHorizontal: spacing.md, paddingTop: spacing.sm, paddingBottom: spacing.md, backgroundColor: colors.background, borderRadius: radii.xl, ...shadows.floating }, menuHandle: { width: 34, height: 4, alignSelf: 'center', borderRadius: radii.pill, backgroundColor: '#D8D5E1', marginBottom: spacing.md },
  menuTitle: { ...typography.title, color: colors.text, marginHorizontal: spacing.xs, marginBottom: spacing.sm }, menuRow: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.xs }, menuLabel: { ...typography.body, color: colors.text, fontWeight: '600' }, deleteLabel: { ...typography.body, color: colors.danger, fontWeight: '600' }, cancel: { minHeight: 43, alignItems: 'center', justifyContent: 'center', marginTop: spacing.xs, backgroundColor: colors.white, borderRadius: radii.md }, cancelText: { ...typography.body, color: colors.muted, fontWeight: '700' },
});
