const commitmentPattern = /\b(i will|i['’]ll|we will|we['’]ll|need to|action item|follow up|follow-up|send|share|review|prepare|complete|update|schedule|by\s+\w+)\b|பண்ணுவேன்|செய்வேன்/i;
const decisionPattern = /\b(decided|decision|agreed|agree to|approved|will ship|will launch|confirmed|confirm that)\b|முடிவு|ஒப்புக்கொண்ட/i;

function guessDeadline(line) {
  const relative = line.match(/\b(today|tomorrow|next week)\b/i)?.[1]?.toLowerCase();
  const day = line.match(/\b(?:by|before)\s+(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/i)?.[1];
  const date = new Date();
  if (relative === 'today') date.setDate(date.getDate());
  else if (relative === 'tomorrow') date.setDate(date.getDate() + 1);
  else if (relative === 'next week') date.setDate(date.getDate() + 7);
  else if (day) {
    const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    let delta = (weekdays.indexOf(day) - date.getDay() + 7) % 7;
    if (!delta) delta = 7;
    date.setDate(date.getDate() + delta);
  } else return null;
  date.setHours(17, 0, 0, 0);
  return date.toISOString();
}

export function createMeetingDraft(transcript) {
  const lines = transcript.split(/\n+|(?<=[.!?])\s+/).map((line) => line.trim()).filter(Boolean);
  const stripSpeaker = (line) => line.replace(/^[^:]{1,36}:\s*/, '').trim();
  const points = lines.slice(0, 5).map(stripSpeaker).filter((line) => line.length > 12);
  const decisions = lines.filter((line) => decisionPattern.test(line)).map(stripSpeaker).slice(0, 5);
  const actionLines = lines.filter((line) => commitmentPattern.test(line)).slice(0, 6);
  const actions = actionLines.map((line, index) => {
    const assignee = line.match(/^([^:]{1,36}):\s*/)?.[1]?.trim() || 'Unassigned';
    const title = stripSpeaker(line).replace(/^(i will|i'll|we will|we'll)\s+/i, '').replace(/[.!?]+$/, '');
    return { id: `draft-action-${Date.now()}-${index}`, title: title || stripSpeaker(line), assignee, deadline: guessDeadline(line), priority: /urgent|asap|high priority/i.test(line) ? 'High' : /low priority/i.test(line) ? 'Low' : 'Medium', taskCreated: false };
  });
  return {
    overview: points.slice(0, 2).join(' '),
    points,
    decisions,
    actions,
    transcript,
  };
}
