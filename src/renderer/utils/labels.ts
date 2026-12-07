import type {
  ContactStatus,
  CountryRelevance,
  EmailLogStatus,
  JournalStatus,
  LearningCategory,
  MilestoneCategory,
  TargetCountry
} from '../../shared/types';

export const JOURNAL_STATUS_LABELS: Record<JournalStatus, string> = {
  to_read: 'Belum Dibaca',
  reading: 'Sedang Dibaca',
  annotated: 'Sudah Dicatat',
  synthesized: 'Tersintesis'
};

export const COUNTRY_RELEVANCE_LABELS: Record<CountryRelevance, string> = {
  japan: 'Jepang',
  scotland: 'Skotlandia',
  both: 'Jepang & Skotlandia'
};

export const TARGET_COUNTRY_LABELS: Record<TargetCountry, string> = {
  japan: 'Jepang',
  scotland: 'Skotlandia'
};

export const LEARNING_CATEGORY_LABELS: Record<LearningCategory, string> = {
  concept: 'Konsep Teknis',
  methodology: 'Metodologi',
  research_idea: 'Ide Riset',
  terminology: 'Istilah Industri'
};

export const CONTACT_STATUS_LABELS: Record<ContactStatus, string> = {
  not_contacted: 'Belum Dihubungi',
  draft: 'Draft Disiapkan',
  sent: 'Terkirim',
  follow_up_needed: 'Perlu Follow-up',
  replied: 'Sudah Dibalas',
  interview: 'Wawancara',
  loa_received: 'LoA Diterima'
};

export const EMAIL_LOG_STATUS_LABELS: Record<EmailLogStatus, string> = {
  draft: 'Draft',
  sent: 'Terkirim',
  replied: 'Dibalas'
};

export const MILESTONE_CATEGORY_LABELS: Record<MilestoneCategory, string> = {
  lpdp: 'Beasiswa LPDP',
  japan: 'Kampus Jepang',
  scotland: 'Kampus Skotlandia',
  language_docs: 'Bahasa & Dokumen'
};
