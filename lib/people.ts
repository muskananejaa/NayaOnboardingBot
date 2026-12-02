// Summary-card shape for the People dashboard and the progress report.
import { derive, PHASE_LABELS, taskTitle } from './journey';

export type StatusBucket = 'blocked' | 'complete' | 'active';

export type PersonCard = {
  id: string;
  name: string;
  email: string;
  journey_label: string;
  current_phase: string;
  owner: string;
  status_label: string;
  status_bucket: StatusBucket;
  progress_pct: number;
  next_action: string;
  blocked_on: string[];
  last_activity: number;
};

export function analystToCard(u: any): PersonCard {
  const d = derive(u);
  let bucket: StatusBucket = 'active';
  if (d.complete) bucket = 'complete';
  else if (d.blocked.length > 0) bucket = 'blocked';

  return {
    id: u.user_id,
    name: u.user_name,
    email: u.user_email || '',
    journey_label: u.hire_type === 'entry' ? 'Entry Analyst' : 'Lateral Analyst',
    current_phase: PHASE_LABELS[u.phase as keyof typeof PHASE_LABELS] || u.phase,
    owner: u.coach_name || u.buddy_name || 'Unassigned',
    status_label: d.complete ? 'Complete' : d.blocked.length > 0 ? 'Blocked' : d.stalled ? 'Stalled' : 'On track',
    status_bucket: bucket,
    progress_pct: d.requiredPct,
    next_action: d.nextRequired ? taskTitle(d.nextRequired) : '',
    blocked_on: d.blocked.map(taskTitle),
    last_activity: u.last_saved || 0,
  };
}

export function timeSince(ts: number): string {
  if (!ts) return 'never';
  const mins = Math.floor((Date.now() - ts) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}
