import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Bell, ChevronRight, CircleHelp, LogOut, Mic2, ShieldCheck, UserRound } from 'lucide-react-native';
import AppHeader from '../components/AppHeader';
import SecondaryButton from '../components/SecondaryButton';
import { colors, radii, shadows, spacing, typography } from '../constants/theme';

const settings = [
  { label: 'Voice preferences', detail: 'Choose how Aiva listens', icon: Mic2 },
  { label: 'Notifications', detail: 'Reminders and daily briefings', icon: Bell },
  { label: 'Privacy and data', detail: 'Your information, your choice', icon: ShieldCheck },
  { label: 'Help and support', detail: 'We’re here to help', icon: CircleHelp },
];

export default function ProfileScreen() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <AppHeader title="Your profile" subtitle="MAKE IT YOURS" icon={UserRound} actionLabel="Profile options" />
      <View style={styles.intro}><Text style={styles.heading}>Profile</Text><Text style={styles.caption}>Your personal space and preferences.</Text></View>
      <View style={styles.profileCard}>
        <View style={styles.avatar}><Text style={styles.avatarText}>M</Text></View>
        <View style={styles.profileCopy}><Text style={styles.name}>Maya Chen</Text><Text style={styles.email}>maya.chen@example.com</Text></View>
        <View style={styles.proBadge}><Text style={styles.proText}>PRO</Text></View>
      </View>
      <Text style={styles.sectionLabel}>PREFERENCES</Text>
      <View style={styles.settingsCard}>{settings.map(({ label, detail, icon: Icon }, index) => <View key={label}><View style={styles.row}><View style={styles.rowIcon}><Icon color={colors.primary} size={17} /></View><View style={styles.rowCopy}><Text style={styles.rowTitle}>{label}</Text><Text style={styles.rowDetail}>{detail}</Text></View><ChevronRight color="#AAA7B5" size={17} /></View>{index < settings.length - 1 ? <View style={styles.divider} /> : null}</View>)}</View>
      <View style={styles.support}><Text style={styles.supportTitle}>Need a hand?</Text><Text style={styles.supportCopy}>We’re always happy to hear from you.</Text><SecondaryButton label="Get support" icon={ChevronRight} style={styles.supportButton} /></View>
      <View style={styles.logout}><LogOut color={colors.danger} size={16} /><Text style={styles.logoutText}>Sign out</Text></View>
      <Text style={styles.version}>AIVA · VERSION 1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background }, content: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.xxl },
  intro: { marginTop: spacing.xl, marginBottom: spacing.lg }, heading: { ...typography.hero, color: colors.text }, caption: { ...typography.body, color: colors.muted, marginTop: 4 },
  profileCard: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, ...shadows.card },
  avatar: { width: 50, height: 50, alignItems: 'center', justifyContent: 'center', borderRadius: 18, backgroundColor: colors.primarySoft }, avatarText: { fontSize: 20, color: colors.primary, fontWeight: '700' },
  profileCopy: { flex: 1, marginLeft: spacing.md }, name: { ...typography.title, color: colors.text }, email: { ...typography.caption, color: colors.muted, marginTop: 3 },
  proBadge: { backgroundColor: colors.warningSoft, borderRadius: radii.pill, paddingHorizontal: 9, paddingVertical: 5 }, proText: { ...typography.label, color: colors.warning, fontSize: 9 },
  sectionLabel: { ...typography.label, color: colors.muted, marginTop: spacing.xl, marginBottom: spacing.sm },
  settingsCard: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, paddingHorizontal: spacing.md, ...shadows.card },
  row: { minHeight: 66, flexDirection: 'row', alignItems: 'center', gap: 11 }, rowIcon: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primarySoft },
  rowCopy: { flex: 1 }, rowTitle: { ...typography.body, color: colors.text, fontWeight: '600' }, rowDetail: { ...typography.caption, color: colors.muted, marginTop: 2 }, divider: { height: 1, backgroundColor: colors.border, marginLeft: 45 },
  support: { marginTop: spacing.lg, padding: spacing.md, backgroundColor: colors.accentSoft, borderRadius: radii.lg }, supportTitle: { ...typography.title, color: colors.text }, supportCopy: { ...typography.caption, color: colors.muted, marginTop: 3 }, supportButton: { alignSelf: 'flex-start', marginTop: spacing.md },
  logout: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 7, marginTop: spacing.xl }, logoutText: { ...typography.body, color: colors.danger, fontWeight: '700' }, version: { ...typography.label, color: '#AAA7B5', fontSize: 9, textAlign: 'center', marginTop: spacing.md },
});
