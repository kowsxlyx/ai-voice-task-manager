import { createContext, useCallback, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioRecorder, useAudioRecorderState } from 'expo-audio';

export const AudioCaptureContext = createContext(null);

export function AudioCaptureProvider({ children }) {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder, 250);
  const [owner, setOwner] = useState(null);
  const [status, setStatus] = useState('idle');
  const [uri, setUri] = useState(null);
  const [error, setError] = useState('');
  const lock = useRef(false);
  const generation = useRef(0);

  const start = useCallback(async (nextOwner) => {
    const canReplaceFinished = owner === nextOwner && ['stopped', 'error'].includes(status);
    if (!nextOwner || lock.current || (owner && owner !== nextOwner) || (owner && !canReplaceFinished) || recorder.isRecording) {
      if (owner && owner !== nextOwner) setError('Another recording is active. Stop it before starting a new one.');
      return false;
    }
    lock.current = true;
    const attempt = ++generation.current;
    let started = false;
    setOwner(nextOwner); setStatus('requesting'); setError(''); setUri(null);
    try {
      const permission = await requestRecordingPermissionsAsync();
      if (attempt !== generation.current) return false;
      if (!permission.granted) throw new Error('Microphone access was denied. Allow microphone access in device settings and try again.');
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      if (attempt !== generation.current) return false;
      recorder.record();
      started = true;
      setStatus('recording');
      return true;
    } catch (e) {
      if (attempt === generation.current) {
        const fallback = Platform.OS === 'web' ? 'Microphone recording could not start. Check browser microphone access and try again.' : 'Recording could not start. Check microphone access and try again.';
        setError(e?.message || fallback); setStatus('error'); setOwner(null);
      }
      return false;
    } finally {
      if (!started || attempt !== generation.current) lock.current = false;
    }
  }, [owner, status, recorder]);

  const pause = useCallback((requestedOwner) => {
    if (owner !== requestedOwner || status !== 'recording') return false;
    try { recorder.pause(); setStatus('paused'); return true; }
    catch (e) { setError('Recording could not be paused.'); return false; }
  }, [owner, status, recorder]);

  const resume = useCallback((requestedOwner) => {
    if (owner !== requestedOwner || status !== 'paused') return false;
    try { recorder.record(); setStatus('recording'); return true; }
    catch (e) { setError('Recording could not resume.'); return false; }
  }, [owner, status, recorder]);

  const stop = useCallback(async (requestedOwner) => {
    if (owner !== requestedOwner || !['recording', 'paused'].includes(status)) return null;
    const attempt = generation.current;
    setStatus('processing');
    try {
      await recorder.stop();
      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
      if (attempt !== generation.current) return null;
      const finalUri = recorder.uri || null;
      setUri(finalUri); setStatus('stopped'); lock.current = false;
      return finalUri;
    } catch (e) {
      setError('The recording could not be finalized. Please try again.'); setStatus('error'); lock.current = false;
      return null;
    }
  }, [owner, status, recorder]);

  const cancel = useCallback(async (requestedOwner) => {
    if (owner !== requestedOwner) return;
    generation.current += 1;
    try {
      if (['recording', 'paused', 'processing'].includes(status)) await recorder.stop();
      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
    } catch (e) { /* best-effort recorder cleanup */ }
    lock.current = false; setOwner(null); setStatus('idle'); setUri(null); setError('');
  }, [owner, status, recorder]);

  const clear = useCallback((requestedOwner) => {
    if (owner !== requestedOwner || status === 'recording' || status === 'paused') return;
    lock.current = false; setOwner(null); setStatus('idle'); setUri(null); setError('');
  }, [owner, status]);

  const value = useMemo(() => ({ owner, status, uri, error, durationMillis: recorderState.durationMillis || 0, start, pause, resume, stop, cancel, clear }), [owner, status, uri, error, recorderState.durationMillis, start, pause, resume, stop, cancel, clear]);
  return <AudioCaptureContext.Provider value={value}>{children}</AudioCaptureContext.Provider>;
}
