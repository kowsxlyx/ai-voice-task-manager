import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { ArrowLeft, Check, CheckCircle2, BellRing } from 'lucide-react-native';
import PrimaryButton from '../components/PrimaryButton';
import SecondaryButton from '../components/SecondaryButton';
import TaskDateTimeField from '../components/TaskDateTimeField';
import TextField from '../components/TextField';
import useTasks from '../hooks/useTasks';
import { taskCategories } from '../constants/mockData';
import { colors, radii, shadows, spacing, typography } from '../constants/theme';
import useProfileSettings from '../hooks/useProfileSettings';

const priorities = ['Low', 'Medium', 'High'];
const priorityTone = { Low: colors.success, Medium: colors.warning, High: colors.danger };

function initialDueDate() {
  const date = new Date();
  date.setHours(date.getHours() + 2, 0, 0, 0);
  return date;
}

export default function TaskFormScreen({ navigation, route }) {
  const { tasks, addTask, updateTask } = useTasks();
  const { preferences } = useProfileSettings();
  const taskId = route.params?.taskId;
  const voiceDraft = route.params?.voiceDraft;
  const initialDueAt = route.params?.initialDueAt;
  const returnTo = route.params?.returnTo || 'Tasks';
  const editingTask = tasks.find((task) => task.id === taskId);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Personal');
  const [priority, setPriority] = useState('Medium');
  const [dueAt, setDueAt] = useState(initialDueDate);
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [titleError, setTitleError] = useState('');
  const [saved, setSaved] = useState(false);
  const isEditing = Boolean(taskId);

  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description || '');
      setCategory(editingTask.category);
      setPriority(editingTask.priority);
      setDueAt(new Date(editingTask.dueAt));
      setReminderEnabled(Boolean(editingTask.reminderEnabled));
    } else if (voiceDraft) {
      setTitle(voiceDraft.title || '');
      setDescription(voiceDraft.description || '');
      setCategory(voiceDraft.category || 'Personal');
      setPriority(voiceDraft.priority || 'Medium');
      setDueAt(voiceDraft.dueAt ? new Date(voiceDraft.dueAt) : initialDueDate());
      setReminderEnabled(Boolean(voiceDraft.reminderEnabled));
    } else {
      setTitle(''); setDescription(''); setCategory('Personal'); setPriority('Medium'); setDueAt(initialDueAt ? new Date(initialDueAt) : initialDueDate()); setReminderEnabled(preferences.defaultReminders);
    }
    setTitleError('');
    setSaved(false);
  }, [taskId, editingTask?.id, voiceDraft?.title, initialDueAt, route.params?.formKey, preferences.defaultReminders]);

  const saveTask = () => {
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setTitleError('Add a task title to continue.');
      return;
    }
    const nextTask = {
      title: cleanTitle,
      description: description.trim(),
      category,
      priority,
      dueAt: dueAt.toISOString(),
      time: dueAt.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
      reminderEnabled,
    };
    if (isEditing) updateTask(taskId, nextTask);
    else addTask({ ...nextTask, completed: false });
    setSaved(true);
  };

  return (
    <>
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={styles.topBar}>
            <Pressable accessibilityRole="button" accessibilityLabel="Back to schedule" onPress={() => navigation.navigate(returnTo)} style={styles.backButton}><ArrowLeft color={colors.text} size={18} /></Pressable>
            <Text style={styles.topTitle}>{isEditing ? 'Edit task' : 'Add task'}</Text>
            <View style={styles.topSpacer} />
          </View>
          <View style={styles.intro}><Text style={styles.eyebrow}>{isEditing ? 'REFINE YOUR PLAN' : 'MAKE IT HAPPEN'}</Text><Text style={styles.heading}>{isEditing ? 'Edit task' : 'Create a task'}</Text><Text style={styles.subtitle}>A few details help keep your day on track.</Text></View>

          <View style={styles.formCard}>
            <TextField label="TASK TITLE" value={title} onChangeText={(value) => { setTitle(value); if (titleError) setTitleError(''); }} placeholder="What needs to get done?" autoCapitalize="sentences" returnKeyType="next" />
            {titleError ? <Text style={styles.error}>{titleError}</Text> : null}
            <TextField label="DESCRIPTION" value={description} onChangeText={setDescription} placeholder="Add a few helpful details (optional)" multiline numberOfLines={3} inputStyle={styles.descriptionInput} style={styles.fieldGap} />

            <Text style={styles.fieldLabel}>CATEGORY</Text>
            <View style={styles.categoryGrid}>{taskCategories.map((item) => <Pressable key={item} accessibilityRole="radio" accessibilityState={{ selected: category === item }} onPress={() => setCategory(item)} style={[styles.categoryChip, category === item && styles.categorySelected]}><Text style={[styles.categoryText, category === item && styles.categoryTextSelected]}>{item}</Text></Pressable>)}</View>

            <Text style={styles.fieldLabel}>DUE DATE & TIME</Text>
            <View style={styles.dateRow}><TaskDateTimeField mode="date" value={dueAt} onChange={setDueAt} /><TaskDateTimeField mode="time" value={dueAt} onChange={setDueAt} /></View>

            <Text style={styles.fieldLabel}>PRIORITY</Text>
            <View style={styles.priorityRow}>{priorities.map((item) => <Pressable key={item} accessibilityRole="radio" accessibilityState={{ selected: priority === item }} onPress={() => setPriority(item)} style={[styles.priorityChip, priority === item && styles.prioritySelected, priority === item && { borderColor: priorityTone[item] }]}><View style={[styles.priorityDot, { backgroundColor: priorityTone[item] }]} /><Text style={[styles.priorityText, priority === item && { color: priorityTone[item] }]}>{item}</Text></Pressable>)}</View>

            <View style={styles.reminderCard}><View style={styles.reminderIcon}><BellRing color={colors.primary} size={17} /></View><View style={styles.reminderCopy}><Text style={styles.reminderTitle}>Reminder</Text><Text style={styles.reminderSubtitle}>Get a nudge before this task is due.</Text></View><Switch value={reminderEnabled} onValueChange={setReminderEnabled} trackColor={{ false: '#D8D5E1', true: '#C7BDF3' }} thumbColor={reminderEnabled ? colors.primary : '#FFFFFF'} accessibilityLabel="Set a reminder" /></View>
          </View>

          <PrimaryButton label={isEditing ? 'Save Changes' : 'Save Task'} icon={Check} onPress={saveTask} style={styles.saveButton} />
          <SecondaryButton label="Cancel" onPress={() => navigation.navigate(returnTo)} style={styles.cancelButton} />
        </ScrollView>
      </KeyboardAvoidingView>
      <Modal visible={saved} transparent animationType="fade" onRequestClose={() => { setSaved(false); navigation.navigate(returnTo); }}>
        <View style={styles.successOverlay}><View style={styles.successCard}><View style={styles.successIcon}><CheckCircle2 color={colors.success} size={25} /></View><Text style={styles.successTitle}>{isEditing ? 'Task updated' : 'Task saved'}</Text><Text style={styles.successCopy}>{isEditing ? 'Your changes are ready in the schedule.' : 'Your new task is ready in the schedule.'}</Text><PrimaryButton label={returnTo === 'Calendar' ? 'Back to Calendar' : 'Back to My Tasks'} onPress={() => { setSaved(false); navigation.navigate(returnTo); }} style={styles.successButton} /></View></View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background }, scroll: { flex: 1 }, content: { paddingHorizontal: spacing.lg, paddingTop: spacing.xs, paddingBottom: spacing.xxl },
  topBar: { minHeight: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm }, backButton: { width: 34, height: 34, borderRadius: radii.pill, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border }, topTitle: { ...typography.title, color: colors.text, fontSize: 14 }, topSpacer: { width: 34 },
  intro: { marginTop: spacing.lg, marginBottom: spacing.md }, eyebrow: { ...typography.label, color: colors.primary, fontSize: 9 }, heading: { ...typography.hero, color: colors.text, fontSize: 25, marginTop: 4 }, subtitle: { ...typography.body, color: colors.muted, marginTop: 3 },
  formCard: { padding: spacing.md, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, ...shadows.card }, fieldGap: { marginTop: spacing.md }, descriptionInput: { minHeight: 76, textAlignVertical: 'top' }, error: { ...typography.caption, color: colors.danger, marginTop: 5 },
  fieldLabel: { ...typography.label, color: colors.muted, fontSize: 9, marginTop: spacing.lg, marginBottom: spacing.sm }, categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }, categoryChip: { minWidth: 78, paddingHorizontal: spacing.sm, paddingVertical: 9, alignItems: 'center', backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border, borderRadius: radii.pill }, categorySelected: { backgroundColor: colors.primarySoft, borderColor: '#D8D1F3' }, categoryText: { ...typography.caption, color: colors.muted, fontWeight: '600' }, categoryTextSelected: { color: colors.primary },
  dateRow: { flexDirection: 'row', gap: spacing.sm }, priorityRow: { flexDirection: 'row', gap: spacing.sm }, priorityChip: { flex: 1, minHeight: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderWidth: 1, borderColor: colors.border, borderRadius: radii.md, backgroundColor: colors.white }, prioritySelected: { backgroundColor: colors.surfaceMuted }, priorityDot: { width: 6, height: 6, borderRadius: 3 }, priorityText: { ...typography.caption, color: colors.muted, fontWeight: '600' },
  reminderCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.lg, padding: spacing.sm, backgroundColor: '#F8F7FC', borderRadius: radii.md }, reminderIcon: { width: 34, height: 34, borderRadius: 12, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }, reminderCopy: { flex: 1 }, reminderTitle: { ...typography.body, color: colors.text, fontWeight: '700' }, reminderSubtitle: { ...typography.caption, color: colors.muted, fontSize: 10, marginTop: 2 },
  saveButton: { marginTop: spacing.lg }, cancelButton: { marginTop: spacing.sm },
  successOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.lg, backgroundColor: 'rgba(25,20,48,0.38)' }, successCard: { width: '100%', maxWidth: 340, padding: spacing.xl, alignItems: 'center', backgroundColor: colors.white, borderRadius: radii.xl, ...shadows.floating }, successIcon: { width: 52, height: 52, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.successSoft }, successTitle: { ...typography.heading, color: colors.text, marginTop: spacing.md }, successCopy: { ...typography.body, color: colors.muted, textAlign: 'center', marginTop: 4 }, successButton: { alignSelf: 'stretch', marginTop: spacing.lg },
});
