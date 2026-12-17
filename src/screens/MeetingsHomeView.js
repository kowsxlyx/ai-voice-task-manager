import { useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { ArrowRight, AudioLines, Clock3, FileAudio2, Mic2, Search, Sparkles, Video, Upload } from 'lucide-react-native';
import AppHeader from '../components/AppHeader';
import PrimaryButton from '../components/PrimaryButton';
import SecondaryButton from '../components/SecondaryButton';
import EmptyState from '../components/EmptyState';
import { colors, radii, shadows, spacing, typography } from '../constants/theme';

function prettyDate(date) { return new Date(date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }); }
function durationText(seconds) { return seconds == null ? 'Duration unavailable' : `${Math.floor(seconds / 60)} min${seconds % 60 ? ` ${seconds % 60} sec` : ''}`; }

export default function MeetingsHomeView({ meetings, capture, notice, onStart, onUpload, onSelect, onResumeRecording, onResolveVoiceCapture }) {
  const [query, setQuery] = useState('');
  const searchRef = useRef(null);
  const shown = useMemo(() => meetings.filter((meeting) => meeting.title.toLowerCase().includes(query.toLowerCase())), [meetings, query]);
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <AppHeader title="Meetings" subtitle="MEETING ASSISTANT" icon={Video} actionLabel="Search meetings" onAction={() => searchRef.current?.focus()} />
      <View style={styles.intro}><View style={styles.eyebrow}><Sparkles color={colors.primary} size={13} /><Text style={styles.eyebrowText}>AI MEETING ASSISTANT</Text></View><Text style={styles.heading}>Turn conversations into clear next steps.</Text><Text style={styles.subheading}>Capture a meeting, keep the important decisions, and follow through on every action.</Text></View>
      <View style={styles.heroCard}>
        <View style={styles.heroIcon}><AudioLines color={colors.white} size={21} /></View>
        <Text style={styles.heroTitle}>Ready for your next meeting?</Text>
        <Text style={styles.heroCopy}>Record it here and review the transcript and summary when they’re ready.</Text>
        <PrimaryButton label={capture?.owner === 'voice' ? capture.status === 'stopped' ? 'Voice capture awaiting review' : 'Voice recording active' : capture?.owner === 'meeting' ? 'Continue Recording' : 'Start New Recording'} icon={Mic2} onPress={onStart} disabled={Boolean(capture?.owner && capture.owner !== 'meeting')} style={styles.startButton} />
        <SecondaryButton label="Upload Audio" icon={Upload} onPress={onUpload} style={styles.uploadButton} />
      </View>
      {notice ? <Text style={styles.notice}>{notice}</Text> : null}
      {capture?.owner === 'meeting' && ['recording', 'paused', 'stopped', 'processing'].includes(capture.status) ? <Pressable onPress={onResumeRecording} style={styles.activeRecording}><View style={styles.activeDot} /><View style={styles.activeCopy}><Text style={styles.activeTitle}>{capture.status === 'stopped' ? 'Recording ready to save' : capture.status === 'paused' ? 'Meeting recording paused' : 'Meeting recording in progress'}</Text><Text style={styles.activeSubtitle}>Tap to return to the recording controls.</Text></View><ArrowRight color={colors.primary} size={17} /></Pressable> : null}
      {capture?.owner === 'voice' && ['recording', 'paused', 'requesting', 'processing'].includes(capture.status) ? <View style={styles.activeRecording}><View style={styles.activeDot} /><View style={styles.activeCopy}><Text style={styles.activeTitle}>Voice task capture is using the microphone</Text><Text style={styles.activeSubtitle}>Finish it in the Voice Assistant before starting a meeting recording.</Text></View></View> : null}
      {capture?.owner === 'voice' && capture.status === 'stopped' ? <Pressable onPress={onResolveVoiceCapture} style={styles.activeRecording}><View style={styles.activeDot} /><View style={styles.activeCopy}><Text style={styles.activeTitle}>Voice capture is waiting for review</Text><Text style={styles.activeSubtitle}>Open the Voice Assistant to use or discard it before recording a meeting.</Text></View><ArrowRight color={colors.primary} size={17} /></Pressable> : null}
      <View style={styles.searchBox}><Search color={colors.muted} size={17} /><TextInput ref={searchRef} value={query} onChangeText={setQuery} placeholder="Search previous meetings" placeholderTextColor="#A5A2B3" style={styles.searchInput} /></View>
      <View style={styles.listHeader}><View><Text style={styles.sectionTitle}>Recent meetings</Text><Text style={styles.sectionCaption}>{meetings.length} saved · demo summaries are labeled</Text></View><View style={styles.count}><Text style={styles.countText}>{shown.length}</Text></View></View>
      {shown.length ? <View style={styles.meetingList}>{shown.map((meeting) => <Pressable key={meeting.id} onPress={() => onSelect(meeting.id)} style={({ pressed }) => [styles.meetingCard, pressed && styles.pressed]}>
        <View style={styles.meetingIcon}><FileAudio2 color={colors.primary} size={18} /></View>
        <View style={styles.meetingCopy}><View style={styles.meetingTitleRow}><Text numberOfLines={1} style={styles.meetingTitle}>{meeting.title}</Text><ArrowRight color={colors.muted} size={16} /></View><View style={styles.metaRow}><Text style={styles.metaText}>{prettyDate(meeting.date)}</Text><View style={styles.metaDot} /><Clock3 color={colors.muted} size={12} /><Text style={styles.metaText}>{durationText(meeting.durationSeconds)}</Text></View>
          <View style={styles.statusLine}><View style={[styles.statusDot, meeting.status === 'summary' ? styles.successDot : styles.pendingDot]} /><Text style={[styles.statusText, meeting.status === 'summary' ? styles.successText : styles.pendingText]}>{meeting.isSample ? 'SAMPLE SUMMARY · DEMO TRANSCRIPT' : meeting.status === 'summary' ? 'LOCAL DRAFT · MANUAL TRANSCRIPT' : meeting.source === 'upload' ? 'AUDIO UPLOADED · TRANSCRIPT NEEDED' : 'RECORDING SAVED · TRANSCRIPT NEEDED'}</Text></View>
        </View>
      </Pressable>)}</View> : <EmptyState icon={Search} title="No meetings found" description="Try a different search, or start a new recording." />}
      <View style={styles.honesty}><Text style={styles.honestyText}>Sample summaries use demo transcripts. New audio is saved without a transcript until speech-to-text is connected or you add one. Meeting history is stored on this device.</Text></View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background }, content: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.xxl },
  intro: { marginTop: spacing.lg, marginBottom: spacing.md }, eyebrow: { flexDirection: 'row', alignItems: 'center', gap: 6 }, eyebrowText: { ...typography.label, color: colors.primary, fontSize: 9 }, heading: { ...typography.hero, color: colors.text, fontSize: 25, lineHeight: 31, marginTop: 9 }, subheading: { ...typography.body, color: colors.muted, marginTop: 5 },
  heroCard: { padding: spacing.md, borderRadius: radii.xl, backgroundColor: colors.primaryDark, ...shadows.floating }, heroIcon: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.15)' }, heroTitle: { ...typography.heading, color: colors.white, marginTop: spacing.md }, heroCopy: { ...typography.caption, color: '#D7D2EC', marginTop: 4, marginBottom: spacing.md }, startButton: { backgroundColor: colors.white }, uploadButton: { marginTop: 8, backgroundColor: 'rgba(255,255,255,0.12)', borderColor: 'rgba(255,255,255,0.22)' },
  activeRecording: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: spacing.sm, padding: spacing.md, backgroundColor: colors.warningSoft, borderWidth: 1, borderColor: '#F0DEBC', borderRadius: radii.md }, activeDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.danger }, activeCopy: { flex: 1 }, activeTitle: { ...typography.caption, color: colors.text, fontWeight: '700' }, activeSubtitle: { ...typography.caption, color: colors.muted, fontSize: 10, marginTop: 2 },
  searchBox: { minHeight: 48, marginTop: spacing.lg, paddingHorizontal: spacing.md, flexDirection: 'row', alignItems: 'center', gap: 9, backgroundColor: colors.white, borderRadius: radii.md, borderWidth: 1, borderColor: colors.border }, searchInput: { flex: 1, paddingVertical: 10, color: colors.text, fontSize: 13 },
  listHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.xl, marginBottom: spacing.sm }, sectionTitle: { ...typography.heading, color: colors.text, fontSize: 18 }, sectionCaption: { ...typography.caption, color: colors.muted, marginTop: 2 }, count: { width: 28, height: 28, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primarySoft }, countText: { ...typography.caption, color: colors.primary, fontWeight: '700' }, meetingList: { gap: spacing.sm },
  meetingCard: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start', padding: spacing.md, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, ...shadows.card }, pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] }, meetingIcon: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primarySoft }, meetingCopy: { flex: 1, minWidth: 0 }, meetingTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 6 }, meetingTitle: { flex: 1, ...typography.title, color: colors.text, fontSize: 14 }, metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 7 }, metaText: { ...typography.caption, color: colors.muted, fontSize: 10 }, metaDot: { width: 3, height: 3, borderRadius: 2, backgroundColor: colors.muted }, statusLine: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 9 }, statusDot: { width: 6, height: 6, borderRadius: 3 }, successDot: { backgroundColor: colors.success }, pendingDot: { backgroundColor: colors.warning }, statusText: { ...typography.label, fontSize: 8, letterSpacing: 0.2 }, successText: { color: colors.success }, pendingText: { color: colors.warning },
  honesty: { marginTop: spacing.lg, padding: spacing.sm, backgroundColor: colors.surfaceMuted, borderRadius: radii.md }, honestyText: { ...typography.caption, color: colors.muted, fontSize: 10 },
  notice: { ...typography.caption, color: colors.warning, marginTop: spacing.xs },
});
