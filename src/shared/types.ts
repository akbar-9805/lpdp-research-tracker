export type JournalStatus = 'to_read' | 'reading' | 'annotated' | 'synthesized';

export type CountryRelevance = 'japan' | 'scotland' | 'both';

export interface JournalNotes {
  problem: string;
  method: string;
  datasetOrTools: string;
  findings: string;
  limitationsGap: string;
}

export interface Journal {
  id: string;
  title: string;
  authors: string;
  year: number;
  venue: string;
  doi: string;
  pdfPath: string;
  topic: string;
  countryRelevance: CountryRelevance;
  status: JournalStatus;
  professorId?: string;
  notes: JournalNotes;
  updatedAt: string;
}

export type LearningCategory = 'concept' | 'methodology' | 'research_idea' | 'terminology';

export interface LearningNote {
  id: string;
  title: string;
  category: LearningCategory;
  content: string;
  linkedJournalIds: string[];
  createdAt: string;
  updatedAt: string;
}

export type ContactStatus =
  | 'not_contacted'
  | 'draft'
  | 'sent'
  | 'follow_up_needed'
  | 'replied'
  | 'interview'
  | 'loa_received';

export type TargetCountry = 'japan' | 'scotland';

export interface Professor {
  id: string;
  name: string;
  university: string;
  country: TargetCountry;
  labName: string;
  email: string;
  researchFocus: string;
  contactStatus: ContactStatus;
  followUpDate?: string;
  notes: string;
}

export type EmailLogStatus = 'draft' | 'sent' | 'replied';

export interface EmailLog {
  id: string;
  professorId: string;
  templateId: string;
  subject: string;
  body: string;
  sentAt: string;
  status: EmailLogStatus;
  replySummary?: string;
}

export type MilestoneCategory = 'lpdp' | 'japan' | 'scotland' | 'language_docs';

export interface Milestone {
  id: string;
  category: MilestoneCategory;
  title: string;
  dueDate?: string;
  completed: boolean;
  notes: string;
}

export interface AppData {
  version: 1;
  targetJournalCount: number;
  journals: Journal[];
  learningNotes: LearningNote[];
  professors: Professor[];
  emailLogs: EmailLog[];
  milestones: Milestone[];
}

export interface DesktopApi {
  loadData: () => Promise<AppData>;
  saveData: (data: AppData) => Promise<{ ok: boolean; savedAt: string }>;
  loadSampleData: () => Promise<AppData>;
  resetData: () => Promise<AppData>;
  openExternal: (url: string) => Promise<{ ok: boolean; error?: string }>;
  openPdf: (filePath: string) => Promise<{ ok: boolean; error?: string }>;
  pickPdf: () => Promise<string | null>;
  exportFile: (options: {
    defaultName: string;
    filters: Array<{ name: string; extensions: string[] }>;
    content: string;
  }) => Promise<{ ok: boolean; filePath?: string; canceled?: boolean }>;
}

declare global {
  interface Window {
    desktopApi?: DesktopApi;
  }
}
