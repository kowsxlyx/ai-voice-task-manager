import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import useAudioCapture from '../hooks/useAudioCapture';
import useProfileSettings from '../hooks/useProfileSettings';
import { extractTaskDraft } from './extractTaskDraft';

export const VoiceContext = createContext(null);

export function VoiceProvider({ children }) {
  const capture = useAudioCapture();
  const { preferences } = useProfileSettings();
  const [mode, setMode] = useState('idle');
  const [language, setLanguage] = useState('Auto-detect');
  const [transcript, setTranscript] = useState('');
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);
  const [recordingUri, setRecordingUri] = useState(null);

  useEffect(() => { setLanguage(preferences.voiceLanguage); }, [preferences.voiceLanguage]);

  const startRecording = useCallback(async () => {
    const previousVoiceCaptureFinished = capture.owner === 'voice' && ['stopped', 'error'].includes(capture.status);
    if ((capture.owner && !previousVoiceCaptureFinished) || mode === 'recording' || mode === 'requesting') return false;
    setError(''); setDraft(null); setTranscript(''); setRecordingUri(null); setMode('requesting');
    const started = await capture.start('voice');
    if (started) { setMode('recording'); return true; }
    setError(capture.error || 'Recording could not start.'); setMode('idle'); return false;
  }, [capture, mode]);

  const stopRecording = useCallback(async () => {
    if (capture.owner !== 'voice' || !['recording', 'paused'].includes(capture.status)) return;
    setMode('processing');
    try {
      const uri = await capture.stop('voice');
      if (!uri) throw new Error('No audio file was produced.');
      setRecordingUri(uri);
      setMode('captured');
      setError('Recording captured. Speech-to-text is not connected yet. Enter what you said below to prepare a task draft.');
    } catch (e) {
      setError('The recording could not be finalized. Please try again.'); setMode('idle');
    }
  }, [capture]);

  const cancelRecording = useCallback(async () => {
    await capture.cancel('voice');
    setMode('idle'); setTranscript(''); setDraft(null); setError(''); setRecordingUri(null);
  }, [capture]);

  const analyzeText = useCallback(async (text = transcript, source = 'manual') => {
    const cleanText = text.trim();
    if (!cleanText) {
      setError('No speech text to review. Type what you said, or try one of the example commands.'); return null;
    }
    setTranscript(cleanText); setError(''); setMode('processing');
    await new Promise((resolve) => setTimeout(resolve, 650));
    const nextDraft = { ...extractTaskDraft(cleanText), voiceSource: source };
    setDraft(nextDraft); setMode('preview');
    setHistory((items) => [{ id: `voice-${Date.now()}`, text: cleanText, createdAt: new Date().toISOString(), source, draft: nextDraft }, ...items].slice(0, 12));
    return nextDraft;
  }, [transcript]);

  const reset = useCallback(() => { capture.clear('voice'); setMode('idle'); setTranscript(''); setDraft(null); setError(''); setRecordingUri(null); }, [capture]);
  const clearDraft = useCallback(() => { capture.clear('voice'); setDraft(null); setMode('captured'); setError(''); }, [capture]);
  const value = useMemo(() => ({
    mode, language, setLanguage, transcript, setTranscript, draft, error, history, recordingUri,
    durationMillis: capture.owner === 'voice' ? capture.durationMillis : 0, isRecording: capture.owner === 'voice' && capture.status === 'recording',
    captureOwner: capture.owner, captureStatus: capture.status,
    startRecording, stopRecording, cancelRecording, analyzeText, reset, clearDraft,
  }), [mode, language, transcript, draft, error, history, recordingUri, capture, startRecording, stopRecording, cancelRecording, analyzeText, reset, clearDraft]);
  return <VoiceContext.Provider value={value}>{children}</VoiceContext.Provider>;
}
