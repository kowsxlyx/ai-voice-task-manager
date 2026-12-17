import { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { ArrowLeft, CalendarDays, Check, CheckCircle2, Clock3, Download, FileText, Mic2, Pencil, Plus, Share2, Sparkles, Users } from 'lucide-react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import useTasks from '../hooks/useTasks';
import { colors, radii, shadows, spacing, typography } from '../constants/theme';
import PriorityBadge from '../components/PriorityBadge';
import PrimaryButton from '../components/PrimaryButton';
import SecondaryButton from '../components/SecondaryButton';
import { createMeetingDraft } from '../meetings/createMeetingDraft';

const priorities = ['Low', 'Medium', 'High'];
const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const prettyDate = (value) => new Date(value).toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
const prettyDuration = (seconds) => seconds == null ? 'Not available' : `${Math.floor(seconds / 60)} min ${seconds % 60} sec`;

function SectionCard({ icon: Icon, title, children, count }) {
  return <View style={styles.sectionCard}><View style={styles.sectionHead}><View style={styles.sectionIcon}><Icon color={colors.primary} size={16} /></View><Text style={styles.sectionTitle}>{title}</Text>{count != null ? <Text style={styles.sectionCount}>{count}</Text> : null}</View>{children}</View>;
}

export default function MeetingSummaryView({ meeting, onBack, onUpdate, capture }) {
  const { addTask } = useTasks();
  const [editing, setEditing] = useState(false);
  const [transcriptDraft, setTranscriptDraft] = useState(meeting.transcript || '');
  const [notice, setNotice] = useState('');
  const isSummarized = meeting.status === 'summary';
  const actions = meeting.actions || [];

  const makeLocalDraft = () => {
    const transcript = transcriptDraft.trim();
    if (!transcript) { setNotice('Add transcript text first. This audio has not been transcribed.'); return; }
    setNotice('');
    onUpdate({ ...createMeetingDraft(transcript), status: 'summary', isSample: false, summaryOrigin: 'local-draft' });
  };

  const updateList = (key, text) => onUpdate({ [key]: text.split('\n').map((line) => line.trim()).filter(Boolean) });
  const updateAction = (id, updates) => onUpdate({ actions: actions.map((action) => action.id === id ? { ...action, ...updates } : action) });
  const addAction = () => onUpdate({ actions: [...actions, { id: `manual-action-${Date.now()}`, title: 'New follow-up item', assignee: 'Unassigned', deadline: null, priority: 'Medium', taskCreated: false }] });

  const createTask = (action) => {
    if (action.taskCreated) return;
    const dueAt = action.deadline ? new Date(action.deadline) : new Date(Date.now() + 24 * 60 * 60 * 1000);
    addTask({ title: action.title, description: `Assigned to ${action.assignee || 'Unassigned'} from ${meeting.title}.`, category: 'Meeting', priority: action.priority || 'Medium', dueAt: dueAt.toISOString(), time: dueAt.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), reminderEnabled: true, completed: false });
    updateAction(action.id, { taskCreated: true });
  };

  const exportSummary = async () => {
    const headings = (meeting.points || []).map((item) => `<li>${escapeHtml(item)}</li>`).join('');
    const decisions = (meeting.decisions || []).map((item) => `<li>${escapeHtml(item)}</li>`).join('');
    const tasks = actions.map((action) => `<li><b>${escapeHtml(action.title)}</b> — ${escapeHtml(action.assignee || 'Unassigned')} · ${escapeHtml(action.deadline ? prettyDate(action.deadline) : 'No deadline identified')} · ${escapeHtml(action.priority || 'Medium')}</li>`).join('');
    const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{font-family:-apple-system,BlinkMacSystemFont,Arial,sans-serif;color:#211d36;padding:32px;line-height:1.55}h1{color:#5141b8;font-size:25px}h2{margin-top:24px;font-size:16px;color:#332675}p,li{font-size:12px;color:#514e60}.meta{color:#88859a;border-bottom:1px solid #eceaf2;padding-bottom:14px}.source{background:#eae7fb;color:#5141b8;padding:7px;border-radius:8px;font-size:11px}</style></head><body><h1>${escapeHtml(meeting.title)}</h1><p class="meta">${escapeHtml(prettyDate(meeting.date))} · ${escapeHtml(prettyDuration(meeting.durationSeconds))}</p>${meeting.isSample ? '<p class="source">SAMPLE SUMMARY · DEMO TRANSCRIPT</p>' : meeting.summaryOrigin === 'local-draft' ? '<p class="source">LOCAL DRAFT FROM MANUAL TRANSCRIPT · NOT AI-GENERATED</p>' : ''}<h2>Meeting Overview</h2><p>${escapeHtml(meeting.overview || '')}</p><h2>Full Transcript</h2><p>${escapeHtml(meeting.transcript || '').replace(/\n/g, '<br>')}</p><h2>Key Discussion Points</h2><ul>${headings}</ul><h2>Important Decisions</h2><ul>${decisions}</ul><h2>Action Items & Responsibilities</h2><ul>${tasks}</ul></body></html>`;
    try {
      if (Platform.OS === 'web') { await Print.printAsync({ html }); return; }
      const file = await Print.printToFileAsync({ html });
      if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(file.uri, { mimeType: 'application/pdf', dialogTitle: 'Share meeting summary' });
      else Alert.alert('PDF saved', 'The meeting summary PDF was created in the app cache.');
    } catch (e) { setNotice('The meeting summary could not be exported on this device.'); }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.top}><Pressable accessibilityRole="button" onPress={onBack} style={styles.back}><ArrowLeft color={colors.text} size={18} /></Pressable><Text style={styles.topTitle}>Meeting summary</Text><Pressable accessibilityRole="button" onPress={exportSummary} style={styles.export}><Share2 color={colors.primary} size={17} /></Pressable></View>
      <View style={styles.titleBlock}><Text style={styles.title}>{meeting.title}</Text><View style={styles.metaRow}><CalendarDays color={colors.muted} size={13} /><Text style={styles.metaText}>{prettyDate(meeting.date)}</Text><Clock3 color={colors.muted} size={13} /><Text style={styles.metaText}>{prettyDuration(meeting.durationSeconds)}</Text></View>
        {meeting.isSample ? <View style={styles.sampleBanner}><Sparkles color={colors.primary} size={14} /><Text style={styles.sampleText}>SAMPLE SUMMARY · BASED ON DEMO TRANSCRIPT</Text></View> : meeting.summaryOrigin === 'local-draft' ? <View style={styles.draftBanner}><FileText color={colors.warning} size={14} /><Text style={styles.draftLabel}>LOCAL DRAFT FROM MANUAL TRANSCRIPT · NOT AI-GENERATED</Text></View> : null}
      </View>

      {!isSummarized ? <View style={styles.unprocessedCard}>
        <View style={styles.unprocessedIcon}><Mic2 color={colors.primary} size={20} /></View><Text style={styles.unprocessedTitle}>{meeting.source === 'upload' ? 'Audio attached' : 'Recording saved'}</Text><Text style={styles.unprocessedCopy}>This audio has not been transcribed. Add the transcript below to prepare a clearly labeled local summary draft.</Text>
        <Text style={styles.fieldLabel}>MEETING TRANSCRIPT</Text><TextInput multiline value={transcriptDraft} onChangeText={(text) => { setTranscriptDraft(text); setNotice(''); }} placeholder="Paste or type a meeting transcript…" placeholderTextColor="#A5A2B3" style={styles.transcriptInput} textAlignVertical="top" />
        {notice ? <Text style={styles.notice}>{notice}</Text> : null}
        <PrimaryButton label="Prepare local draft" icon={Sparkles} onPress={makeLocalDraft} style={styles.generateButton} />
      </View> : <>
        <View style={styles.editBar}><Text style={styles.editHint}>{editing ? 'Edit the summary fields below.' : 'Review the decisions and owners from this meeting.'}</Text><Pressable onPress={() => setEditing((value) => !value)} style={styles.editButton}>{editing ? <Check color={colors.primary} size={15} /> : <Pencil color={colors.primary} size={14} />}<Text style={styles.editText}>{editing ? 'Done' : 'Edit summary'}</Text></Pressable></View>
        <SectionCard icon={FileText} title="Meeting Overview"><TextInput editable={editing} multiline value={meeting.overview || ''} onChangeText={(overview) => onUpdate({ overview })} style={[styles.bodyText, editing && styles.editable]} /></SectionCard>
        <SectionCard icon={Users} title="Full Transcript"><TextInput editable={editing} multiline value={meeting.transcript || ''} onChangeText={(transcript) => onUpdate({ transcript })} style={[styles.transcriptText, editing && styles.editable]} /></SectionCard>
        <SectionCard icon={Sparkles} title="Key Discussion Points" count={(meeting.points || []).length}>{editing ? <TextInput multiline value={(meeting.points || []).join('\n')} onChangeText={(text) => updateList('points', text)} style={[styles.listEditor, styles.editable]} /> : (meeting.points || []).map((point, index) => <View key={`${index}-${point}`} style={styles.bullet}><View style={styles.bulletDot} /><Text style={styles.bulletText}>{point}</Text></View>)}</SectionCard>
        <SectionCard icon={CheckCircle2} title="Important Decisions" count={(meeting.decisions || []).length}>{editing ? <TextInput multiline value={(meeting.decisions || []).join('\n')} onChangeText={(text) => updateList('decisions', text)} style={[styles.listEditor, styles.editable]} /> : (meeting.decisions || []).map((decision, index) => <View key={`${index}-${decision}`} style={styles.decision}><Check color={colors.success} size={15} /><Text style={styles.bulletText}>{decision}</Text></View>)}</SectionCard>
        <SectionCard icon={Check} title="Action Items & Owners" count={actions.length}>{actions.length ? actions.map((action) => <View key={action.id} style={styles.actionCard}>
          {editing ? <TextInput value={action.title} onChangeText={(title) => updateAction(action.id, { title })} style={[styles.actionTitle, styles.editable]} /> : <Text style={styles.actionTitle}>{action.title}</Text>}
          <View style={styles.actionMeta}><Users color={colors.muted} size={13} />{editing ? <TextInput value={action.assignee || ''} onChangeText={(assignee) => updateAction(action.id, { assignee })} placeholder="Assign an owner" style={[styles.ownerEdit, styles.editable]} /> : <Text style={styles.ownerText}>{action.assignee || 'Unassigned'}</Text>}</View>
          <View style={styles.actionMeta}><CalendarDays color={colors.muted} size={13} /><Text style={styles.ownerText}>{action.deadline ? prettyDate(action.deadline) : 'No deadline identified'}</Text></View>
          <View style={styles.actionFooter}><View style={styles.priorityChoices}>{priorities.map((priority) => <Pressable key={priority} accessibilityRole="radio" accessibilityState={{ selected: action.priority === priority }} onPress={() => updateAction(action.id, { priority })} style={[styles.priorityChip, action.priority === priority && styles.priorityChipActive]}><Text style={[styles.priorityText, action.priority === priority && styles.priorityTextActive]}>{priority}</Text></Pressable>)}</View><PriorityBadge priority={action.priority || 'Medium'} /></View>
          <SecondaryButton label={action.taskCreated ? 'Added to My Tasks' : 'Create task'} icon={action.taskCreated ? CheckCircle2 : Check} onPress={() => createTask(action)} disabled={action.taskCreated} style={styles.createTask} />
        </View>) : <Text style={styles.emptyAction}>No explicit action items were identified.</Text>}{editing ? <SecondaryButton label="Add action item" icon={Plus} onPress={addAction} style={styles.addAction} /> : null}</SectionCard>
      </>}
      {notice ? <Text style={styles.notice}>{notice}</Text> : null}
      <View style={styles.exportRow}><SecondaryButton label="Export / Share PDF" icon={Platform.OS === 'web' ? Download : Share2} onPress={exportSummary} style={styles.exportButton} /></View>
      <Text style={styles.footer}>Meeting history is saved on this device. Cloud sync and speech-to-text are not connected.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background }, content: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.xxl },
  top: { minHeight: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, back: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' }, topTitle: { ...typography.title, color: colors.text, fontSize: 14 }, export: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  titleBlock: { marginTop: spacing.md, marginBottom: spacing.md }, title: { ...typography.hero, color: colors.text, fontSize: 24, lineHeight: 31 }, metaRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 8 }, metaText: { ...typography.caption, color: colors.muted, fontSize: 10 }, sampleBanner: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10, paddingHorizontal: 9, paddingVertical: 6, borderRadius: radii.pill, backgroundColor: colors.primarySoft }, sampleText: { ...typography.label, color: colors.primary, fontSize: 8, letterSpacing: 0.2 }, draftBanner: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10, paddingHorizontal: 9, paddingVertical: 6, borderRadius: radii.pill, backgroundColor: colors.warningSoft }, draftLabel: { ...typography.label, color: colors.warning, fontSize: 8, letterSpacing: 0.1 },
  unprocessedCard: { padding: spacing.md, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, ...shadows.card }, unprocessedIcon: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primarySoft }, unprocessedTitle: { ...typography.heading, color: colors.text, marginTop: spacing.sm }, unprocessedCopy: { ...typography.caption, color: colors.muted, marginTop: 4, marginBottom: spacing.md }, fieldLabel: { ...typography.label, color: colors.muted, fontSize: 9, marginBottom: 6 }, transcriptInput: { minHeight: 135, padding: spacing.sm, backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border, borderRadius: radii.md, color: colors.text, fontSize: 13, lineHeight: 19 }, generateButton: { marginTop: spacing.sm },
  editBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm }, editHint: { ...typography.caption, color: colors.muted, flex: 1, paddingRight: 6 }, editButton: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 8, borderRadius: radii.pill, backgroundColor: colors.primarySoft }, editText: { ...typography.caption, color: colors.primary, fontWeight: '700', fontSize: 10 },
  sectionCard: { padding: spacing.md, marginBottom: spacing.sm, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, ...shadows.card }, sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: spacing.sm }, sectionIcon: { width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primarySoft }, sectionTitle: { ...typography.title, color: colors.text, flex: 1, fontSize: 14 }, sectionCount: { ...typography.caption, color: colors.muted, fontSize: 10 }, bodyText: { ...typography.body, color: colors.text, padding: 0, minHeight: 40 }, transcriptText: { ...typography.caption, color: colors.muted, lineHeight: 20, padding: 0 }, editable: { backgroundColor: '#FAF9FE', borderWidth: 1, borderColor: '#DDD8F2', borderRadius: radii.sm, padding: spacing.sm }, listEditor: { ...typography.body, color: colors.text, minHeight: 95, textAlignVertical: 'top' },
  bullet: { flexDirection: 'row', gap: 9, marginBottom: 9 }, bulletDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.primary, marginTop: 6 }, bulletText: { ...typography.caption, color: colors.text, flex: 1, lineHeight: 19 }, decision: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 9 },
  actionCard: { padding: spacing.sm, marginBottom: spacing.xs, backgroundColor: '#FAF9FE', borderRadius: radii.md, borderWidth: 1, borderColor: colors.border }, actionTitle: { ...typography.title, color: colors.text, fontSize: 13 }, actionMeta: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 7 }, ownerText: { ...typography.caption, color: colors.muted, fontSize: 10 }, ownerEdit: { flex: 1, minHeight: 32, paddingHorizontal: 7, color: colors.text, fontSize: 11 }, actionFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 9 }, priorityChoices: { flexDirection: 'row', gap: 5 }, priorityChip: { paddingHorizontal: 8, paddingVertical: 5, borderWidth: 1, borderColor: colors.border, borderRadius: radii.pill, backgroundColor: colors.white }, priorityChipActive: { borderColor: colors.primary, backgroundColor: colors.primarySoft }, priorityText: { ...typography.caption, color: colors.muted, fontSize: 9 }, priorityTextActive: { color: colors.primary, fontWeight: '700' }, createTask: { marginTop: 9, minHeight: 38 }, emptyAction: { ...typography.caption, color: colors.muted }, addAction: { marginTop: spacing.xs, minHeight: 38 },
  notice: { ...typography.caption, color: colors.warning, marginTop: spacing.xs }, exportRow: { marginTop: spacing.sm }, exportButton: { alignSelf: 'stretch' }, footer: { ...typography.caption, color: colors.muted, textAlign: 'center', fontSize: 9, marginTop: spacing.md },
});
