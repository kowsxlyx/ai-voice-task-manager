import { useEffect, useMemo, useState } from 'react';
import { Alert, Image, Modal, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, useColorScheme, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { Bell, CalendarClock, Check, ChevronRight, CircleHelp, Globe2, Info, Languages, LogOut, Moon, Pencil, ShieldCheck, Sun, UserRound, X } from 'lucide-react-native';
import AppHeader from '../components/AppHeader';
import PrimaryButton from '../components/PrimaryButton';
import SecondaryButton from '../components/SecondaryButton';
import useTasks from '../hooks/useTasks';
import useProfileSettings from '../hooks/useProfileSettings';
import { colors, radii, shadows, spacing, typography } from '../constants/theme';

const optionSets = {
  appLanguage: { title: 'Language preferences', options: ['English', 'Tamil'] },
  voiceLanguage: { title: 'Default voice language', options: ['Auto-detect', 'English', 'Tamil'] },
  theme: { title: 'Appearance', options: ['Light', 'Dark', 'System'] },
};
const notificationOptions = [
  { key: 'notificationsEnabled', label: 'In-app notifications', detail: 'Show activity in the notification center' },
  { key: 'taskReminders', label: 'Task reminders', detail: 'Upcoming and overdue task alerts' },
  { key: 'meetingReminders', label: 'Meeting reminders', detail: 'Upcoming meeting alerts' },
  { key: 'completionAlerts', label: 'Task completion', detail: 'A note when a task is completed' },
  { key: 'productivitySuggestions', label: 'AI suggestions', detail: 'Productivity tips in the activity feed' },
];

const darkColors = {
  ...colors, background: '#15131E', surface: '#211F2C', surfaceMuted: '#2A2737', white: '#211F2C',
  primarySoft: '#332D50', accentSoft: '#272C43', successSoft: '#20382F', warningSoft: '#3A3021',
  dangerSoft: '#3E2830', text: '#F4F1FA', muted: '#B2AEC1', border: '#393545',
};

function makeStyles(palette) {
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: palette.background }, content: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.xxl },
    intro: { marginTop: spacing.lg, marginBottom: spacing.md }, heading: { ...typography.hero, color: palette.text, fontSize: 25 }, caption: { ...typography.body, color: palette.muted, marginTop: 4 },
    profileCard: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, backgroundColor: palette.white, borderWidth: 1, borderColor: palette.border, borderRadius: radii.lg, ...shadows.card },
    avatarButton: { position: 'relative' }, avatar: { width: 58, height: 58, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderRadius: 20, backgroundColor: palette.primarySoft }, avatarImage: { width: 58, height: 58 }, avatarText: { fontSize: 20, color: palette.primary, fontWeight: '700' }, avatarEdit: { position: 'absolute', right: -3, bottom: -3, width: 22, height: 22, alignItems: 'center', justifyContent: 'center', borderRadius: 11, backgroundColor: palette.primary, borderWidth: 2, borderColor: palette.white },
    profileCopy: { flex: 1, marginLeft: spacing.md }, name: { ...typography.title, color: palette.text }, email: { ...typography.caption, color: palette.muted, marginTop: 3 }, localLabel: { ...typography.label, color: palette.primary, fontSize: 8, marginTop: 5 }, editButton: { minHeight: 34, paddingHorizontal: 9, flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: radii.pill, backgroundColor: palette.primarySoft }, editText: { ...typography.caption, color: palette.primary, fontSize: 10, fontWeight: '700' },
    sectionLabel: { ...typography.label, color: palette.muted, marginTop: spacing.lg, marginBottom: spacing.sm }, statsRow: { flexDirection: 'row', gap: 7 }, statCard: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 72, padding: 7, backgroundColor: palette.white, borderWidth: 1, borderColor: palette.border, borderRadius: radii.md }, statValue: { ...typography.heading, fontSize: 19, color: palette.text }, statLabel: { ...typography.label, color: palette.muted, fontSize: 7, letterSpacing: 0.25, textAlign: 'center', marginTop: 3 },
    productivity: { marginTop: spacing.sm, padding: spacing.md, backgroundColor: palette.white, borderColor: palette.border, borderWidth: 1, borderRadius: radii.lg, ...shadows.card }, productivityTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, productivityTitle: { ...typography.title, color: palette.text }, productivityNumber: { ...typography.heading, color: palette.primary, fontSize: 18 }, productivityTrack: { height: 7, marginTop: spacing.sm, backgroundColor: palette.surfaceMuted, overflow: 'hidden', borderRadius: radii.pill }, productivityFill: { height: '100%', borderRadius: radii.pill, backgroundColor: palette.primary }, productivityCaption: { ...typography.caption, color: palette.muted, fontSize: 10, marginTop: 6 },
    settingsCard: { backgroundColor: palette.white, borderWidth: 1, borderColor: palette.border, borderRadius: radii.lg, paddingHorizontal: spacing.md, ...shadows.card }, groupLabel: { ...typography.label, color: palette.primary, fontSize: 9, marginTop: spacing.md, marginBottom: spacing.xs }, row: { minHeight: 61, flexDirection: 'row', alignItems: 'center', gap: 10 }, rowIcon: { width: 33, height: 33, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.primarySoft }, rowCopy: { flex: 1 }, rowTitle: { ...typography.body, color: palette.text, fontSize: 13, fontWeight: '600' }, rowDetail: { ...typography.caption, color: palette.muted, fontSize: 10, marginTop: 2 }, rowValue: { ...typography.caption, color: palette.primary, fontSize: 10, fontWeight: '700' }, divider: { height: 1, backgroundColor: palette.border, marginLeft: 43 },
    switchGroup: { paddingVertical: 3 }, switchRow: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 10 }, switchCopy: { flex: 1 }, switchTitle: { ...typography.body, color: palette.text, fontSize: 12, fontWeight: '600' }, switchDetail: { ...typography.caption, color: palette.muted, fontSize: 9, marginTop: 1 },
    logout: { minHeight: 48, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 7, marginTop: spacing.lg, borderRadius: radii.md, backgroundColor: palette.dangerSoft }, logoutText: { ...typography.body, color: palette.danger, fontWeight: '700' }, version: { ...typography.label, color: palette.muted, fontSize: 9, textAlign: 'center', marginTop: spacing.md },
    modalBackdrop: { flex: 1, justifyContent: 'center', padding: spacing.lg, backgroundColor: 'rgba(25,20,48,0.46)' }, modalCard: { maxHeight: '88%', padding: spacing.md, backgroundColor: palette.background, borderRadius: radii.xl, ...shadows.floating }, modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.md }, modalTitle: { ...typography.heading, color: palette.text, fontSize: 19 }, modalSubtitle: { ...typography.caption, color: palette.muted, marginTop: 3 }, closeButton: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 16, backgroundColor: palette.white }, inputLabel: { ...typography.label, color: palette.muted, fontSize: 9, marginTop: spacing.sm, marginBottom: 5 }, input: { minHeight: 47, paddingHorizontal: spacing.sm, color: palette.text, backgroundColor: palette.white, borderWidth: 1, borderColor: palette.border, borderRadius: radii.md, fontSize: 13 }, photoButton: { minHeight: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, backgroundColor: palette.primarySoft, borderRadius: radii.md, marginTop: spacing.md }, photoButtonText: { ...typography.caption, color: palette.primary, fontWeight: '700' }, modalButton: { marginTop: spacing.md }, secondaryModalButton: { marginTop: spacing.xs }, optionRow: { minHeight: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.sm, marginTop: spacing.xs, backgroundColor: palette.white, borderWidth: 1, borderColor: palette.border, borderRadius: radii.md }, optionText: { ...typography.body, color: palette.text, fontWeight: '600' }, optionSelected: { borderColor: palette.primary, backgroundColor: palette.primarySoft }, infoCopy: { ...typography.body, color: palette.muted, lineHeight: 22 }, notice: { ...typography.caption, color: palette.success, textAlign: 'center', marginTop: spacing.sm },
  });
}

export default function ProfileScreen({ navigation }) {
  const { tasks } = useTasks();
  const { profile, preferences, updateProfile, updatePreferences } = useProfileSettings();
  const systemScheme = useColorScheme();
  const [editVisible, setEditVisible] = useState(false);
  const [draftName, setDraftName] = useState(profile.fullName);
  const [draftEmail, setDraftEmail] = useState(profile.email);
  const [draftPhoto, setDraftPhoto] = useState(profile.photoUri);
  const [optionKey, setOptionKey] = useState(null);
  const [info, setInfo] = useState(null);
  const [logoutVisible, setLogoutVisible] = useState(false);
  const [notice, setNotice] = useState('');
  const darkMode = preferences.theme === 'Dark' || (preferences.theme === 'System' && systemScheme === 'dark');
  const palette = darkMode ? darkColors : colors;
  const styles = useMemo(() => makeStyles(palette), [palette]);
  const completed = tasks.filter((task) => task.completed).length;
  const overdue = tasks.filter((task) => !task.completed && task.dueAt && new Date(task.dueAt) < new Date()).length;
  const inProgress = tasks.filter((task) => !task.completed).length;
  const completionRate = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  useEffect(() => { setDraftName(profile.fullName); setDraftEmail(profile.email); setDraftPhoto(profile.photoUri); }, [profile]);

  const openEdit = () => { setDraftName(profile.fullName); setDraftEmail(profile.email); setDraftPhoto(profile.photoUri); setNotice(''); setEditVisible(true); };
  const choosePhoto = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: 'image/*', copyToCacheDirectory: true, multiple: false });
      if (!result.canceled && result.assets?.[0]?.uri) setDraftPhoto(result.assets[0].uri);
    } catch { Alert.alert('Photo unavailable', 'Could not open the photo picker. Please try again.'); }
  };
  const saveProfile = () => {
    const name = draftName.trim(); const email = draftEmail.trim();
    if (!name) { Alert.alert('Name required', 'Enter your full name to save this profile.'); return; }
    if (!/^\S+@\S+\.\S+$/.test(email)) { Alert.alert('Check your email', 'Enter a valid email address.'); return; }
    updateProfile({ fullName: name, email, photoUri: draftPhoto }); setEditVisible(false); setNotice('Profile saved on this device.');
  };
  const selectOption = (value) => {
    updatePreferences({ [optionKey]: value });
    setOptionKey(null);
  };
  const openInfo = (key) => {
    const content = {
      account: { title: 'Account settings', text: 'This profile is stored locally on this device. Account sign-in, sync, and account deletion will be connected when backend authentication is added.' },
      privacy: { title: 'Privacy and data', text: 'Your profile and preferences are saved on this device. Voice recordings and notification entries are not sent to a server by this demo app.' },
      help: { title: 'Help and support', text: 'For this prototype, settings and task workflows are handled in the app. A support contact can be connected when the service backend is ready.' },
      about: { title: 'About Aiva', text: 'AI Voice Task Manager · Version 1.0.0\nA productivity app for tasks, voice capture, meetings, and reminders.' },
    };
    setInfo(content[key]);
  };
  const updatePreference = (key, value) => updatePreferences({ [key]: value });
  const openReminderManager = () => navigation.navigate('Notifications');

  return (
    <>
      <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <AppHeader title="Your profile" subtitle="PROFILE & SETTINGS" />
        <View style={styles.intro}><Text style={styles.heading}>Your space.</Text><Text style={styles.caption}>Profile, preferences, and a look at your progress.</Text></View>

        <View style={styles.profileCard}>
          <Pressable accessibilityRole="button" accessibilityLabel="Change profile photo" onPress={openEdit} style={styles.avatarButton}>
            <View style={styles.avatar}>{profile.photoUri ? <Image source={{ uri: profile.photoUri }} style={styles.avatarImage} /> : <Text style={styles.avatarText}>{profile.fullName?.trim()?.[0]?.toUpperCase() || 'A'}</Text>}</View>
            <View style={styles.avatarEdit}><Pencil color={colors.white} size={10} /></View>
          </Pressable>
          <View style={styles.profileCopy}><Text numberOfLines={1} style={styles.name}>{profile.fullName}</Text><Text numberOfLines={1} style={styles.email}>{profile.email}</Text><Text style={styles.localLabel}>LOCAL PROFILE</Text></View>
          <Pressable accessibilityRole="button" onPress={openEdit} style={styles.editButton}><Pencil color={palette.primary} size={12} /><Text style={styles.editText}>Edit</Text></Pressable>
        </View>
        {notice ? <Text style={styles.notice}>{notice}</Text> : null}

        <Text style={styles.sectionLabel}>TASK COMPLETION</Text>
        <View style={styles.statsRow}>
          <View style={styles.statCard}><Text style={styles.statValue}>{tasks.length}</Text><Text style={styles.statLabel}>TOTAL</Text></View>
          <View style={styles.statCard}><Text style={styles.statValue}>{completed}</Text><Text style={styles.statLabel}>COMPLETED</Text></View>
          <View style={styles.statCard}><Text style={styles.statValue}>{inProgress}</Text><Text style={styles.statLabel}>IN PROGRESS</Text></View>
          <View style={styles.statCard}><Text style={[styles.statValue, overdue > 0 && { color: palette.danger }]}>{overdue}</Text><Text style={styles.statLabel}>OVERDUE</Text></View>
        </View>
        <View style={styles.productivity}><View style={styles.productivityTop}><Text style={styles.productivityTitle}>Productivity overview</Text><Text style={styles.productivityNumber}>{completionRate}%</Text></View><View style={styles.productivityTrack}><View style={[styles.productivityFill, { width: `${completionRate}%` }]} /></View><Text style={styles.productivityCaption}>{completed} of {tasks.length} tasks completed</Text></View>

        <Text style={styles.sectionLabel}>PREFERENCES</Text>
        <View style={styles.settingsCard}>
          <Text style={styles.groupLabel}>LANGUAGE & APPEARANCE</Text>
          <SettingRow styles={styles} icon={Globe2} title="Language preferences" detail="Preferred app language" value={preferences.appLanguage} onPress={() => setOptionKey('appLanguage')} />
          <Divider styles={styles} />
          <SettingRow styles={styles} icon={Languages} title="Default voice language" detail="Used by the voice assistant" value={preferences.voiceLanguage} onPress={() => setOptionKey('voiceLanguage')} />
          <Divider styles={styles} />
          <SettingRow styles={styles} icon={preferences.theme === 'Dark' ? Moon : Sun} title="Theme selection" detail="Light, dark, or follow device" value={preferences.theme} onPress={() => setOptionKey('theme')} />
          <Text style={styles.groupLabel}>NOTIFICATIONS</Text>
          <View style={styles.switchGroup}>{notificationOptions.map((item, index) => <View key={item.key}><PreferenceSwitch styles={styles} label={item.label} detail={item.detail} value={preferences[item.key]} onValueChange={(value) => updatePreference(item.key, value)} disabled={item.key !== 'notificationsEnabled' && !preferences.notificationsEnabled} /><Divider styles={styles} visible={index < notificationOptions.length - 1} /></View>)}</View>
          <Text style={styles.groupLabel}>REMINDERS</Text>
          <PreferenceSwitch styles={styles} label="Default reminders for new tasks" detail="Start new task forms with reminders enabled" value={preferences.defaultReminders} onValueChange={(value) => updatePreference('defaultReminders', value)} />
          <Divider styles={styles} />
          <SettingRow styles={styles} icon={CalendarClock} title="Manage reminder schedules" detail="Edit task reminder times" onPress={openReminderManager} />
        </View>

        <Text style={styles.sectionLabel}>ACCOUNT & SUPPORT</Text>
        <View style={styles.settingsCard}>
          <SettingRow styles={styles} icon={UserRound} title="Account settings" detail="Local profile and account connection" onPress={() => openInfo('account')} /><Divider styles={styles} />
          <SettingRow styles={styles} icon={ShieldCheck} title="Privacy settings" detail="Review local data handling" onPress={() => openInfo('privacy')} /><Divider styles={styles} />
          <SettingRow styles={styles} icon={CircleHelp} title="Help and support" detail="Get help with the app" onPress={() => openInfo('help')} /><Divider styles={styles} />
          <SettingRow styles={styles} icon={Info} title="About the application" detail="Version and app information" onPress={() => openInfo('about')} />
        </View>
        <Pressable accessibilityRole="button" onPress={() => setLogoutVisible(true)} style={styles.logout}><LogOut color={palette.danger} size={16} /><Text style={styles.logoutText}>Log out</Text></Pressable>
        <Text style={styles.version}>AIVA · VERSION 1.0.0</Text>
      </ScrollView>

      <Modal visible={editVisible} transparent animationType="slide" onRequestClose={() => setEditVisible(false)}>
        <View style={styles.modalBackdrop}><View style={styles.modalCard}>
          <ModalHeader styles={styles} title="Edit profile" subtitle="These details are saved on this device." onClose={() => setEditVisible(false)} />
          <Text style={styles.inputLabel}>FULL NAME</Text><TextInput accessibilityLabel="Full name" value={draftName} onChangeText={setDraftName} placeholder="Your full name" placeholderTextColor={palette.muted} style={styles.input} autoCapitalize="words" />
          <Text style={styles.inputLabel}>EMAIL ADDRESS</Text><TextInput accessibilityLabel="Email address" value={draftEmail} onChangeText={setDraftEmail} placeholder="you@example.com" placeholderTextColor={palette.muted} style={styles.input} keyboardType="email-address" autoCapitalize="none" />
          <Pressable accessibilityRole="button" onPress={choosePhoto} style={styles.photoButton}><UserRound color={palette.primary} size={16} /><Text style={styles.photoButtonText}>{draftPhoto ? 'Change profile photo' : 'Choose profile photo'}</Text></Pressable>
          <PrimaryButton label="Save profile" icon={Check} onPress={saveProfile} style={styles.modalButton} /><SecondaryButton label="Cancel" onPress={() => setEditVisible(false)} style={styles.secondaryModalButton} />
        </View></View>
      </Modal>

      <Modal visible={Boolean(optionKey)} transparent animationType="fade" onRequestClose={() => setOptionKey(null)}>
        <View style={styles.modalBackdrop}><View style={styles.modalCard}><ModalHeader styles={styles} title={optionSets[optionKey]?.title || 'Choose an option'} onClose={() => setOptionKey(null)} />
          {optionSets[optionKey]?.options.map((option) => <Pressable key={option} accessibilityRole="radio" accessibilityState={{ selected: preferences[optionKey] === option }} onPress={() => selectOption(option)} style={[styles.optionRow, preferences[optionKey] === option && styles.optionSelected]}><Text style={styles.optionText}>{option}</Text>{preferences[optionKey] === option ? <Check color={palette.primary} size={17} /> : null}</Pressable>)}
          {optionKey === 'appLanguage' ? <Text style={styles.modalSubtitle}>Saved as your preference. Full interface translation can be connected with localization.</Text> : null}
        </View></View>
      </Modal>

      <Modal visible={Boolean(info)} transparent animationType="fade" onRequestClose={() => setInfo(null)}>
        <View style={styles.modalBackdrop}><View style={styles.modalCard}><ModalHeader styles={styles} title={info?.title || ''} onClose={() => setInfo(null)} /><Text style={styles.infoCopy}>{info?.text}</Text><PrimaryButton label="Done" onPress={() => setInfo(null)} style={styles.modalButton} /></View></View>
      </Modal>

      <Modal visible={logoutVisible} transparent animationType="fade" onRequestClose={() => setLogoutVisible(false)}>
        <View style={styles.modalBackdrop}><View style={styles.modalCard}><ModalHeader styles={styles} title="Log out?" onClose={() => setLogoutVisible(false)} /><Text style={styles.infoCopy}>Authentication is not connected, so there is no signed-in session to end yet. Your local profile and preferences will stay on this device.</Text><PrimaryButton label="Close" onPress={() => setLogoutVisible(false)} style={styles.modalButton} /></View></View>
      </Modal>
    </>
  );
}

function SettingRow({ styles, icon: Icon, title, detail, value, onPress }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={styles.row}><View style={styles.rowIcon}><Icon color={colors.primary} size={16} /></View><View style={styles.rowCopy}><Text style={styles.rowTitle}>{title}</Text><Text style={styles.rowDetail}>{detail}</Text></View>{value ? <Text numberOfLines={1} style={styles.rowValue}>{value}</Text> : null}<ChevronRight color={colors.muted} size={16} /></Pressable>;
}
function PreferenceSwitch({ styles, label, detail, value, onValueChange, disabled }) {
  return <View style={[styles.switchRow, disabled && { opacity: 0.45 }]}><View style={styles.switchCopy}><Text style={styles.switchTitle}>{label}</Text><Text style={styles.switchDetail}>{detail}</Text></View><Switch disabled={disabled} value={Boolean(value)} onValueChange={onValueChange} accessibilityLabel={label} trackColor={{ false: '#D8D5E1', true: '#C7BDF3' }} thumbColor={value ? colors.primary : '#FFFFFF'} />
  </View>;
}
function Divider({ styles, visible = true }) { return visible ? <View style={styles.divider} /> : null; }
function ModalHeader({ styles, title, subtitle, onClose }) {
  return <View style={styles.modalHeader}><View style={{ flex: 1 }}><Text style={styles.modalTitle}>{title}</Text>{subtitle ? <Text style={styles.modalSubtitle}>{subtitle}</Text> : null}</View><Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} style={styles.closeButton}><X color={colors.muted} size={17} /></Pressable></View>;
}
