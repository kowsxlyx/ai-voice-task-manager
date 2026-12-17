const withHoursFromNow = (hours) => {
  const date = new Date();
  date.setHours(date.getHours() + hours);
  date.setMinutes(Math.round(date.getMinutes() / 5) * 5, 0, 0);
  return date;
};

const formatTime = (date) => date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

export const tasks = [
  {
    id: 'task-1', title: 'Review the Q4 product roadmap', description: 'Align launch milestones with design and engineering before the review.',
    time: formatTime(withHoursFromNow(2)), dueAt: withHoursFromNow(2).toISOString(), priority: 'High', category: 'Work', completed: false, reminderEnabled: true,
  },
  {
    id: 'task-2', title: 'Send project update to Olivia', description: 'Share the latest progress, open questions, and next steps.',
    time: formatTime(withHoursFromNow(4)), dueAt: withHoursFromNow(4).toISOString(), priority: 'Medium', category: 'Work', completed: false, reminderEnabled: false,
  },
  {
    id: 'task-3', title: 'Pick up groceries for dinner', description: 'Remember the ingredients for tonight’s meal.',
    time: formatTime(withHoursFromNow(6)), dueAt: withHoursFromNow(6).toISOString(), priority: 'Low', category: 'Personal', completed: true, reminderEnabled: true,
  },
  {
    id: 'task-4', title: 'Prepare notes for the weekly sync', description: 'Collect decisions and agenda items for Friday’s team meeting.',
    time: formatTime(withHoursFromNow(28)), dueAt: withHoursFromNow(28).toISOString(), priority: 'Medium', category: 'Meeting', completed: false, reminderEnabled: true,
  },
  {
    id: 'task-5', title: 'Read the voice UX research summary', description: 'Highlight three useful takeaways for the product team.',
    time: formatTime(withHoursFromNow(40)), dueAt: withHoursFromNow(40).toISOString(), priority: 'Low', category: 'Study', completed: false, reminderEnabled: false,
  },
  {
    id: 'task-6', title: 'Send the updated proposal to Emma', description: 'Attach the revised timeline and confirm the review window.',
    time: formatTime(withHoursFromNow(-4)), dueAt: withHoursFromNow(-4).toISOString(), priority: 'High', category: 'Work', completed: false, reminderEnabled: true,
  },
];

export const taskCategories = ['Work', 'Personal', 'Meeting', 'Study', 'Shopping', 'Other'];
