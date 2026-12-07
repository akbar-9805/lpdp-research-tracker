import type { AppData, Journal, Professor } from '../../shared/types';
import {
  COUNTRY_RELEVANCE_LABELS,
  JOURNAL_STATUS_LABELS,
  LEARNING_CATEGORY_LABELS
} from './labels';

function escapeCsvCell(value: string | number | undefined): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildLiteratureMatrixCsv(journals: Journal[], professors: Professor[]): string {
  const profMap = new Map(professors.map((p) => [p.id, p]));
  const headers = [
    'Judul Jurnal',
    'Penulis',
    'Tahun',
    'Publikasi/Venue',
    'Topik Manufaktur',
    'Negara Target',
    'Status Baca',
    'Profesor Terkait',
    'Masalah Riset',
    'Metode',
    'Alat/Dataset',
    'Temuan Utama',
    'Keterbatasan/Gap',
    'DOI/Tautan'
  ];

  const rows = journals.map((j) => {
    const prof = j.professorId ? profMap.get(j.professorId) : undefined;
    return [
      j.title,
      j.authors,
      j.year,
      j.venue,
      j.topic,
      COUNTRY_RELEVANCE_LABELS[j.countryRelevance],
      JOURNAL_STATUS_LABELS[j.status],
      prof ? `${prof.name} (${prof.university})` : '',
      j.notes.problem,
      j.notes.method,
      j.notes.datasetOrTools,
      j.notes.findings,
      j.notes.limitationsGap,
      j.doi
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  return [headers.map(escapeCsvCell).join(','), ...rows].join('\n');
}

export function buildResearchSummaryMarkdown(data: AppData): string {
  const profMap = new Map(data.professors.map((p) => [p.id, p]));
  const journalMap = new Map(data.journals.map((j) => [j.id, j]));

  const lines: string[] = [
    '# Ringkasan Riset S2 LPDP (Industri & Manufaktur)',
    '',
    `- **Progres Jurnal**: ${data.journals.length} / ${data.targetJournalCount} jurnal`,
    `- **Catatan Belajar**: ${data.learningNotes.length} catatan`,
    `- **Daftar Profesor**: ${data.professors.length} profesor`,
    '',
    '## 1. Matriks Literatur',
    '',
    '| No | Judul | Tahun | Topik | Metode | Temuan Utama | Keterbatasan / Gap |',
    '|---|---|---|---|---|---|---|'
  ];

  data.journals.forEach((j, idx) => {
    const clean = (s: string) => (s || '-').replace(/\|/g, '\\|').replace(/\n+/g, ' ');
    lines.push(
      `| ${idx + 1} | ${clean(j.title)} | ${j.year} | ${clean(j.topic)} | ${clean(j.notes.method)} | ${clean(j.notes.findings)} | ${clean(j.notes.limitationsGap)} |`
    );
  });

  lines.push('', '## 2. Catatan Belajar & Sintesis', '');

  if (data.learningNotes.length === 0) {
    lines.push('_Belum ada catatan belajar._');
  } else {
    for (const note of data.learningNotes) {
      const linkedTitles = note.linkedJournalIds
        .map((id) => journalMap.get(id)?.title)
        .filter(Boolean)
        .join('; ');
      lines.push(`### ${note.title} (${LEARNING_CATEGORY_LABELS[note.category]})`);
      if (linkedTitles) {
        lines.push(`- **Jurnal Terkait**: ${linkedTitles}`);
      }
      lines.push('', note.content, '');
    }
  }

  lines.push('## 3. Direktori Profesor & Status Kontak', '');
  if (data.professors.length === 0) {
    lines.push('_Belum ada data profesor._');
  } else {
    for (const p of data.professors) {
      const relatedCount = data.journals.filter((j) => j.professorId === p.id).length;
      lines.push(
        `- **${p.name}** (${p.university}, ${p.country === 'japan' ? 'Jepang' : 'Skotlandia'}) | Lab: ${p.labName || '-'} | Status: ${p.contactStatus} | Jurnal terkait: ${relatedCount}`
      );
    }
  }

  // Keep profMap referenced cleanly in case future sections expand
  void profMap;
  return lines.join('\n');
}
