import { useCallback, useEffect, useState } from 'react';
import { Alert, Platform, SafeAreaView, StyleSheet } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import MeetingsHomeView from './MeetingsHomeView';
import MeetingRecordingView from './MeetingRecordingView';
import MeetingSummaryView from './MeetingSummaryView';
import useMeetings from '../hooks/useMeetings';
import useAudioCapture from '../hooks/useAudioCapture';
import { colors } from '../constants/theme';

export default function MeetingAssistantScreen({ navigation, route }) {
  const { meetings, addMeeting, updateMeeting } = useMeetings();
  const capture = useAudioCapture();
  const [view, setView] = useState('home');
  const [selectedId, setSelectedId] = useState(null);
  const [actionError, setActionError] = useState('');
  const selectedMeeting = meetings.find((meeting) => meeting.id === selectedId);

  useEffect(() => {
    const meetingId = route.params?.meetingId;
    if (meetingId && meetings.some((meeting) => meeting.id === meetingId)) {
      setSelectedId(meetingId); setView('summary');
      navigation.setParams({ meetingId: undefined });
    }
  }, [route.params?.meetingId, meetings, navigation]);

  const persistAudio = async (uri, name) => {
    if (!uri || Platform.OS === 'web' || !FileSystem.documentDirectory) return uri;
    const directory = `${FileSystem.documentDirectory}meeting-audio/`;
    const extension = name?.match(/\.(m4a|mp3|wav|aac|ogg|flac|webm)$/i)?.[0] || uri.match(/\.(m4a|mp3|wav|aac|ogg|flac|webm)(?:\?|$)/i)?.[0] || '.m4a';
    const safeName = `meeting-${Date.now()}${extension.toLowerCase()}`;
    const destination = `${directory}${safeName}`;
    try {
      const directoryInfo = await FileSystem.getInfoAsync(directory);
      if (!directoryInfo.exists) await FileSystem.makeDirectoryAsync(directory, { intermediates: true });
      await FileSystem.copyAsync({ from: uri, to: destination });
      return destination;
    } catch (e) { return uri; }
  };

  const startRecording = useCallback(async () => {
    setActionError('');
    if (capture.owner === 'meeting') { setView('recording'); return; }
    if (capture.owner) {
      const message = capture.status === 'stopped' ? 'Review or discard the stopped Voice Assistant capture before starting a meeting recording.' : 'Stop the active Voice Assistant recording before starting a meeting recording.';
      setActionError(message);
      if (Platform.OS !== 'web') Alert.alert('Microphone is in use', message);
      return;
    }
    setView('recording');
    await capture.start('meeting');
  }, [capture]);

  const saveRecording = async (title, uri, durationMillis) => {
    const persistentUri = await persistAudio(uri, `${title}.m4a`);
    const id = addMeeting({
      title, date: new Date().toISOString(), durationSeconds: Math.floor((durationMillis || 0) / 1000),
      source: 'recording', audioUri: persistentUri, status: 'audio-only', isSample: false,
      overview: '', transcript: '', points: [], decisions: [], actions: [],
    });
    capture.clear('meeting');
    setSelectedId(id); setView('summary');
  };

  const uploadAudio = async () => {
    setActionError('');
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: 'audio/*', copyToCacheDirectory: true, multiple: false });
      if (result.canceled) return;
      const asset = result.assets?.[0];
      if (!asset) return;
      const audioFile = asset.mimeType?.startsWith('audio/') || /\.(mp3|m4a|wav|aac|ogg|flac|opus)$/i.test(asset.name || '');
      if (!audioFile) {
        const message = 'Choose an MP3, M4A, WAV, AAC, OGG, or FLAC recording.';
        setActionError(message);
        if (Platform.OS !== 'web') Alert.alert('Choose an audio file', message);
        return;
      }
      const persistentUri = await persistAudio(asset.uri, asset.name);
      const id = addMeeting({
        title: (asset.name || 'Uploaded meeting audio').replace(/\.[^.]+$/, ''), date: new Date().toISOString(), durationSeconds: null,
        source: 'upload', audioUri: persistentUri, audioName: asset.name, status: 'audio-only', isSample: false,
        overview: '', transcript: '', points: [], decisions: [], actions: [],
      });
      setSelectedId(id); setView('summary');
    } catch (e) {
      const message = 'This audio file could not be added. Try another file.';
      setActionError(message);
      if (Platform.OS !== 'web') Alert.alert('Upload failed', message);
    }
  };

  const selectedBack = () => setView('home');
  const cancelRecording = async () => { await capture.cancel('meeting'); setView('home'); };

  return (
    <SafeAreaView style={styles.screen}>
      {view === 'home' ? <MeetingsHomeView meetings={meetings} capture={capture} notice={actionError} onStart={startRecording} onUpload={uploadAudio} onSelect={(id) => { setActionError(''); setSelectedId(id); setView('summary'); }} onResumeRecording={() => setView('recording')} onResolveVoiceCapture={() => navigation.navigate('Voice')} /> : null}
      {view === 'recording' ? <MeetingRecordingView capture={capture} onBack={selectedBack} onSave={saveRecording} onCancel={cancelRecording} /> : null}
      {view === 'summary' && selectedMeeting ? <MeetingSummaryView key={selectedMeeting.id} meeting={selectedMeeting} capture={capture} onBack={selectedBack} onUpdate={(updates) => updateMeeting(selectedMeeting.id, updates)} /> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ screen: { flex: 1, backgroundColor: colors.background } });
