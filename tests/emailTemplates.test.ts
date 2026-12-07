import { describe, expect, it } from 'vitest';
import { createSampleAppData } from '../src/shared/sampleData';
import {
  EMAIL_TEMPLATES,
  buildMailtoUrl,
  renderEmailTemplate
} from '../src/renderer/utils/emailTemplates';

describe('emailTemplates', () => {
  it('renders professor and journal placeholders into subject and body', () => {
    const sample = createSampleAppData();
    const prof = sample.professors[0];
    const journal = sample.journals[0];
    const template = EMAIL_TEMPLATES[0];

    const rendered = renderEmailTemplate(template, prof, journal);

    expect(rendered.subject).toContain(journal.topic);
    expect(rendered.body).toContain(prof.name);
    expect(rendered.body).toContain(prof.university);
    expect(rendered.body).toContain(journal.title);
    expect(rendered.body).toContain(journal.notes.limitationsGap);
  });

  it('builds a valid mailto URL with encoded spaces', () => {
    const url = buildMailtoUrl('prof@example.ac.jp', 'Inquiry LPDP', 'Hello Professor');
    expect(url).toBe('mailto:prof%40example.ac.jp?subject=Inquiry%20LPDP&body=Hello%20Professor');
  });
});
