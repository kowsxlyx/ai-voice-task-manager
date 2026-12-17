const samples = [
  'Remind me to submit my assignment tomorrow at 10 AM.',
  'நாளைக்கு காலை 10 மணிக்கு assignment submit பண்ணணும்.',
  'Tomorrow meeting irukku, morning 9 manikku remind pannunga.',
];

function getDueDate(text) {
  const date = new Date();
  if (/day after tomorrow|நாளை மறுநாள்/i.test(text)) date.setDate(date.getDate() + 2);
  else if (/tomorrow|நாளை|நாளைக்கு/i.test(text)) date.setDate(date.getDate() + 1);
  else if (!/today|இன்று/i.test(text)) date.setDate(date.getDate() + 1);
  const clock = text.match(/\b(1[0-2]|0?[1-9])(?::([0-5]\d))?\s*(a\.?m\.?|p\.?m\.?)?/i) || text.match(/(1[0-2]|0?[1-9])\s*(?:மணிக்கு|manikku)/i);
  let hour = clock ? Number(clock[1]) : 9;
  const minute = clock ? Number(clock[2] || 0) : 0;
  const suffix = clock ? (clock[3] || '').toLowerCase() : '';
  const morning = /காலை|morning/i.test(text);
  const evening = /மாலை|இரவு|evening|night/i.test(text);
  if (suffix.includes('p') || (evening && hour < 12)) hour = (hour % 12) + 12;
  else if ((suffix.includes('a') || morning) && hour === 12) hour = 0;
  date.setHours(hour, minute, 0, 0);
  return date;
}

export function extractTaskDraft(rawText) {
  const sourceText = rawText.trim();
  const category = /meeting|sync|call|மீட்டிங்/i.test(sourceText) ? 'Meeting'
    : /assignment|study|exam|homework|படிக்க/i.test(sourceText) ? 'Study'
      : /buy|shopping|grocer|வாங்க/i.test(sourceText) ? 'Shopping'
        : /submit|project|work|report|email|send/i.test(sourceText) ? 'Work' : 'Personal';
  const priority = /urgent|asap|important|முக்கியம்/i.test(sourceText) ? 'High'
    : /when possible|not urgent|low priority/i.test(sourceText) ? 'Low' : 'Medium';
  let title = sourceText.replace(/^remind me to\s*/i, '').replace(/^please\s*/i, '')
    .replace(/\b(?:tomorrow|today|day after tomorrow)\b/ig, '')
    .replace(/\b(?:at\s*)?\d{1,2}(?::\d{2})?\s*(?:a\.?m\.?|p\.?m\.?)\b/ig, '')
    .replace(/\b(?:morning|afternoon|evening)\b/ig, '')
    .replace(/\d{1,2}\s*(?:manikku|மணிக்கு)/ig, '')
    .replace(/\b(?:remind pannunga|remind me|பண்ணணும்)\b/ig, '')
    .replace(/நாளைக்கு|நாளை|காலை|மாலை/g, '').replace(/[,.!?]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
  if (!title) title = sourceText;
  title = title.charAt(0).toUpperCase() + title.slice(1);
  return { title: title.slice(0, 100), description: sourceText, category, priority, dueAt: getDueDate(sourceText).toISOString(), reminderEnabled: /remind|reminder|நினைவூட்டு|பண்ணணும்/i.test(sourceText), sourceText };
}

export { samples as suggestedVoiceCommands };
