import type { AppData, Milestone, Professor } from '../../shared/types';

export interface TrackerSummary {
  totalJournals: number;
  targetJournalCount: number;
  annotatedOrSynthesizedCount: number;
  progressPercent: number;
  professorsNeedingFollowUp: Professor[];
  upcomingMilestones: Milestone[];
  completedMilestones: number;
  totalMilestones: number;
}

export function computeTrackerSummary(data: AppData, todayIso?: string): TrackerSummary {
  const today = todayIso || new Date().toISOString().slice(0, 10);
  const totalJournals = data.journals.length;
  const annotatedOrSynthesizedCount = data.journals.filter(
    (j) => j.status === 'annotated' || j.status === 'synthesized'
  ).length;

  const target = data.targetJournalCount > 0 ? data.targetJournalCount : 20;
  const progressPercent = Math.min(100, Math.round((annotatedOrSynthesizedCount / target) * 100));

  const professorsNeedingFollowUp = data.professors.filter((p) => {
    if (p.contactStatus === 'follow_up_needed') {
      return true;
    }
    if (p.contactStatus === 'sent' && p.followUpDate && p.followUpDate <= today) {
      return true;
    }
    return false;
  });

  const upcomingMilestones = data.milestones
    .filter((m) => !m.completed)
    .sort((a, b) => (a.dueDate || '9999-12-31').localeCompare(b.dueDate || '9999-12-31'))
    .slice(0, 5);

  return {
    totalJournals,
    targetJournalCount: target,
    annotatedOrSynthesizedCount,
    progressPercent,
    professorsNeedingFollowUp,
    upcomingMilestones,
    completedMilestones: data.milestones.filter((m) => m.completed).length,
    totalMilestones: data.milestones.length
  };
}
