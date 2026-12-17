import { StyleSheet, Text, View } from 'react-native';
import { ArrowLeft, AudioLines, Mic2, Sparkles } from 'lucide-react-native';
import PrimaryButton from '../components/PrimaryButton';
import SecondaryButton from '../components/SecondaryButton';
import { colors, radii, shadows, spacing, typography } from '../constants/theme';

export default function VoiceAssistantPlaceholderScreen({ navigation }) {
  return (
    <View style={styles.screen}>
      <View style={styles.top}><SecondaryButton label="Dashboard" icon={ArrowLeft} onPress={() => navigation.navigate('Home')} compact /></View>
      <View style={styles.content}>
        <View style={styles.badge}><Sparkles color={colors.primary} size={14} /><Text style={styles.badgeText}>AIVA VOICE ASSISTANT</Text></View>
        <View style={styles.mic}><Mic2 color={colors.white} size={32} /></View>
        <Text style={styles.title}>Your assistant is ready.</Text>
        <Text style={styles.subtitle}>Voice capture is the next step. This screen is a preview, so you can return to your dashboard whenever you’re ready.</Text>
        <View style={styles.wave}>{[12, 20, 27, 17, 34, 24, 15, 30, 21, 13, 25, 32, 18, 28, 14].map((height, index) => <View key={index} style={[styles.bar, { height, opacity: 0.42 + (index % 3) * 0.16 }]} />)}</View>
        <View style={styles.note}><AudioLines color={colors.primary} size={16} /><Text style={styles.noteText}>Your voice workflow can be connected here.</Text></View>
      </View>
      <PrimaryButton label="Back to Home" icon={ArrowLeft} onPress={() => navigation.navigate('Home')} style={styles.homeButton} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xl, justifyContent: 'space-between', backgroundColor: colors.background },
  top: { alignItems: 'flex-start' }, content: { alignItems: 'center', paddingHorizontal: spacing.sm },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 7, backgroundColor: colors.primarySoft, borderRadius: radii.pill }, badgeText: { ...typography.label, color: colors.primary, fontSize: 8 },
  mic: { width: 92, height: 92, borderRadius: 46, marginTop: spacing.xl, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary, borderWidth: 6, borderColor: '#E5E0FB', ...shadows.floating },
  title: { ...typography.heading, color: colors.text, fontSize: 23, marginTop: spacing.lg, textAlign: 'center' }, subtitle: { ...typography.body, color: colors.muted, textAlign: 'center', marginTop: spacing.xs, maxWidth: 290 },
  wave: { width: '80%', height: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.xl }, bar: { width: 4, borderRadius: 3, backgroundColor: colors.primary },
  note: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: spacing.lg, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, backgroundColor: colors.white, borderRadius: radii.md }, noteText: { ...typography.caption, color: colors.muted },
  homeButton: { alignSelf: 'stretch' },
});
