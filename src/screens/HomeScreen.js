import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ArrowRight, Bell, Check, Mic2, Sparkles } from 'lucide-react-native';
import AppHeader from '../components/AppHeader';
import PrimaryButton from '../components/PrimaryButton';
import SecondaryButton from '../components/SecondaryButton';
import TaskCard from '../components/TaskCard';
import { tasks } from '../constants/mockData';
import { colors, radii, shadows, spacing, typography } from '../constants/theme';

export default function HomeScreen({ navigation }) {
  const completed = tasks.filter((task) => task.completed).length;
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <AppHeader title="aiva" subtitle="YOUR PERSONAL ASSISTANT" icon={Bell} />
      <View style={styles.greeting}>
        <Text style={styles.date}>YOUR DAY AT A GLANCE</Text>
        <Text style={styles.headline}>Good morning, Maya <Text style={styles.wave}>✦</Text></Text>
        <Text style={styles.subheading}>A fresh day to make progress.</Text>
      </View>
      <View style={styles.voiceCard}>
        <View style={styles.voiceDecor} />
        <View style={styles.voiceTopline}>
          <View style={styles.micBadge}><Mic2 color={colors.white} size={18} /></View>
          <View style={styles.aiLabel}><Sparkles color="#D9D1FF" size={12} /><Text style={styles.aiLabelText}>AI QUICK CAPTURE</Text></View>
        </View>
        <Text style={styles.voiceTitle}>Have a task in mind?</Text>
        <Text style={styles.voiceCopy}>Just say it. We’ll help organize your day.</Text>
        <PrimaryButton label="Start voice capture" icon={Mic2} onPress={() => {}} tone="light" style={styles.voiceButton} />
      </View>
      <View style={styles.progressCard}>
        <View style={styles.progressTop}>
          <View><Text style={styles.cardEyebrow}>DAILY PROGRESS</Text><Text style={styles.progressTitle}>You’re on a roll</Text></View>
          <View style={styles.progressIcon}><Check color={colors.success} size={18} strokeWidth={2.5} /></View>
        </View>
        <View style={styles.progressBottom}>
          <View style={styles.track}><View style={[styles.fill, { width: `${Math.round((completed / tasks.length) * 100)}%` }]} /></View>
          <Text style={styles.progressCount}><Text style={styles.progressStrong}>{completed}</Text>/{tasks.length}</Text>
        </View>
        <Text style={styles.progressHint}>Tasks completed today</Text>
      </View>
      <View style={styles.sectionHeader}>
        <View><Text style={styles.sectionTitle}>Today’s focus</Text><Text style={styles.sectionCaption}>A little progress goes a long way</Text></View>
        <SecondaryButton label="See all" icon={ArrowRight} onPress={() => navigation.navigate('Tasks')} compact />
      </View>
      <View style={styles.taskList}>{tasks.slice(0, 2).map((task) => <TaskCard key={task.id} task={task} />)}</View>
      <View style={styles.bottomNote}><Sparkles color={colors.primary} size={15} /><Text style={styles.bottomNoteText}>You’ve got this. One thing at a time.</Text></View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background }, content: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.xxl },
  greeting: { marginTop: spacing.xl, marginBottom: spacing.lg }, date: { ...typography.label, color: colors.muted, marginBottom: spacing.xs },
  headline: { ...typography.hero, color: colors.text }, wave: { color: colors.warning, fontSize: 24 },
  subheading: { ...typography.body, color: colors.muted, marginTop: spacing.xs },
  voiceCard: { overflow: 'hidden', borderRadius: radii.xl, backgroundColor: colors.primaryDark, padding: spacing.lg, ...shadows.floating },
  voiceDecor: { position: 'absolute', right: -56, top: -76, width: 210, height: 210, borderRadius: 105, borderWidth: 1, borderColor: 'rgba(255,255,255,0.09)', backgroundColor: 'rgba(255,255,255,0.035)' },
  voiceTopline: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg },
  micBadge: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.14)' },
  aiLabel: { flexDirection: 'row', gap: 6, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 10, paddingVertical: 7, borderRadius: radii.pill },
  aiLabelText: { ...typography.label, color: '#E9E5FF', fontSize: 9 }, voiceTitle: { ...typography.heading, color: colors.white, marginBottom: 4 },
  voiceCopy: { ...typography.body, color: '#D2CDE9', marginBottom: spacing.lg }, voiceButton: { backgroundColor: colors.white, alignSelf: 'flex-start', minHeight: 44 },
  progressCard: { marginTop: spacing.md, backgroundColor: colors.white, borderColor: colors.border, borderWidth: 1, borderRadius: radii.lg, padding: spacing.md, ...shadows.card },
  progressTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, cardEyebrow: { ...typography.label, color: colors.muted, fontSize: 9 },
  progressTitle: { ...typography.title, color: colors.text, marginTop: 3 }, progressIcon: { height: 36, width: 36, borderRadius: 12, backgroundColor: colors.successSoft, alignItems: 'center', justifyContent: 'center' },
  progressBottom: { flexDirection: 'row', gap: spacing.md, alignItems: 'center', marginTop: spacing.md },
  track: { flex: 1, height: 7, borderRadius: radii.pill, backgroundColor: colors.surfaceMuted, overflow: 'hidden' }, fill: { height: '100%', borderRadius: radii.pill, backgroundColor: colors.success },
  progressCount: { color: colors.muted, fontSize: 12, fontWeight: '600' }, progressStrong: { color: colors.text, fontWeight: '700' },
  progressHint: { ...typography.caption, color: colors.muted, marginTop: 6 },
  sectionHeader: { marginTop: spacing.xl, marginBottom: spacing.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { ...typography.heading, color: colors.text, fontSize: 19 }, sectionCaption: { ...typography.caption, color: colors.muted, marginTop: 2 },
  taskList: { gap: spacing.sm }, bottomNote: { marginTop: spacing.lg, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  bottomNoteText: { ...typography.caption, color: colors.muted },
});
