import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ArrowRight, CalendarDays, Check, ChevronLeft, ChevronRight, Clock3, Plus, Video } from 'lucide-react-native';
import AppHeader from '../components/AppHeader';
import PrimaryButton from '../components/PrimaryButton';
import SecondaryButton from '../components/SecondaryButton';
import PriorityBadge from '../components/PriorityBadge';
import useTasks from '../hooks/useTasks';
import useMeetings from '../hooks/useMeetings';
import { colors, radii, shadows, spacing, typography } from '../constants/theme';
import { addDays, dateKey, formatDate, formatTime, monthGrid, shiftPeriod, startOfWeek } from '../utils/calendarUtils';

const weekDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const priorityColors = { High: colors.danger, Medium: colors.warning, Low: colors.success };
const views = [{ id: 'month', label: 'Month' }, { id: 'week', label: 'Week' }, { id: 'day', label: 'Day' }];

function CalendarEvent({ event, onToggle, onEdit, onMeeting }) {
  if (event.kind === 'meeting') {
    return <Pressable onPress={() => onMeeting(event.meeting.id)} style={({ pressed }) => [styles.eventCard, styles.meetingEvent, pressed && styles.pressed]}>
      <View style={[styles.eventRail, { backgroundColor: colors.accent }]} /><View style={styles.eventIcon}><Video color={colors.accent} size={16} /></View>
      <View style={styles.eventCopy}><Text style={styles.eventTitle}>{event.meeting.title}</Text><Text style={styles.eventSub}>{event.meeting.status === 'summary' ? 'Meeting summary' : 'Saved recording'} · {event.meeting.isSample ? 'Sample' : 'Meeting'}</Text><View style={styles.eventMeta}><Clock3 color={colors.muted} size={12} /><Text style={styles.eventMetaText}>{formatTime(event.date)}</Text></View></View><ArrowRight color={colors.muted} size={16} />
    </Pressable>;
  }
  const task = event.task;
  const taskStatus = task.completed ? 'Completed' : event.date < new Date() ? 'Overdue' : 'Pending';
  return <View style={[styles.eventCard, task.completed && styles.completedCard]}>
    <View style={[styles.eventRail, { backgroundColor: priorityColors[task.priority] || colors.muted }]} />
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: Boolean(task.completed) }} accessibilityLabel={`${task.completed ? 'Mark pending' : 'Complete'} ${task.title}`} onPress={() => onToggle(task.id)} style={[styles.checkbox, task.completed && styles.checkboxDone]}>{task.completed ? <Check color={colors.white} size={13} strokeWidth={3} /> : null}</Pressable>
    <Pressable onPress={() => onEdit(task.id)} style={styles.eventCopy}><Text numberOfLines={2} style={[styles.eventTitle, task.completed && styles.completedTitle, taskStatus === 'Overdue' && styles.overdueTitle]}>{task.title}</Text><Text style={[styles.eventSub, taskStatus === 'Overdue' && styles.overdueText]}>{task.category || 'Task'} · {taskStatus}</Text><View style={styles.eventMeta}><Clock3 color={colors.muted} size={12} /><Text style={styles.eventMetaText}>{formatTime(event.date)}</Text><PriorityBadge priority={task.priority} /></View></Pressable>
  </View>;
}

export default function CalendarScreen({ navigation }) {
  const { tasks, toggleTask } = useTasks();
  const { meetings } = useMeetings();
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [visibleDate, setVisibleDate] = useState(() => new Date());
  const [view, setView] = useState('month');
  const today = new Date();
  const todayKey = dateKey(today);
  const selectedKey = dateKey(selectedDate);

  const events = useMemo(() => [
    ...tasks.filter((task) => task.dueAt).map((task) => ({ kind: 'task', id: `task-${task.id}`, date: new Date(task.dueAt), task })),
    ...meetings.filter((meeting) => meeting.date).map((meeting) => ({ kind: 'meeting', id: `meeting-${meeting.id}`, date: new Date(meeting.date), meeting })),
  ].filter((event) => !Number.isNaN(event.date.getTime())).sort((a, b) => a.date - b.date), [tasks, meetings]);
  const eventsByDate = useMemo(() => events.reduce((map, event) => {
    const key = dateKey(event.date);
    map[key] = [...(map[key] || []), event];
    return map;
  }, {}), [events]);
  const selectedEvents = eventsByDate[selectedKey] || [];
  const selectedTasks = selectedEvents.filter((event) => event.kind === 'task');
  const selectedCompleted = selectedTasks.filter((event) => event.task.completed).length;
  const selectedPending = selectedTasks.length - selectedCompleted;
  const upcomingEvents = events.filter((event) => event.date >= today && (event.kind !== 'task' || !event.task.completed)).slice(0, 4);

  const selectDate = (date) => { setSelectedDate(date); if (date.getMonth() !== visibleDate.getMonth() || date.getFullYear() !== visibleDate.getFullYear()) setVisibleDate(date); };
  const movePeriod = (amount) => {
    const next = shiftPeriod(visibleDate, view, amount);
    setVisibleDate(next);
    if (view === 'day') setSelectedDate(next);
    else if (view === 'week') setSelectedDate(addDays(selectedDate, amount * 7));
    else {
      const year = next.getFullYear(); const month = next.getMonth();
      const day = Math.min(selectedDate.getDate(), new Date(year, month + 1, 0).getDate());
      setSelectedDate(new Date(year, month, day));
    }
  };
  const goToday = () => { const current = new Date(); setVisibleDate(current); setSelectedDate(current); };
  const addTask = () => {
    const due = new Date(selectedDate); due.setHours(9, 0, 0, 0);
    navigation.navigate('TaskForm', { formKey: Date.now(), initialDueAt: due.toISOString(), returnTo: 'Calendar' });
  };
  const editTask = (id) => navigation.navigate('TaskForm', { taskId: id, formKey: Date.now(), returnTo: 'Calendar' });
  const openMeeting = (id) => navigation.navigate('Meetings', { meetingId: id });

  const periodLabel = view === 'month'
    ? visibleDate.toLocaleDateString([], { month: 'long', year: 'numeric' })
    : view === 'week'
      ? `${formatDate(startOfWeek(selectedDate), { month: 'short', day: 'numeric' })} – ${formatDate(addDays(startOfWeek(selectedDate), 6), { month: 'short', day: 'numeric', year: 'numeric' })}`
      : formatDate(selectedDate, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  const displayedDates = view === 'month' ? monthGrid(visibleDate) : view === 'week' ? Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(selectedDate), i)) : [selectedDate];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <AppHeader title="Calendar" subtitle="YOUR SCHEDULE" />
      <View style={styles.intro}><Text style={styles.heading}>Plan your time.</Text><Text style={styles.subheading}>Tasks and meetings, together in one view.</Text></View>
      <View style={styles.viewSwitch}>{views.map((item) => <Pressable key={item.id} accessibilityRole="tab" accessibilityState={{ selected: view === item.id }} onPress={() => { setView(item.id); setVisibleDate(selectedDate); }} style={[styles.viewTab, view === item.id && styles.viewTabActive]}><Text style={[styles.viewTabText, view === item.id && styles.viewTabTextActive]}>{item.label}</Text></Pressable>)}</View>

      <View style={styles.calendarCard}>
        <View style={styles.monthHeader}><Pressable accessibilityRole="button" accessibilityLabel="Previous period" onPress={() => movePeriod(-1)} style={styles.arrowButton}><ChevronLeft color={colors.text} size={19} /></Pressable><Text style={styles.monthTitle}>{periodLabel}</Text><Pressable accessibilityRole="button" accessibilityLabel="Next period" onPress={() => movePeriod(1)} style={styles.arrowButton}><ChevronRight color={colors.text} size={19} /></Pressable><Pressable onPress={goToday} style={styles.todayButton}><Text style={styles.todayText}>Today</Text></Pressable></View>
        {view === 'month' ? <View style={styles.monthGrid}>
          {weekDays.map((day, index) => <Text key={`${day}-${index}`} style={styles.weekday}>{day}</Text>)}
          {displayedDates.map((date, index) => {
            const key = dateKey(date); const dayEvents = eventsByDate[key] || []; const dayTasks = dayEvents.filter((event) => event.kind === 'task');
            const prioritiesOnDay = [...new Set(dayTasks.map((event) => event.task.priority).filter(Boolean))].slice(0, 3);
            const isToday = key === todayKey; const isSelected = key === selectedKey; const inMonth = date.getMonth() === visibleDate.getMonth();
            return <Pressable key={`${key}-${index}`} accessibilityRole="button" accessibilityLabel={`${formatDate(date, { weekday: 'long', month: 'long', day: 'numeric' })}, ${dayTasks.length} tasks and ${dayEvents.length - dayTasks.length} meetings`} onPress={() => selectDate(date)} style={[styles.dayCell, !inMonth && styles.outsideMonth, isSelected && styles.selectedDay]}>
              <View style={[styles.dateNumber, isToday && styles.todayNumber]}><Text style={[styles.dateText, !inMonth && styles.outsideText, isToday && styles.todayNumberText]}>{date.getDate()}</Text></View>
              {dayTasks.length > 1 ? <View style={styles.deadlineCount}><Text style={styles.deadlineCountText}>{dayTasks.length}</Text></View> : null}
              <View style={styles.markerRow}>{prioritiesOnDay.map((priority) => <View key={priority} style={[styles.marker, { backgroundColor: priorityColors[priority] || colors.muted }]} />)}{dayEvents.some((event) => event.kind === 'meeting') ? <View style={[styles.marker, { backgroundColor: colors.accent }]} /> : null}</View>
            </Pressable>;
          })}
        </View> : view === 'week' ? <View style={styles.weekGrid}>{displayedDates.map((date) => <DateChip key={dateKey(date)} date={date} selectedKey={selectedKey} todayKey={todayKey} eventCount={(eventsByDate[dateKey(date)] || []).length} onPress={selectDate} />)}</View> : <View style={styles.dayFocus}><View style={styles.dayFocusDate}><View style={styles.dayFocusNumber}><Text style={styles.dayFocusNumberText}>{selectedDate.getDate()}</Text></View><View><Text style={styles.dayFocusLabel}>{formatDate(selectedDate, { weekday: 'long' })}</Text><Text style={styles.dayFocusMonth}>{formatDate(selectedDate, { month: 'long', year: 'numeric' })}</Text></View></View><Text style={styles.dayFocusCount}>{selectedEvents.length} scheduled item{selectedEvents.length === 1 ? '' : 's'}</Text></View>}
        <View style={styles.legend}><LegendDot color={colors.danger} label="High" /><LegendDot color={colors.warning} label="Medium" /><LegendDot color={colors.success} label="Low" /><LegendDot color={colors.accent} label="Meeting" /></View>
      </View>

      <View style={styles.agendaHeader}><View><Text style={styles.agendaTitle}>Daily agenda</Text><Text style={styles.agendaCaption}>{formatDate(selectedDate, { weekday: 'long', month: 'short', day: 'numeric' })}</Text></View><Pressable onPress={addTask} style={styles.addButton}><Plus color={colors.white} size={15} /><Text style={styles.addText}>Add task</Text></Pressable></View>
      {selectedTasks.length ? <View style={styles.taskSummary}><Text style={styles.taskSummaryText}>{selectedPending} pending</Text><View style={styles.summaryDivider} /><Text style={styles.taskSummaryText}>{selectedCompleted} completed</Text></View> : null}
      {selectedEvents.length ? <View style={styles.eventList}>{selectedEvents.map((event) => <CalendarEvent key={event.id} event={event} onToggle={toggleTask} onEdit={editTask} onMeeting={openMeeting} />)}</View> : <View style={styles.emptyAgenda}><CalendarDays color={colors.primary} size={20} /><Text style={styles.emptyTitle}>Nothing scheduled</Text><Text style={styles.emptyCopy}>Add a task for {formatDate(selectedDate, { month: 'short', day: 'numeric' })} or choose another date.</Text><SecondaryButton label="Add a task" icon={Plus} onPress={addTask} style={styles.emptyAdd} /></View>}

      <View style={styles.upcomingHeader}><View><Text style={styles.agendaTitle}>Upcoming events</Text><Text style={styles.agendaCaption}>Your next tasks and meetings</Text></View></View>
      {upcomingEvents.length ? <View style={styles.eventList}>{upcomingEvents.map((event) => <CalendarEvent key={`upcoming-${event.id}`} event={event} onToggle={toggleTask} onEdit={editTask} onMeeting={openMeeting} />)}</View> : <Text style={styles.noUpcoming}>No upcoming deadlines or meetings in your current schedule.</Text>}
      <View style={styles.footer}><Text style={styles.footerText}>Calendar is synced with My Tasks and saved meetings.</Text></View>
    </ScrollView>
  );
}

function DateChip({ date, selectedKey, todayKey, eventCount, onPress }) {
  const key = dateKey(date); const selected = key === selectedKey; const today = key === todayKey;
  return <Pressable onPress={() => onPress(date)} style={[styles.weekChip, selected && styles.weekChipSelected]}><Text style={[styles.weekChipDay, selected && styles.weekChipTextSelected]}>{weekDays[date.getDay()]}</Text><View style={[styles.weekChipNumber, today && styles.weekChipToday, selected && styles.weekChipNumberSelected]}><Text style={[styles.weekChipNumberText, selected && styles.weekChipTextSelected, today && !selected && styles.todayNumberText]}>{date.getDate()}</Text></View><View style={styles.weekChipDots}>{eventCount ? <View style={[styles.marker, { backgroundColor: selected ? colors.white : colors.primary }]} /> : null}</View></Pressable>;
}

function LegendDot({ color, label }) { return <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: color }]} /><Text style={styles.legendText}>{label}</Text></View>; }

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background }, content: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.xxl },
  intro: { marginTop: spacing.lg, marginBottom: spacing.md }, heading: { ...typography.hero, color: colors.text, fontSize: 25 }, subheading: { ...typography.body, color: colors.muted, marginTop: 4 },
  viewSwitch: { flexDirection: 'row', gap: 4, padding: 4, marginBottom: spacing.md, backgroundColor: colors.surfaceMuted, borderRadius: radii.md }, viewTab: { flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: radii.sm }, viewTabActive: { backgroundColor: colors.white, ...shadows.card }, viewTabText: { ...typography.caption, color: colors.muted, fontSize: 11 }, viewTabTextActive: { color: colors.primary, fontWeight: '700' },
  calendarCard: { padding: spacing.sm, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, ...shadows.card }, monthHeader: { minHeight: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 3, marginBottom: spacing.xs }, arrowButton: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: radii.pill, backgroundColor: colors.background }, monthTitle: { flex: 1, textAlign: 'center', ...typography.title, color: colors.text, fontSize: 14 }, todayButton: { paddingHorizontal: 9, paddingVertical: 6, borderRadius: radii.sm, backgroundColor: colors.primarySoft }, todayText: { ...typography.caption, color: colors.primary, fontWeight: '700', fontSize: 10 },
  monthGrid: { flexDirection: 'row', flexWrap: 'wrap' }, weekday: { width: `${100 / 7}%`, textAlign: 'center', paddingVertical: 7, ...typography.label, color: colors.muted, fontSize: 9 }, dayCell: { width: `${100 / 7}%`, height: 48, alignItems: 'center', justifyContent: 'flex-start', paddingTop: 2, borderRadius: 10, position: 'relative' }, selectedDay: { backgroundColor: colors.primarySoft }, outsideMonth: { opacity: 0.4 }, dateNumber: { width: 26, height: 26, alignItems: 'center', justifyContent: 'center', borderRadius: 13 }, todayNumber: { backgroundColor: colors.primary }, dateText: { ...typography.caption, color: colors.text, fontSize: 11 }, todayNumberText: { color: colors.white, fontWeight: '700' }, outsideText: { color: colors.muted }, deadlineCount: { position: 'absolute', top: 0, right: 2, minWidth: 13, height: 13, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2, borderRadius: 7, backgroundColor: colors.danger }, deadlineCountText: { color: colors.white, fontSize: 8, fontWeight: '700' }, markerRow: { minHeight: 6, flexDirection: 'row', gap: 3, alignItems: 'center', justifyContent: 'center' }, marker: { width: 5, height: 5, borderRadius: 3 },
  weekGrid: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.md }, weekChip: { flex: 1, minHeight: 73, alignItems: 'center', justifyContent: 'center', gap: 4, borderRadius: radii.md }, weekChipSelected: { backgroundColor: colors.primary }, weekChipDay: { ...typography.label, color: colors.muted, fontSize: 8 }, weekChipNumber: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center', borderRadius: 14 }, weekChipToday: { backgroundColor: colors.primarySoft }, weekChipNumberSelected: { backgroundColor: 'rgba(255,255,255,0.16)' }, weekChipNumberText: { ...typography.caption, color: colors.text, fontSize: 11, fontWeight: '600' }, weekChipTextSelected: { color: colors.white }, weekChipDots: { height: 7 },
  dayFocus: { minHeight: 83, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.sm }, dayFocusDate: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm }, dayFocusNumber: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 17, backgroundColor: colors.primarySoft }, dayFocusNumberText: { ...typography.heading, color: colors.primary }, dayFocusLabel: { ...typography.title, color: colors.text }, dayFocusMonth: { ...typography.caption, color: colors.muted, marginTop: 2 }, dayFocusCount: { ...typography.caption, color: colors.muted },
  legend: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 12, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.sm, marginTop: spacing.xs }, legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 }, legendDot: { width: 6, height: 6, borderRadius: 3 }, legendText: { ...typography.caption, color: colors.muted, fontSize: 9 },
  agendaHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.xl, marginBottom: spacing.sm }, agendaTitle: { ...typography.heading, color: colors.text, fontSize: 18 }, agendaCaption: { ...typography.caption, color: colors.muted, marginTop: 2 }, addButton: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 11, paddingVertical: 9, backgroundColor: colors.primary, borderRadius: radii.md }, addText: { ...typography.caption, color: colors.white, fontWeight: '700', fontSize: 10 }, taskSummary: { flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'flex-start', marginBottom: spacing.sm, paddingHorizontal: 10, paddingVertical: 6, backgroundColor: colors.surfaceMuted, borderRadius: radii.pill }, taskSummaryText: { ...typography.caption, color: colors.muted, fontSize: 10 }, summaryDivider: { width: 1, height: 12, backgroundColor: colors.border },
  eventList: { gap: spacing.xs }, eventCard: { minHeight: 74, flexDirection: 'row', alignItems: 'center', gap: 10, padding: spacing.sm, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: radii.md, overflow: 'hidden' }, pressed: { opacity: 0.85 }, eventRail: { width: 3, alignSelf: 'stretch', borderRadius: 2 }, meetingEvent: { borderColor: '#E3E9FF' }, eventIcon: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 11, backgroundColor: colors.accentSoft }, checkbox: { width: 20, height: 20, alignItems: 'center', justifyContent: 'center', borderRadius: 7, borderWidth: 1.5, borderColor: '#C8C4D4', backgroundColor: colors.white }, checkboxDone: { borderColor: colors.success, backgroundColor: colors.success }, eventCopy: { flex: 1, minWidth: 0, paddingVertical: 2 }, eventTitle: { ...typography.title, color: colors.text, fontSize: 13 }, eventSub: { ...typography.caption, color: colors.muted, fontSize: 10, marginTop: 2 }, overdueTitle: { color: colors.danger }, overdueText: { color: colors.danger }, eventMeta: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 5 }, eventMetaText: { ...typography.caption, color: colors.muted, fontSize: 9 }, completedCard: { backgroundColor: '#FBFAFD' }, completedTitle: { color: colors.muted, textDecorationLine: 'line-through' },
  emptyAgenda: { alignItems: 'center', padding: spacing.lg, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg }, emptyTitle: { ...typography.title, color: colors.text, marginTop: 8 }, emptyCopy: { ...typography.caption, color: colors.muted, textAlign: 'center', marginTop: 3 }, emptyAdd: { minHeight: 38, alignSelf: 'stretch', marginTop: spacing.sm }, upcomingHeader: { marginTop: spacing.xl, marginBottom: spacing.sm }, noUpcoming: { ...typography.caption, color: colors.muted, padding: spacing.md, backgroundColor: colors.white, borderRadius: radii.md }, footer: { marginTop: spacing.lg, alignItems: 'center' }, footerText: { ...typography.caption, color: colors.muted, fontSize: 9 },
});
