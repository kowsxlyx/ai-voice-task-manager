import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { BarChart3, CheckCheck, Flame, Sparkles } from 'lucide-react-native';
import AppHeader from '../components/AppHeader';
import EmptyState from '../components/EmptyState';
import { colors, radii, shadows, spacing, typography } from '../constants/theme';

const stats = [
  { label: 'COMPLETED', value: '18', note: 'this week', icon: CheckCheck, tint: colors.successSoft, color: colors.success },
  { label: 'BEST STREAK', value: '5 days', note: 'keep it going', icon: Flame, tint: colors.warningSoft, color: colors.warning },
];

export default function InsightsScreen() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <AppHeader title="Your insights" subtitle="SMALL WINS ADD UP" icon={BarChart3} actionLabel="Insights options" />
      <View style={styles.intro}><Text style={styles.heading}>Your week, at a glance</Text><Text style={styles.caption}>A little reflection can change your rhythm.</Text></View>
      <View style={styles.stats}>{stats.map(({ label, value, note, icon: Icon, tint, color }) => <View key={label} style={styles.statCard}><View style={[styles.statIcon, { backgroundColor: tint }]}><Icon color={color} size={17} /></View><Text style={styles.statLabel}>{label}</Text><Text style={styles.statValue}>{value}</Text><Text style={styles.statNote}>{note}</Text></View>)}</View>
      <View style={styles.chartCard}>
        <View style={styles.chartHeading}><View><Text style={styles.chartTitle}>Weekly activity</Text><Text style={styles.chartCaption}>Tasks completed each day</Text></View><View style={styles.period}><Text style={styles.periodText}>THIS WEEK</Text></View></View>
        <View style={styles.chart}>{[3, 5, 2, 6, 4, 2, 1].map((height, index) => <View key={index} style={styles.barColumn}><View style={styles.barTrack}><View style={[styles.bar, { height: `${height * 13}%`, opacity: index === 3 ? 1 : 0.52 }]} /></View><Text style={[styles.day, index === 3 && styles.activeDay]}>{['M', 'T', 'W', 'T', 'F', 'S', 'S'][index]}</Text></View>)}</View>
      </View>
      <View style={styles.section}><View style={styles.sectionTitle}><Sparkles color={colors.primary} size={16} /><Text style={styles.sectionText}>A note for you</Text></View><EmptyState icon={Sparkles} title="Your focus story is coming together" description="Keep adding and completing tasks to see thoughtful patterns in your week." /></View>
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
  chart: { height: 125, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'stretch', marginTop: spacing.md, gap: spacing.sm },
  barColumn: { flex: 1, alignItems: 'center' }, barTrack: { flex: 1, width: '100%', justifyContent: 'flex-end', alignItems: 'center', backgroundColor: '#F7F6FA', borderRadius: 8, overflow: 'hidden' },
  bar: { width: 13, borderTopLeftRadius: 6, borderTopRightRadius: 6, backgroundColor: colors.primary }, day: { ...typography.caption, fontSize: 10, color: colors.muted, marginTop: 7 }, activeDay: { color: colors.primary, fontWeight: '700' },
  section: { marginTop: spacing.xl }, sectionTitle: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: spacing.md }, sectionText: { ...typography.title, color: colors.text },
});
