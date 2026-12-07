import { describe, expect, it } from 'vitest';
import { createSampleAppData } from '../src/shared/sampleData';
import { computeTrackerSummary } from '../src/renderer/utils/trackerStats';

describe('trackerStats', () => {
  it('counts annotated/synthesized journals and detects follow-up professors', () => {
    const sample = createSampleAppData();
    const summary = computeTrackerSummary(sample, '2026-12-07');

    expect(summary.totalJournals).toBe(3);
    expect(summary.annotatedOrSynthesizedCount).toBe(2);
    expect(summary.progressPercent).toBe(10);
    expect(summary.professorsNeedingFollowUp).toHaveLength(1);
    expect(summary.professorsNeedingFollowUp[0].id).toBe('prof-1');
    expect(summary.upcomingMilestones.length).toBeGreaterThan(0);
  });
});
