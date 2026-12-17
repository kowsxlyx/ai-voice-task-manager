function daysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(10, 15, 0, 0);
  return date.toISOString();
}

function daysAhead(days, hour = 16) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
}

export const sampleMeetings = [
  {
    id: 'meeting-demo-roadmap', title: 'Q4 Product Roadmap Sync', date: daysAgo(1), durationSeconds: 34 * 60 + 18,
    source: 'sample', status: 'summary', isSample: true,
    overview: 'The product team aligned on the Q4 launch sequence, agreed to ship the onboarding improvements first, and assigned owners for the pricing and analytics workstreams.',
    transcript: 'Maya: Let’s confirm the order for the Q4 launch.\n\nOlivia: Onboarding is ready for a final design pass. We can include the activation checklist in the first release.\n\nNoah: I’ll review the pricing page with finance by Thursday.\n\nMaya: Great. Let’s keep analytics instrumentation in the same milestone and review the numbers next Monday.',
    points: ['Onboarding improvements are ready for a final design pass.', 'Pricing page needs finance review before launch.', 'Analytics instrumentation will ship in the same milestone.'],
    decisions: ['Ship the activation checklist with the first Q4 release.', 'Review launch analytics at the next Monday check-in.'],
    actions: [
      { id: 'roadmap-action-1', title: 'Complete final onboarding design review', assignee: 'Olivia Chen', deadline: daysAhead(2, 16), priority: 'High', taskCreated: false },
      { id: 'roadmap-action-2', title: 'Review pricing page with Finance', assignee: 'Noah Patel', deadline: daysAhead(3, 12), priority: 'Medium', taskCreated: false },
      { id: 'roadmap-action-3', title: 'Prepare analytics launch check-in', assignee: 'Maya Rivera', deadline: daysAhead(5, 10), priority: 'Low', taskCreated: false },
    ],
  },
  {
    id: 'meeting-demo-design', title: 'Weekly Design Review', date: daysAgo(3), durationSeconds: 22 * 60 + 42,
    source: 'sample', status: 'summary', isSample: true,
    overview: 'Design and engineering reviewed the mobile task flow, clarified the empty-state behavior, and agreed on a short accessibility review before implementation handoff.',
    transcript: 'Maya: Today we are reviewing the task creation flow.\n\nSam: The category selector is clear. The empty state should include one example task to help first-time users.\n\nPriya: I will check the contrast and focus order on the form.\n\nMaya: Let’s share the final handoff after that review.',
    points: ['Task form hierarchy is clear in the current prototype.', 'An example task will be added to the first-run empty state.', 'Accessibility review is the remaining handoff item.'],
    decisions: ['Include an example task in the empty state.', 'Complete contrast and focus-order checks before handoff.'],
    actions: [
      { id: 'design-action-1', title: 'Add an example task to the empty state', assignee: 'Sam Lee', deadline: daysAhead(1, 15), priority: 'Medium', taskCreated: false },
      { id: 'design-action-2', title: 'Review contrast and keyboard focus order', assignee: 'Priya Shah', deadline: daysAhead(2, 11), priority: 'High', taskCreated: false },
    ],
  },
];
