import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { ArrowLeft, Check, Mic2, Pause, Play, Square, Trash2, Video } from 'lucide-react-native';
import PrimaryButton from '../components/PrimaryButton';
import SecondaryButton from '../components/SecondaryButton';
import { colors, radii, shadows, spacing, typography } from '../constants/theme';

const levels = [16, 25, 34, 19, 40, 28, 37, 17, 31, 42, 23, 34, 16, 29, 39, 20, 33];
function time(ms) { const s = Math.floor(ms / 1000); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }

function MeetingWave({ active }) {
  const bars = useRef(levels.map(() => new Animated.Value(0.28))).current;
  useEffect(() => {
    const animations = bars.map((value, index) => Animated.loop(Animated.sequence([
      Animated.delay(index * 35), Animated.timing(value, { toValue: 1, duration: 280 + index % 5 * 70, useNativeDriver: true }), Animated.timing(value, { toValue: 0.28, duration: 300 + index % 4 * 60, useNativeDriver: true }),
    ])));
    if (active) animations.forEach((animation) => animation.start());
    else bars.forEach((value) => value.setValue(0.3));
    return () => animations.forEach((animation) => animation.stop());
  }, [active, bars]);
  return <View style={styles.wave}>{levels.map((height, index) => <Animated.View key={index} style={[styles.bar, { height, opacity: active ? 0.8 : 0.42, transform: [{ scaleY: active ? bars[index] : 0.55 }] }]} />)}</View>;
}

export default function MeetingRecordingView({ capture, onBack, onSave, onCancel, defaultTitle = '' }) {
  const [title, setTitle] = useState(defaultTitle || 'Team meeting');
  const isRecording = capture.owner === 'meeting' && capture.status === 'recording';
  const isPaused = capture.owner === 'meeting' && capture.status === 'paused';
  const captured = capture.owner === 'meeting' && capture.status === 'stopped';
  const requesting = capture.owner === 'meeting' && ['requesting', 'processing'].includes(capture.status);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.header}><Pressable accessibilityRole="button" onPress={onBack} style={styles.back}><ArrowLeft color={colors.text} size={18} /></Pressable><Text style={styles.headerTitle}>New recording</Text><View style={styles.headerSpacer} /></View>
      <View style={styles.intro}><View style={styles.eyebrow}><Video color={colors.primary} size={14} /><Text style={styles.eyebrowText}>MEETING ASSISTANT</Text></View><Text style={styles.title}>Stay present.<Text style={styles.highlight}> We’ll capture the details.</Text></Text><Text style={styles.copy}>Your audio stays in this app. You can name and save it after you stop.</Text></View>
      <View style={styles.recordCard}>
        <View style={styles.timerRow}><View style={styles.recordingStatus}><View style={[styles.recordDot, isRecording && styles.recordDotActive]} /><Text style={styles.recordStatusText}>{isRecording ? 'RECORDING' : isPaused ? 'PAUSED' : captured ? 'READY TO SAVE' : requesting ? 'PREPARING' : capture.status === 'error' ? 'MICROPHONE ISSUE' : 'READY'}</Text></View><Text style={styles.timer}>{time(capture.durationMillis)}</Text></View>
        <MeetingWave active={isRecording} />
        <Text style={styles.waveCaption}>{isRecording ? 'Listening to the room…' : isPaused ? 'Recording paused' : captured ? 'Recording stopped. Save it to your meeting library.' : 'Audio waveform will move while recording.'}</Text>
        {!isRecording && !isPaused && !captured ? <PrimaryButton label={requesting ? 'Preparing microphone…' : capture.status === 'error' ? 'Try recording again' : 'Start recording'} icon={requesting ? undefined : Mic2} loading={requesting} disabled={requesting || Boolean(capture.owner && capture.owner !== 'meeting')} onPress={() => capture.start('meeting')} style={styles.startButton} /> : null}
        {isRecording || isPaused ? <View style={styles.controls}><SecondaryButton label={isRecording ? 'Pause' : 'Resume'} icon={isRecording ? Pause : Play} onPress={() => isRecording ? capture.pause('meeting') : capture.resume('meeting')} style={styles.control} /><PrimaryButton label="Stop" icon={Square} onPress={() => capture.stop('meeting')} style={styles.control} /></View> : null}
        {captured ? <View style={styles.saveArea}><Text style={styles.fieldLabel}>MEETING NAME</Text><TextInput value={title} onChangeText={setTitle} placeholder="Name this meeting" placeholderTextColor="#A5A2B3" style={styles.input} /><PrimaryButton label="Save Recording" icon={Check} onPress={() => onSave(title.trim() || 'Untitled meeting', capture.uri, capture.durationMillis)} style={styles.saveButton} /></View> : null}
        {capture.error ? <Text style={styles.error}>{capture.error}</Text> : capture.owner && capture.owner !== 'meeting' ? <Text style={styles.error}>The Voice Assistant currently owns the microphone. Finish or cancel that capture before recording a meeting.</Text> : null}
      </View>
      <View style={styles.disclaimer}><Text style={styles.disclaimerTitle}>What happens after saving?</Text><Text style={styles.disclaimerText}>The audio file is saved to your meeting list. Speech-to-text and AI summarization are not connected yet, so no transcript or summary will be created from this recording.</Text></View>
      <SecondaryButton label={captured ? 'Discard recording' : 'Cancel'} icon={Trash2} onPress={onCancel} style={styles.cancelButton} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background }, content: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.xxl },
  header: { height: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, back: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' }, headerTitle: { ...typography.title, color: colors.text }, headerSpacer: { width: 34 },
  intro: { marginTop: spacing.lg, marginBottom: spacing.md }, eyebrow: { flexDirection: 'row', alignItems: 'center', gap: 6 }, eyebrowText: { ...typography.label, color: colors.primary, fontSize: 9 }, title: { ...typography.hero, color: colors.text, fontSize: 25, lineHeight: 32, marginTop: 8 }, highlight: { color: colors.primary }, copy: { ...typography.body, color: colors.muted, marginTop: 5 },
  recordCard: { padding: spacing.md, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: radii.xl, ...shadows.card }, timerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, recordingStatus: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 9, paddingVertical: 6, backgroundColor: colors.surfaceMuted, borderRadius: radii.pill }, recordDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.muted }, recordDotActive: { backgroundColor: colors.danger }, recordStatusText: { ...typography.label, color: colors.muted, fontSize: 8, letterSpacing: 0.4 }, timer: { ...typography.heading, color: colors.text, fontVariant: ['tabular-nums'], fontSize: 18 },
  wave: { height: 88, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.xl, paddingHorizontal: spacing.xs }, bar: { width: 4, borderRadius: 3, backgroundColor: colors.primary }, waveCaption: { ...typography.caption, color: colors.muted, textAlign: 'center', marginTop: spacing.sm, marginBottom: spacing.md }, startButton: { minHeight: 50 }, controls: { flexDirection: 'row', gap: spacing.sm }, control: { flex: 1 },
  saveArea: { marginTop: spacing.xs }, fieldLabel: { ...typography.label, color: colors.muted, fontSize: 9, marginBottom: 6 }, input: { minHeight: 47, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: radii.md, backgroundColor: colors.background, color: colors.text, fontSize: 13 }, saveButton: { marginTop: spacing.sm }, error: { ...typography.caption, color: colors.danger, marginTop: spacing.sm },
  disclaimer: { marginTop: spacing.md, padding: spacing.md, borderRadius: radii.lg, backgroundColor: colors.accentSoft }, disclaimerTitle: { ...typography.title, color: colors.text, fontSize: 14 }, disclaimerText: { ...typography.caption, color: colors.muted, marginTop: 5 }, cancelButton: { marginTop: spacing.md },
});
