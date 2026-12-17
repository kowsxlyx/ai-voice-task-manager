import { useContext } from 'react';
import { AudioCaptureContext } from '../audio/AudioCaptureProvider';

export default function useAudioCapture() {
  const context = useContext(AudioCaptureContext);
  if (!context) throw new Error('useAudioCapture must be used inside AudioCaptureProvider.');
  return context;
}
