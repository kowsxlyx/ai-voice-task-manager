import { useContext } from 'react';
import { VoiceContext } from '../voice/VoiceProvider';

export default function useVoiceAssistant() {
  const context = useContext(VoiceContext);
  if (!context) throw new Error('useVoiceAssistant must be used inside VoiceProvider.');
  return context;
}
