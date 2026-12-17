import { useContext } from 'react';
import { MeetingContext } from '../meetings/MeetingProvider';

export default function useMeetings() {
  const context = useContext(MeetingContext);
  if (!context) throw new Error('useMeetings must be used inside MeetingProvider.');
  return context;
}
