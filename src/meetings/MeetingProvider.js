import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { sampleMeetings } from './meetingData';

export const MeetingContext = createContext(null);

export function MeetingProvider({ children }) {
  const [meetings, setMeetings] = useState(sampleMeetings);
  const [loaded, setLoaded] = useState(false);
  const changedDuringLoad = useRef(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem('aiva.meetings.v1').then((stored) => {
      if (!active || !stored) return;
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length) setMeetings((current) => {
        if (!changedDuringLoad.current) return parsed;
        const currentIds = new Set(current.map((meeting) => meeting.id));
        return [...current, ...parsed.filter((meeting) => !currentIds.has(meeting.id))];
      });
    }).catch(() => {
      // Keep demo meetings available if local history cannot be read.
    }).finally(() => { if (active) setLoaded(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem('aiva.meetings.v1', JSON.stringify(meetings)).catch(() => {});
  }, [loaded, meetings]);
  const addMeeting = useCallback((meeting) => {
    const created = { ...meeting, id: `meeting-${Date.now()}-${Math.floor(Math.random() * 9999)}` };
    changedDuringLoad.current = true;
    setMeetings((items) => [created, ...items]);
    return created.id;
  }, []);
  const updateMeeting = useCallback((id, updates) => {
    changedDuringLoad.current = true;
    setMeetings((items) => items.map((meeting) => meeting.id === id ? { ...meeting, ...updates } : meeting));
  }, []);
  const value = useMemo(() => ({ meetings, addMeeting, updateMeeting }), [meetings, addMeeting, updateMeeting]);
  return <MeetingContext.Provider value={value}>{children}</MeetingContext.Provider>;
}
