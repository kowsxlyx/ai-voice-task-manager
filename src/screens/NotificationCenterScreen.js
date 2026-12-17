import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { ArrowLeft, Bell, BellRing, CalendarDays, Check, CheckCheck, Clock3, Lightbulb, Trash2, Video, X } from 'lucide-react-native';
import AppHeader from '../components/AppHeader';
import PrimaryButton from '../components/PrimaryButton';
import SecondaryButton from '../components/SecondaryButton';
import TaskDateTimeField from '../components/TaskDateTimeField';
import useTasks from '../hooks/useTasks';
import useMeetings from '../hooks/useMeetings';
import useNotifications from '../hooks/useNotifications';
import useProfileSettings from '../hooks/useProfileSettings';
import { colors, radii, shadows, spacing, typography } from '../constants/theme';

const filters = [{ id: 'all', label: 'Notifications' }, { id: 'reminders', label: 'Reminders' }, { id: 'history', label: 'History' }];
const typeStyles = {
  reminder: { icon: BellRing, color: colors.primary, tint: colors.primarySoft, label: 'REMINDER' },
  overdue: { icon: Clock3, color: colors.danger, tint: colors.dangerSoft, label: 'OVERDUE ALERT' },
  meeting: { icon: Video, color: colors.accent, tint: colors.accentSoft, label: 'MEETING' },
  completion: { icon: CheckCheck, color: colors.success, tint: colors.successSoft, label: 'COMPLETED' },
  suggestion: { icon: Lightbulb, color: colors.warning, tint: colors.warningSoft, label: 'AI SUGGESTION' },
};

function formatWhen(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Time not set';
  const sameDay = date.toDateString() === new Date().toDateString();
  return `${sameDay ? 'Today' : date.toLocaleDateString([], { month: 'short', day: 'numeric' })} · ${date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
}
function defaultReminder(task) { const due = new Date(task.dueAt); return new Date(due.getTime() - 15 * 60 * 1000); }

function NotificationCard({ item, read, onOpen, onRead, onClear }) {
  const palette = typeStyles[item.type] || typeStyles.reminder;
  const Icon = palette.icon;
  return <View style={[styles.notificationCard, !read && styles.unreadCard]}>
    {!read ? <View style={styles.unreadBar} /> : null}
    <View style={[styles.notificationIcon, { backgroundColor: palette.tint }]}><Icon color={palette.color} size={17} /></View>
    <Pressable onPress={onOpen} style={styles.notificationCopy}>
      <View style={styles.notificationLabelRow}><Text style={[styles.notificationType, { color: palette.color }]}>{palette.label}</Text>{item.isSample ? <Text style={styles.sampleTag}>SAMPLE</Text> : null}<Text style={styles.when}>{formatWhen(item.createdAt)}</Text></View>
      <Text style={styles.notificationTitle}>{item.title}</Text><Text style={styles.notificationMessage}>{item.message}</Text>
      {item.taskTitle ? <Text style={styles.relatedText}>Related task · {item.taskTitle}</Text> : null}
    </Pressable>
    <View style={styles.cardActions}>{!read ? <Pressable accessibilityRole="button" accessibilityLabel="Mark as read" onPress={onRead} style={styles.miniAction}><Check color={colors.primary} size={15} /></Pressable> : null}<Pressable accessibilityRole="button" accessibilityLabel="Clear notification" onPress={onClear} style={styles.miniAction}><X color={colors.muted} size={15} /></Pressable></View>
  </View>;
}

export default function NotificationCenterScreen({ navigation }) {
  const { tasks, updateTask } = useTasks();
  const { meetings } = useMeetings();
  const { notifications, readIds, dismissedIds, markRead, archive, archiveMany } = useNotifications();
  const { preferences } = useProfileSettings();
  const [filter, setFilter] = useState('all');
  const [editingTask, setEditingTask] = useState(null);
  const [reminderDate, setReminderDate] = useState(new Date());

  const generated = useMemo(() => {
    const now = new Date();
    const taskAlerts = !preferences.notificationsEnabled || !preferences.taskReminders ? [] : tasks.flatMap((task) => {
      if (!task.dueAt) return [];
      const due = new Date(task.dueAt);
      if (Number.isNaN(due.getTime())) return [];
      const items = [];
      if (task.reminderEnabled && !task.completed && due >= now) {
        const remindAt = task.reminderAt || defaultReminder(task).toISOString();
        items.push({ id: `task-reminder-${task.id}`, type: 'reminder', title: 'Upcoming task reminder', message: `${task.title} is due ${formatWhen(task.dueAt)}. Reminder set for ${formatWhen(remindAt)}.`, createdAt: remindAt, taskId: task.id, taskTitle: task.title, isSample: false });
      }
      if (!task.completed && due < now) items.push({ id: `task-overdue-${task.id}`, type: 'overdue', title: 'Overdue task', message: `${task.title} passed its deadline ${formatWhen(task.dueAt)}.`, createdAt: task.dueAt, taskId: task.id, taskTitle: task.title, isSample: false });
      return items;
    });
    const meetingAlerts = !preferences.notificationsEnabled || !preferences.meetingReminders ? [] : meetings.filter((meeting) => meeting.date && new Date(meeting.date) >= now && ['scheduled', 'upcoming'].includes(meeting.status)).map((meeting) => ({
      id: `meeting-reminder-${meeting.id}`, type: 'meeting', title: 'Upcoming meeting', message: `${meeting.title} is scheduled for ${formatWhen(meeting.date)}.`, createdAt: meeting.date, meetingId: meeting.id, isSample: Boolean(meeting.isSample || meeting.source === 'sample'),
    }));
    return [...taskAlerts, ...meetingAlerts];
  }, [tasks, meetings, preferences.notificationsEnabled, preferences.taskReminders, preferences.meetingReminders]);
  const visibleStored = preferences.notificationsEnabled ? notifications.filter((item) => item.type === 'completion' ? preferences.completionAlerts : item.type === 'suggestion' ? preferences.productivitySuggestions : preferences.taskReminders) : [];
  const allItems = useMemo(() => [...visibleStored, ...generated].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)), [visibleStored, generated]);
  const activeItems = allItems.filter((item) => !dismissedIds.includes(item.id));
  const unreadCount = activeItems.filter((item) => !item.read && !readIds.includes(item.id)).length;
  const reminderTasks = tasks.filter((task) => !task.completed).sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt));
  const visibleItems = filter === 'history'
    ? allItems.filter((item) => dismissedIds.includes(item.id) || item.archived || item.read || readIds.includes(item.id))
    : filter === 'reminders'
      ? []
      : activeItems;

  const openNotification = (item) => {
    markRead(item.id);
    if (item.taskId) navigation.navigate('TaskForm', { taskId: item.taskId, formKey: Date.now(), returnTo: 'Notifications' });
    else if (item.meetingId) navigation.navigate('Meetings', { meetingId: item.meetingId });
  };
  const markEverythingRead = () => activeItems.filter((item) => !item.read).forEach((item) => markRead(item.id));
  const clearAll = () => archiveMany(activeItems.map((item) => item.id));
  const startReminderEdit = (task) => {
    const initial = task.reminderAt ? new Date(task.reminderAt) : defaultReminder(task);
    setReminderDate(initial); setEditingTask(task);
  };
  const saveReminder = () => {
    if (!editingTask) return;
    updateTask(editingTask.id, { reminderEnabled: true, reminderAt: reminderDate.toISOString() });
    setEditingTask(null);
  };
  const toggleReminder = (task, enabled) => {
    const reminderAt = task.reminderAt || defaultReminder(task).toISOString();
    updateTask(task.id, { reminderEnabled: enabled, reminderAt: enabled ? reminderAt : task.reminderAt });
  };
  const deleteReminder = (task) => updateTask(task.id, { reminderEnabled: false, reminderAt: null });

  return (
    <>
      <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.top}><Pressable accessibilityRole="button" accessibilityLabel="Back home" onPress={() => navigation.navigate('Home')} style={styles.back}><ArrowLeft color={colors.text} size={18} /></Pressable><AppHeader title="Notifications" subtitle="IN-APP CENTER" /><View style={styles.inAppPill}><View style={styles.inAppDot} /><Text style={styles.inAppText}>IN-APP</Text></View></View>
        <View style={styles.intro}><Text style={styles.heading}>Stay on top of your day.</Text><Text style={styles.subheading}>Reminders and activity, all in one place.</Text></View>
        <View style={styles.summaryRow}><View style={styles.summaryCard}><Text style={styles.summaryValue}>{unreadCount}</Text><Text style={styles.summaryLabel}>UNREAD</Text></View><View style={styles.summaryCard}><Text style={styles.summaryValue}>{reminderTasks.filter((task) => task.reminderEnabled).length}</Text><Text style={styles.summaryLabel}>ACTIVE REMINDERS</Text></View><View style={styles.summaryCard}><Text style={styles.summaryValue}>{tasks.filter((task) => !task.completed && new Date(task.dueAt) < new Date()).length}</Text><Text style={styles.summaryLabel}>OVERDUE</Text></View></View>
        <View style={styles.tabs}>{filters.map((item) => <Pressable key={item.id} accessibilityRole="tab" accessibilityState={{ selected: filter === item.id }} onPress={() => setFilter(item.id)} style={[styles.tab, filter === item.id && styles.tabActive]}><Text style={[styles.tabText, filter === item.id && styles.tabTextActive]}>{item.label}</Text>{item.id === 'all' && unreadCount ? <View style={styles.tabBadge}><Text style={styles.tabBadgeText}>{unreadCount}</Text></View> : null}</Pressable>)}</View>

        {filter === 'reminders' ? <>
          <View style={styles.sectionHeader}><View><Text style={styles.sectionTitle}>Reminder schedules</Text><Text style={styles.sectionHint}>Manage in-app reminders for your tasks.</Text></View></View>
          {reminderTasks.length ? <View style={styles.reminderList}>{reminderTasks.map((task) => <View key={task.id} style={styles.reminderCard}>
            <View style={styles.reminderIcon}><BellRing color={task.reminderEnabled ? colors.primary : colors.muted} size={17} /></View><Pressable onPress={() => navigation.navigate('TaskForm', { taskId: task.id, formKey: Date.now(), returnTo: 'Notifications' })} style={styles.reminderCopy}><Text numberOfLines={1} style={styles.reminderTitle}>{task.title}</Text><Text style={styles.reminderMeta}>Due {formatWhen(task.dueAt)}</Text><Text style={styles.reminderSchedule}>{task.reminderEnabled ? `Remind at ${formatWhen(task.reminderAt || defaultReminder(task))}` : 'Reminder is off'}</Text></Pressable>
            <View style={styles.reminderActions}><Switch value={Boolean(task.reminderEnabled)} onValueChange={(value) => toggleReminder(task, value)} trackColor={{ false: '#D8D5E1', true: '#C7BDF3' }} thumbColor={task.reminderEnabled ? colors.primary : '#FFFFFF'} accessibilityLabel={`Reminder for ${task.title}`} /><Pressable accessibilityRole="button" accessibilityLabel="Edit reminder time" onPress={() => startReminderEdit(task)} style={styles.miniAction}><Clock3 color={colors.primary} size={15} /></Pressable><Pressable accessibilityRole="button" accessibilityLabel="Delete reminder" onPress={() => deleteReminder(task)} style={styles.miniAction}><Trash2 color={colors.muted} size={15} /></Pressable></View>
          </View>)}</View> : <Text style={styles.emptyText}>No pending tasks have reminder schedules.</Text>}
        </> : <>
          <View style={styles.sectionHeader}><View><Text style={styles.sectionTitle}>{filter === 'history' ? 'Notification history' : 'Recent activity'}</Text><Text style={styles.sectionHint}>{filter === 'history' ? 'Read and cleared in-app items.' : 'These are shown inside the app only.'}</Text></View>{filter === 'all' ? <View style={styles.bulkActions}><Pressable onPress={markEverythingRead} style={styles.bulkButton}><Text style={styles.bulkText}>Mark all read</Text></Pressable><Pressable onPress={clearAll} style={styles.bulkButton}><Text style={styles.bulkText}>Clear all</Text></Pressable></View> : null}</View>
          {visibleItems.length ? <View style={styles.notificationList}>{visibleItems.map((item) => {
            const read = Boolean(item.read || readIds.includes(item.id));
            return <NotificationCard key={item.id} item={item} read={read} onOpen={() => openNotification(item)} onRead={() => markRead(item.id)} onClear={() => archive(item.id)} />;
          })}</View> : <View style={styles.emptyState}><View style={styles.emptyIcon}><Bell color={colors.primary} size={21} /></View><Text style={styles.emptyTitle}>{filter === 'history' ? 'No notification history yet' : 'You’re all caught up'}</Text><Text style={styles.emptyText}>{filter === 'history' ? 'Read or cleared items will appear here.' : 'New in-app reminders and activity will appear here.'}</Text></View>}
        </>}
        <View style={styles.notice}><Text style={styles.noticeText}>This center uses in-app activity only. Sample entries are labeled and do not trigger Android push notifications.</Text></View>
      </ScrollView>

      <Modal visible={Boolean(editingTask)} transparent animationType="slide" onRequestClose={() => setEditingTask(null)}>
        <View style={styles.modalBackdrop}><View style={styles.modalCard}><View style={styles.modalHeader}><View><Text style={styles.modalEyebrow}>REMINDER SCHEDULE</Text><Text style={styles.modalTitle}>Choose a time</Text></View><Pressable onPress={() => setEditingTask(null)} style={styles.closeButton}><X color={colors.muted} size={18} /></Pressable></View><Text numberOfLines={2} style={styles.modalTask}>{editingTask?.title}</Text><View style={styles.pickerRow}><TaskDateTimeField mode="date" value={reminderDate} onChange={setReminderDate} /><TaskDateTimeField mode="time" value={reminderDate} onChange={setReminderDate} /></View><Text style={styles.helperText}>The reminder stays in the app; Android scheduling is not enabled yet.</Text><PrimaryButton label="Save reminder" icon={Check} onPress={saveReminder} style={styles.saveButton} /><SecondaryButton label="Cancel" onPress={() => setEditingTask(null)} style={styles.cancelButton} /></View></View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background }, content: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.xxl },
  top: { flexDirection: 'row', alignItems: 'center', gap: 7 }, back: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 17, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border }, inAppPill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 8, paddingVertical: 6, backgroundColor: colors.successSoft, borderRadius: radii.pill }, inAppDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.success }, inAppText: { ...typography.label, color: colors.success, fontSize: 8 },
  intro: { marginTop: spacing.lg, marginBottom: spacing.md }, heading: { ...typography.hero, color: colors.text, fontSize: 24 }, subheading: { ...typography.body, color: colors.muted, marginTop: 4 }, summaryRow: { flexDirection: 'row', gap: 7 }, summaryCard: { flex: 1, minHeight: 68, padding: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: radii.md }, summaryValue: { ...typography.heading, color: colors.text, fontSize: 18 }, summaryLabel: { ...typography.label, color: colors.muted, fontSize: 7, letterSpacing: 0.2, marginTop: 2 },
  tabs: { flexDirection: 'row', gap: 5, marginTop: spacing.md, padding: 4, backgroundColor: colors.surfaceMuted, borderRadius: radii.md }, tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, paddingVertical: 9, borderRadius: radii.sm }, tabActive: { backgroundColor: colors.white, ...shadows.card }, tabText: { ...typography.caption, color: colors.muted, fontSize: 10 }, tabTextActive: { color: colors.primary, fontWeight: '700' }, tabBadge: { minWidth: 16, height: 16, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3, borderRadius: 8, backgroundColor: colors.danger }, tabBadgeText: { color: colors.white, fontSize: 8, fontWeight: '800' },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: spacing.lg, marginBottom: spacing.sm }, sectionTitle: { ...typography.heading, color: colors.text, fontSize: 17 }, sectionHint: { ...typography.caption, color: colors.muted, fontSize: 10, marginTop: 2 }, bulkActions: { flexDirection: 'row', gap: 5 }, bulkButton: { paddingHorizontal: 8, paddingVertical: 7, borderRadius: radii.sm, backgroundColor: colors.primarySoft }, bulkText: { ...typography.caption, color: colors.primary, fontSize: 9, fontWeight: '700' },
  notificationList: { gap: spacing.xs }, notificationCard: { position: 'relative', flexDirection: 'row', alignItems: 'flex-start', gap: 9, padding: spacing.sm, backgroundColor: colors.white, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.border, ...shadows.card }, unreadCard: { borderColor: '#D8D1F3' }, unreadBar: { position: 'absolute', top: 12, bottom: 12, left: 0, width: 3, borderTopRightRadius: 2, borderBottomRightRadius: 2, backgroundColor: colors.primary }, notificationIcon: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }, notificationCopy: { flex: 1, minWidth: 0 }, notificationLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 5, flexWrap: 'wrap' }, notificationType: { ...typography.label, fontSize: 8, letterSpacing: 0.25 }, sampleTag: { ...typography.label, color: colors.warning, fontSize: 7, backgroundColor: colors.warningSoft, paddingHorizontal: 5, paddingVertical: 2, borderRadius: 5 }, when: { ...typography.caption, color: colors.muted, fontSize: 8, marginLeft: 'auto' }, notificationTitle: { ...typography.title, color: colors.text, fontSize: 13, marginTop: 4 }, notificationMessage: { ...typography.caption, color: colors.muted, fontSize: 10, lineHeight: 16, marginTop: 2 }, relatedText: { ...typography.caption, color: colors.primary, fontSize: 9, marginTop: 5 }, cardActions: { alignItems: 'center', gap: 3 }, miniAction: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: colors.background },
  reminderList: { gap: spacing.xs }, reminderCard: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: spacing.sm, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg }, reminderIcon: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: colors.primarySoft }, reminderCopy: { flex: 1, minWidth: 0 }, reminderTitle: { ...typography.title, color: colors.text, fontSize: 12 }, reminderMeta: { ...typography.caption, color: colors.muted, fontSize: 9, marginTop: 2 }, reminderSchedule: { ...typography.caption, color: colors.primary, fontSize: 9, marginTop: 2 }, reminderActions: { alignItems: 'center', gap: 1 },
  emptyState: { alignItems: 'center', padding: spacing.xl, backgroundColor: colors.white, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.border }, emptyIcon: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 17, backgroundColor: colors.primarySoft }, emptyTitle: { ...typography.title, color: colors.text, marginTop: spacing.sm }, emptyText: { ...typography.caption, color: colors.muted, textAlign: 'center', marginTop: 3 },
  notice: { marginTop: spacing.lg, padding: spacing.sm, borderRadius: radii.md, backgroundColor: colors.surfaceMuted }, noticeText: { ...typography.caption, color: colors.muted, fontSize: 9, textAlign: 'center' },
  modalBackdrop: { flex: 1, justifyContent: 'center', padding: spacing.lg, backgroundColor: 'rgba(25,20,48,0.42)' }, modalCard: { padding: spacing.md, borderRadius: radii.xl, backgroundColor: colors.background, ...shadows.floating }, modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, modalEyebrow: { ...typography.label, color: colors.primary, fontSize: 8 }, modalTitle: { ...typography.heading, color: colors.text, fontSize: 18 }, closeButton: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 16, backgroundColor: colors.white }, modalTask: { ...typography.body, color: colors.muted, marginTop: spacing.sm }, pickerRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md }, helperText: { ...typography.caption, color: colors.muted, fontSize: 9, marginTop: spacing.sm }, saveButton: { marginTop: spacing.md }, cancelButton: { marginTop: spacing.xs },
});
