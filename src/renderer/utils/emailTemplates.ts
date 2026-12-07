import type { Journal, Professor } from '../../shared/types';

export interface EmailTemplate {
  id: string;
  name: string;
  description: string;
  subjectTemplate: string;
  bodyTemplate: string;
}

export const EMAIL_TEMPLATES: EmailTemplate[] = [
  {
    id: 'japan-formal',
    name: 'Jepang: Pendekatan Sensei (Formal)',
    description: 'Cocok untuk menghubungi profesor di Jepang sebelum pendaftaran LoA / Research Student.',
    subjectTemplate: 'Prospective Master Student Inquiry (LPDP Scholarship) - {{topic}}',
    bodyTemplate: `Dear {{professor_name}},

I hope this email finds you well.

My name is [Nama Lengkap Anda], and I am an industrial/manufacturing engineering applicant from Indonesia preparing for Master's studies under the LPDP Scholarship (Indonesian Endowment Fund for Education).

I have been studying your lab's work at {{university}} ({{lab_name}}), particularly your paper titled "{{journal_title}}". I found your approach on {{journal_method}} very insightful, especially regarding the open challenge: {{journal_gap}}.

I am eager to pursue a Master's degree in your laboratory focusing on {{topic}}. I have attached my CV and a brief 1-page research summary for your consideration. Would you have availability for a short online discussion, or could you let me know if your lab is accepting prospective LPDP-funded Master's students for the upcoming intake?

Thank you very much for your time and consideration.

Sincerely,
[Nama Lengkap Anda]
[Nomor Kontak / LinkedIn]`
  },
  {
    id: 'scotland-direct',
    name: 'Skotlandia: Supervisor Inquiry (Ringkas)',
    description: 'Cocok untuk universitas di Skotlandia/UK guna menanyakan kesesuaian topik MSc Research/Taught.',
    subjectTemplate: 'MSc Research Alignment Inquiry (LPDP Funded) - {{topic}}',
    bodyTemplate: `Dear {{professor_name}},

I am writing to inquire about potential supervision for a Master's project in {{lab_name}} at {{university}}. I am applying through the LPDP Scholarship from Indonesia, which provides full tuition and living support.

Your recent publication, "{{journal_title}}", aligns closely with my interest in {{topic}}. Specifically, I would like to explore extending {{journal_gap}} within a manufacturing context.

Could you please advise if my background and proposed direction fit your current research group, and whether you are open to supervising an incoming Master's student? I have attached my CV for reference.

Best regards,
[Nama Lengkap Anda]`
  },
  {
    id: 'follow-up',
    name: 'Follow-up Sopan (7-14 Hari)',
    description: 'Pengingat singkat dan sopan jika belum ada balasan setelah 1-2 minggu.',
    subjectTemplate: 'Follow-up: Prospective Master Student Inquiry (LPDP Scholarship) - {{topic}}',
    bodyTemplate: `Dear {{professor_name}},

I hope you are having a productive week.

I am writing to kindly follow up on my previous email regarding prospective Master's supervision at {{lab_name}}, {{university}}, under the LPDP Scholarship. I understand you have a very busy schedule, so I wanted to gently bring my inquiry back to your attention.

If there is any additional information I can provide regarding my background or research interest in {{topic}}, please let me know.

Thank you again for your time.

Best regards,
[Nama Lengkap Anda]`
  }
];

export function renderEmailTemplate(
  template: EmailTemplate,
  professor: Professor,
  journal?: Journal
): { subject: string; body: string } {
  const replacements: Record<string, string> = {
    '{{professor_name}}': professor.name || 'Professor',
    '{{university}}': professor.university || '[Universitas]',
    '{{lab_name}}': professor.labName || '[Nama Lab]',
    '{{topic}}': journal?.topic || professor.researchFocus || 'Industrial & Manufacturing Systems',
    '{{journal_title}}': journal?.title || '[Judul Jurnal Terkait]',
    '{{journal_method}}': journal?.notes.method || '[metode riset pada paper tersebut]',
    '{{journal_gap}}': journal?.notes.limitationsGap || '[celah riset yang relevan]'
  };

  let subject = template.subjectTemplate;
  let body = template.bodyTemplate;

  for (const [token, value] of Object.entries(replacements)) {
    subject = subject.split(token).join(value);
    body = body.split(token).join(value);
  }

  return { subject, body };
}

export function buildMailtoUrl(to: string, subject: string, body: string): string {
  const cleanTo = to.trim();
  const params = new URLSearchParams({
    subject,
    body
  });
  return `mailto:${encodeURIComponent(cleanTo)}?${params.toString().replace(/\+/g, '%20')}`;
}
