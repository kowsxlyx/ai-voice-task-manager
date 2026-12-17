import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { CheckCheck, ListTodo, Sparkles } from 'lucide-react-native';
import AppHeader from '../components/AppHeader';
import EmptyState from '../components/EmptyState';
import { colors, radii, shadows, spacing, typography } from '../constants/theme';
import useTasks from '../hooks/useTasks';

export default function InsightsScreen() {
  const { tasks } = useTasks();
  const completed = tasks.filter((task) => task.completed).length;
  const active = tasks.filter((task) => !task.completed).length;
  const weekDays = useMemo(() => {
    const start = new Date(); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(start); date.setDate(start.getDate() + index);
      return { date, label: date.toLocaleDateString([], { weekday: 'narrow' }), count: 0 };
    });
  }, []);
  const weeklyActivity = useMemo(() => {
    const start = new Date(weekDays[0].date); const end = new Date(weekDays[6].date); end.setHours(23, 59, 59, 999);
    const days = weekDays.map((day) => ({ ...day, count: 0 }));
    tasks.forEach((task) => {
      if (!task.dueAt) return;
      const due = new Date(task.dueAt);
      if (due < start || due > end || Number.isNaN(due.getTime())) return;
      const index = Math.floor((new Date(due.getFullYear(), due.getMonth(), due.getDate()) - start) / 86400000);
      if (days[index]) days[index].count += 1;
    });
    return days;
  }, [tasks, weekDays]);
  const maxCount = Math.max(1, ...weeklyActivity.map((day) => day.count));
  const stats = [
    { label: 'COMPLETED', value: String(completed), note: 'on this device', icon: CheckCheck, tint: colors.successSoft, color: colors.success },
    { label: 'IN PROGRESS', value: String(active), note: 'tasks to work on', icon: ListTodo, tint: colors.accentSoft, color: colors.accent },
  ];
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <AppHeader title="Your insights" subtitle="SMALL WINS ADD UP" />
      <View style={styles.intro}><Text style={styles.heading}>Your week, at a glance</Text><Text style={styles.caption}>A little reflection can change your rhythm.</Text></View>
      <View style={styles.stats}>{stats.map(({ label, value, note, icon: Icon, tint, color }) => <View key={label} style={styles.statCard}><View style={[styles.statIcon, { backgroundColor: tint }]}><Icon color={color} size={17} /></View><Text style={styles.statLabel}>{label}</Text><Text style={styles.statValue}>{value}</Text><Text style={styles.statNote}>{note}</Text></View>)}</View>
      <View style={styles.chartCard}>
        <View style={styles.chartHeading}><View><Text style={styles.chartTitle}>Weekly schedule</Text><Text style={styles.chartCaption}>Tasks due each day · completions are not time-stamped yet</Text></View><View style={styles.period}><Text style={styles.periodText}>THIS WEEK</Text></View></View>
        <View style={styles.chart}>{weeklyActivity.map((day, index) => <View key={day.date.toISOString()} style={styles.barColumn}><View style={styles.barTrack}><View style={[styles.bar, { height: day.count ? `${Math.max(8, (day.count / maxCount) * 100)}%` : '2%' }]} /></View><Text style={styles.barCount}>{day.count || ''}</Text><Text style={styles.day}>{day.label}</Text></View>)}</View>
      </View>
      <View style={styles.section}><View style={styles.sectionTitle}><Sparkles color={colors.primary} size={16} /><Text style={styles.sectionText}>A note for you</Text></View><EmptyState icon={Sparkles} title={tasks.length ? 'Keep your momentum steady' : 'Your focus story starts here'} description={tasks.length ? `${active} active task${active === 1 ? '' : 's'} remain. Choose one priority and give it a focused block.` : 'Add a task to see your weekly schedule and completion overview.'} /></View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background }, content: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.xxl },
  intro: { marginTop: spacing.xl, marginBottom: spacing.lg }, heading: { ...typography.heading, color: colors.text, fontSize: 23 }, caption: { ...typography.body, color: colors.muted, marginTop: 4 },
  stats: { flexDirection: 'row', gap: spacing.sm }, statCard: { flex: 1, backgroundColor: colors.white, borderColor: colors.border, borderWidth: 1, borderRadius: radii.lg, padding: spacing.md, ...shadows.card },
  statIcon: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
  statLabel: { ...typography.label, color: colors.muted, fontSize: 9 }, statValue: { ...typography.heading, color: colors.text, marginTop: 3 }, statNote: { ...typography.caption, color: colors.muted, marginTop: 2 },
  chartCard: { marginTop: spacing.md, padding: spacing.md, backgroundColor: colors.white, borderColor: colors.border, borderWidth: 1, borderRadius: radii.lg, ...shadows.card },
  chartHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, chartTitle: { ...typography.title, color: colors.text }, chartCaption: { ...typography.caption, color: colors.muted, marginTop: 2 },
  period: { paddingHorizontal: 8, paddingVertical: 6, borderRadius: radii.sm, backgroundColor: colors.surfaceMuted }, periodText: { ...typography.label, fontSize: 8, color: colors.muted },
  chart: { height: 138, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'stretch', marginTop: spacing.md, gap: spacing.xs },
  barColumn: { flex: 1, alignItems: 'center', gap: 3 }, barTrack: { flex: 1, width: '100%', justifyContent: 'flex-end', alignItems: 'center', backgroundColor: '#F7F6FA', borderRadius: 8, overflow: 'hidden' },
  bar: { width: 13, borderTopLeftRadius: 6, borderTopRightRadius: 6, backgroundColor: colors.primary }, barCount: { height: 12, ...typography.caption, color: colors.primary, fontSize: 8 }, day: { ...typography.caption, fontSize: 10, color: colors.muted },
  section: { marginTop: spacing.xl }, sectionTitle: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: spacing.md }, sectionText: { ...typography.title, color: colors.text },
});
