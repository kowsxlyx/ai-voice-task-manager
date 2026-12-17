import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { AudioLines, CalendarDays, Check, ChevronDown, Clock3, Mic2, Play, RotateCcw, Sparkles, Square, X } from 'lucide-react-native';
import * as Speech from 'expo-speech';
import useVoiceAssistant from '../hooks/useVoiceAssistant';
import useTasks from '../hooks/useTasks';
import PrimaryButton from './PrimaryButton';
import SecondaryButton from './SecondaryButton';
import PriorityBadge from './PriorityBadge';
import { suggestedVoiceCommands } from '../voice/extractTaskDraft';
import { colors, radii, shadows, spacing, typography } from '../constants/theme';

const languages = ['Auto-detect', 'English', 'Tamil'];
const bars = [13, 23, 34, 18, 28, 39, 21, 32, 15, 27, 38, 19, 30, 22, 36];

function formatDuration(ms) {
  const total = Math.floor(ms / 1000);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

function Waveform({ active }) {
  const values = useRef(bars.map(() => new Animated.Value(0.35))).current;
  useEffect(() => {
    const loops = values.map((value, index) => Animated.loop(Animated.sequence([
      Animated.delay(index * 42),
      Animated.timing(value, { toValue: 1, duration: 280 + (index % 5) * 75, useNativeDriver: true }),
      Animated.timing(value, { toValue: 0.28, duration: 300 + (index % 4) * 70, useNativeDriver: true }),
    ])));
    if (active) loops.forEach((loop) => loop.start());
    else values.forEach((value) => value.setValue(0.35));
    return () => loops.forEach((loop) => loop.stop());
  }, [active, values]);
  return <View style={styles.waveform}>{bars.map((height, index) => <Animated.View key={index} style={[styles.waveBar, { height, opacity: active ? 0.55 + index % 3 * 0.15 : 0.42, transform: [{ scaleY: active ? values[index] : 0.55 }] }]} />)}</View>;
}

function formatDue(iso) {
  const due = new Date(iso);
  return `${due.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })} · ${due.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
}

export default function VoiceAssistantPanel({ navigation, onClose }) {
  const voice = useVoiceAssistant();
  const { addTask } = useTasks();
  const [source, setSource] = useState('manual');
  const otherCaptureActive = voice.captureOwner && voice.captureOwner !== 'voice' && ['requesting', 'recording', 'paused', 'processing'].includes(voice.captureStatus);
  const busy = ['requesting', 'processing'].includes(voice.mode) || Boolean(otherCaptureActive);
  const active = voice.captureOwner === 'voice' && voice.mode === 'recording';

  const useExample = (text, kind = 'example') => {
    if (voice.mode === 'preview') voice.clearDraft();
    voice.setTranscript(text);
    setSource(kind);
  };
  const analyze = () => voice.analyzeText(voice.transcript, source);
  const cancel = () => { voice.cancelRecording(); onClose?.(); };
  const confirmTask = () => {
    if (!voice.draft) return;
    const dueAt = new Date(voice.draft.dueAt);
    addTask({ title: voice.draft.title, description: voice.draft.description, category: voice.draft.category, priority: voice.draft.priority, dueAt: dueAt.toISOString(), time: dueAt.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), reminderEnabled: voice.draft.reminderEnabled, completed: false });
    voice.reset(); onClose?.(); navigation?.navigate('Tasks');
  };
  const editTask = () => {
    if (!voice.draft) return;
    navigation?.navigate('TaskForm', { voiceDraft: voice.draft, formKey: Date.now() });
    onClose?.();
  };
  const sayAgain = () => {
    if (!voice.transcript.trim()) return;
    const language = /[\u0B80-\u0BFF]/.test(voice.transcript) ? 'ta-IN' : 'en-US';
    Speech.stop();
    Speech.speak(voice.transcript, { language, rate: 0.92 });
  };
  const status = otherCaptureActive ? 'Meeting recording is in progress'
    : voice.mode === 'recording' ? 'Listening…'
    : voice.mode === 'requesting' ? 'Requesting microphone access…'
      : voice.mode === 'processing' ? 'Preparing your task draft…'
        : voice.mode === 'captured' ? 'Recording saved · transcription needed'
          : voice.mode === 'preview' ? 'Review your task draft' : 'Ready when you are';

  return (
    <KeyboardAvoidingView style={styles.panel} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.topRow}>
          <View style={styles.brandIcon}><AudioLines color={colors.primary} size={18} /></View>
          <View style={styles.topCopy}><Text style={styles.eyebrow}>AIVA VOICE</Text><Text style={styles.topTitle}>Voice assistant</Text></View>
          {onClose ? <Pressable accessibilityRole="button" accessibilityLabel="Close voice capture" onPress={cancel} style={styles.close}><X color={colors.muted} size={19} /></Pressable> : null}
        </View>

        <View style={styles.languageRow}>{languages.map((item) => <Pressable key={item} accessibilityRole="radio" accessibilityState={{ selected: voice.language === item }} onPress={() => voice.setLanguage(item)} style={[styles.languageChip, voice.language === item && styles.languageSelected]}><Text style={[styles.languageText, voice.language === item && styles.languageTextSelected]}>{item}</Text></Pressable>)}</View>

        <View style={[styles.recordingCard, active && styles.recordingActive]}>
          <View style={styles.micHalo}><Pressable accessibilityRole="button" accessibilityLabel={active ? 'Stop recording' : 'Start voice recording'} disabled={busy} onPress={active ? voice.stopRecording : voice.startRecording} style={({ pressed }) => [styles.micButton, pressed && styles.pressed]}>
            {busy ? <ActivityIndicator color={colors.white} /> : active ? <Square color={colors.white} size={24} fill={colors.white} /> : <Mic2 color={colors.white} size={29} strokeWidth={2.2} />}
          </Pressable></View>
          <View style={styles.statusLine}><View style={[styles.statusDot, active && styles.statusDotActive]} /><Text style={styles.status}>{status}</Text><Text style={styles.duration}>{formatDuration(voice.durationMillis)}</Text></View>
          <Waveform active={active} />
          <Text style={styles.helperText}>{otherCaptureActive ? 'Stop the meeting recording before starting a voice task.' : active ? 'Speak naturally. Tap the square to stop.' : 'Tap the microphone to record your task.'}</Text>
          {active ? <View style={styles.controlRow}><SecondaryButton label="Cancel" icon={X} onPress={cancel} style={styles.controlButton} /><PrimaryButton label="Stop recording" icon={Square} onPress={voice.stopRecording} style={styles.controlButton} /></View> : null}
        {voice.mode === 'captured' && voice.captureOwner === 'voice' ? <SecondaryButton label="Discard recording" icon={X} onPress={voice.cancelRecording} style={styles.discardRecording} /> : null}
        </View>

        {voice.error ? <View style={[styles.notice, voice.mode === 'idle' && /access|could not/i.test(voice.error) ? styles.errorNotice : null]}><Text style={styles.noticeText}>{voice.error}</Text></View> : null}

        <View style={styles.transcriptHeader}><View><Text style={styles.sectionTitle}>Your words</Text><Text style={styles.sectionHint}>{voice.mode === 'preview' ? 'Review the text used for this draft.' : 'No speech transcription is connected yet.'}</Text></View>
          {voice.transcript ? <Pressable onPress={sayAgain} style={styles.replay}><Play color={colors.primary} size={14} fill={colors.primary} /><Text style={styles.replayText}>Repeat</Text></Pressable> : null}</View>
        <View style={styles.transcriptBox}>
          <TextInput value={voice.transcript} onChangeText={(text) => { voice.setTranscript(text); setSource('manual'); if (voice.mode === 'preview') voice.clearDraft(); }} editable={!busy && !active} multiline placeholder="Type what you said, or choose a suggested command…" placeholderTextColor="#A5A2B3" style={styles.transcriptInput} textAlignVertical="top" />
          <View style={styles.transcriptFooter}><Text style={styles.transcriptMeta}>{voice.transcript ? `${voice.transcript.length} characters · ${source === 'example' ? 'example text' : 'manual text'}` : 'Manual text entry is available'}</Text><Pressable accessibilityRole="button" onPress={analyze} disabled={busy || active} style={styles.analyze}><Sparkles color={colors.white} size={14} /><Text style={styles.analyzeText}>{busy ? 'Working…' : 'Prepare draft'}</Text></Pressable></View>
        </View>

        {voice.mode === 'preview' && voice.draft ? <View style={styles.draftCard}>
          <View style={styles.draftHeading}><View><Text style={styles.draftEyebrow}>DRAFT · REVIEW BEFORE CREATING</Text><Text style={styles.draftTitle}>{voice.draft.title}</Text></View><PriorityBadge priority={voice.draft.priority} /></View>
          <Text style={styles.draftDescription}>{voice.draft.description}</Text>
          <View style={styles.draftDetails}><View style={styles.detail}><CalendarDays color={colors.primary} size={15} /><Text style={styles.detailText}>{formatDue(voice.draft.dueAt)}</Text></View><View style={styles.detail}><Clock3 color={colors.primary} size={15} /><Text style={styles.detailText}>{voice.draft.category} · Reminder on</Text></View></View>
          <View style={styles.draftActions}><PrimaryButton label="Confirm & create task" icon={Check} onPress={confirmTask} style={styles.confirmButton} /><View style={styles.secondaryActions}><SecondaryButton label="Edit task" onPress={editTask} style={styles.actionHalf} /><SecondaryButton label="Cancel" icon={RotateCcw} onPress={voice.reset} style={styles.actionHalf} /></View></View>
        </View> : null}

        <View style={styles.suggestionsHeader}><View><Text style={styles.sectionTitle}>Try saying</Text><Text style={styles.sectionHint}>Examples in English, Tamil and mixed speech</Text></View><ChevronDown color={colors.muted} size={16} /></View>
        <View style={styles.suggestions}>{suggestedVoiceCommands.map((command, index) => <Pressable key={command} onPress={() => useExample(command)} style={styles.suggestion}><View style={styles.suggestionIcon}><Mic2 color={colors.primary} size={14} /></View><Text style={styles.suggestionText}>{command}</Text><Play color={colors.muted} size={12} /></Pressable>)}</View>

        {voice.history.length ? <View style={styles.historySection}><Text style={styles.sectionTitle}>Recent commands</Text>{voice.history.slice(0, 3).map((item) => <Pressable key={item.id} style={styles.historyItem} onPress={() => useExample(item.text, item.source)}><View style={styles.historyIcon}><RotateCcw color={colors.primary} size={14} /></View><View style={styles.historyCopy}><Text numberOfLines={1} style={styles.historyText}>{item.text}</Text><Text style={styles.historyMeta}>{item.source === 'example' ? 'Example text' : 'Manual entry'} · {new Date(item.createdAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</Text></View></Pressable>)}</View> : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1, backgroundColor: colors.background }, content: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xxl },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm }, brandIcon: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primarySoft }, topCopy: { flex: 1 }, eyebrow: { ...typography.label, color: colors.primary, fontSize: 9 }, topTitle: { ...typography.heading, color: colors.text, fontSize: 19 }, close: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  languageRow: { flexDirection: 'row', gap: 8, marginTop: spacing.md, marginBottom: spacing.md }, languageChip: { paddingHorizontal: 13, paddingVertical: 8, backgroundColor: colors.white, borderRadius: radii.pill, borderWidth: 1, borderColor: colors.border }, languageSelected: { backgroundColor: colors.primarySoft, borderColor: '#D9D2F6' }, languageText: { ...typography.caption, fontSize: 11, color: colors.muted }, languageTextSelected: { color: colors.primary, fontWeight: '700' },
  recordingCard: { alignItems: 'center', backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: radii.xl, padding: spacing.md, ...shadows.card }, recordingActive: { borderColor: '#C9C0F1' }, micHalo: { width: 96, height: 96, borderRadius: 48, marginTop: 4, marginBottom: 10, backgroundColor: '#ECE8FC', alignItems: 'center', justifyContent: 'center' }, micButton: { width: 74, height: 74, borderRadius: 37, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', ...shadows.floating }, pressed: { transform: [{ scale: 0.95 }] }, statusLine: { flexDirection: 'row', alignItems: 'center', gap: 7 }, statusDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.success }, statusDotActive: { backgroundColor: colors.danger }, status: { ...typography.caption, color: colors.text, fontWeight: '700' }, duration: { ...typography.caption, color: colors.muted, marginLeft: 4, fontVariant: ['tabular-nums'] }, waveform: { height: 46, width: '82%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }, waveBar: { width: 4, borderRadius: 3, backgroundColor: colors.primary }, helperText: { ...typography.caption, color: colors.muted, fontSize: 11, textAlign: 'center', marginTop: 3 }, controlRow: { flexDirection: 'row', gap: 8, width: '100%', marginTop: 14 }, controlButton: { flex: 1 },
  notice: { padding: 11, marginTop: spacing.sm, backgroundColor: colors.accentSoft, borderRadius: radii.md, borderWidth: 1, borderColor: '#DCE6FF' }, errorNotice: { backgroundColor: colors.dangerSoft, borderColor: '#F2D6DA' }, noticeText: { ...typography.caption, color: colors.muted, fontSize: 11 },
  discardRecording: { alignSelf: 'stretch', marginTop: spacing.sm, minHeight: 40 },
  transcriptHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.lg, marginBottom: spacing.xs }, sectionTitle: { ...typography.title, color: colors.text }, sectionHint: { ...typography.caption, color: colors.muted, fontSize: 10, marginTop: 2 }, replay: { flexDirection: 'row', alignItems: 'center', gap: 5, padding: 8, borderRadius: radii.pill, backgroundColor: colors.primarySoft }, replayText: { ...typography.caption, color: colors.primary, fontWeight: '700', fontSize: 10 }, transcriptBox: { minHeight: 124, padding: spacing.sm, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg }, transcriptInput: { minHeight: 70, padding: 4, color: colors.text, fontSize: 13, lineHeight: 19 }, transcriptFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }, transcriptMeta: { ...typography.caption, color: colors.muted, fontSize: 9 }, analyze: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colors.primary, paddingHorizontal: 10, paddingVertical: 8, borderRadius: radii.sm }, analyzeText: { ...typography.caption, color: colors.white, fontWeight: '700', fontSize: 10 },
  draftCard: { marginTop: spacing.md, padding: spacing.md, backgroundColor: colors.white, borderColor: '#DCD6F5', borderWidth: 1, borderRadius: radii.lg, ...shadows.card }, draftHeading: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }, draftEyebrow: { ...typography.label, color: colors.primary, fontSize: 8 }, draftTitle: { ...typography.title, color: colors.text, marginTop: 5, maxWidth: 220 }, draftDescription: { ...typography.caption, color: colors.muted, marginTop: 5 }, draftDetails: { gap: 9, marginTop: spacing.md }, detail: { flexDirection: 'row', alignItems: 'center', gap: 8 }, detailText: { ...typography.caption, color: colors.text, fontSize: 11 }, draftActions: { marginTop: spacing.md }, confirmButton: { minHeight: 44 }, secondaryActions: { flexDirection: 'row', gap: 8, marginTop: 8 }, actionHalf: { flex: 1, minHeight: 40 },
  suggestionsHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.lg, marginBottom: spacing.xs }, suggestions: { gap: 7 }, suggestion: { flexDirection: 'row', alignItems: 'center', gap: 9, padding: 10, backgroundColor: colors.white, borderRadius: radii.md, borderWidth: 1, borderColor: colors.border }, suggestionIcon: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primarySoft, borderRadius: 10 }, suggestionText: { flex: 1, ...typography.caption, color: colors.text, fontSize: 10 },
  historySection: { marginTop: spacing.lg }, historyItem: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border }, historyIcon: { width: 30, height: 30, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primarySoft }, historyCopy: { flex: 1 }, historyText: { ...typography.caption, color: colors.text, fontSize: 11 }, historyMeta: { ...typography.caption, color: colors.muted, fontSize: 9, marginTop: 2 },
});
