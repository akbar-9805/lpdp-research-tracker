import { describe, expect, it } from 'vitest';
import { createSampleAppData } from '../src/shared/sampleData';
import {
  buildLiteratureMatrixCsv,
  buildResearchSummaryMarkdown
} from '../src/renderer/utils/exportFormats';

describe('exportFormats', () => {
  it('escapes commas and quotes in CSV export', () => {
    const sample = createSampleAppData();
    sample.journals[0].title = 'CNC, "Smart" Maintenance';
    const csv = buildLiteratureMatrixCsv(sample.journals, sample.professors);

    expect(csv.split('\n')[0]).toContain('Judul Jurnal,Penulis,Tahun');
    expect(csv).toContain('"CNC, ""Smart"" Maintenance"');
  });

  it('builds structured markdown summary with matrix and learning notes', () => {
    const sample = createSampleAppData();
    const md = buildResearchSummaryMarkdown(sample);

    expect(md).toContain('# Ringkasan Riset S2 LPDP');
    expect(md).toContain('## 1. Matriks Literatur');
    expect(md).toContain('## 2. Catatan Belajar & Sintesis');
    expect(md).toContain(sample.learningNotes[0].title);
  });
});
