"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createEmptyAppData = createEmptyAppData;
exports.createSampleAppData = createSampleAppData;
function createEmptyAppData() {
    return {
        version: 1,
        targetJournalCount: 20,
        journals: [],
        learningNotes: [],
        professors: [],
        emailLogs: [],
        milestones: []
    };
}
function createSampleAppData() {
    const now = new Date().toISOString();
    const sevenDaysAgo = new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString();
    return {
        version: 1,
        targetJournalCount: 20,
        professors: [
            {
                id: 'prof-1',
                name: 'Prof. Kenji Takahashi',
                university: 'Tokyo Institute of Technology (Science Tokyo)',
                country: 'japan',
                labName: 'Smart Manufacturing & Cyber-Physical Systems Lab',
                email: 'k.takahashi@example.ac.jp',
                researchFocus: 'Digital twin, predictive maintenance, optimasi lini produksi CNC',
                contactStatus: 'follow_up_needed',
                followUpDate: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
                notes: 'Mensyaratkan proposal riset 2 halaman sebelum wawancara daring.'
            },
            {
                id: 'prof-2',
                name: 'Dr. Fiona MacLeod',
                university: 'University of Strathclyde',
                country: 'scotland',
                labName: 'Advanced Forming & Remanufacturing Group (DMEM)',
                email: 'f.macleod@example.ac.uk',
                researchFocus: 'Manufaktur berkelanjutan, inspeksi cacat berbasis computer vision',
                contactStatus: 'not_contacted',
                notes: 'Cocok untuk jalur MSc Advanced Manufacturing Technology.'
            }
        ],
        journals: [
            {
                id: 'jur-1',
                title: 'Digital Twin-Driven Predictive Maintenance for CNC Machining Centers',
                authors: 'K. Takahashi, M. Sato',
                year: 2024,
                venue: 'Journal of Manufacturing Systems',
                doi: 'https://doi.org/10.1016/j.jmsy.2024.01.001',
                pdfPath: '',
                topic: 'Digital Twin & Predictive Maintenance',
                countryRelevance: 'japan',
                status: 'synthesized',
                professorId: 'prof-1',
                notes: {
                    problem: 'Downtime tidak terduga akibat keausan pahat pada mesin CNC multi-sumbu.',
                    method: 'Sinkronisasi model fisika getaran dengan LSTM berbasis sensor spindle.',
                    datasetOrTools: 'Sensor akselerometer 10 kHz, Python/PyTorch, OPC-UA.',
                    findings: 'Menurunkan false alarm 31% dan memprediksi sisa umur pahat dengan error < 4%.',
                    limitationsGap: 'Belum diuji pada variasi material komposit dan skenario transfer antar mesin berbeda.'
                },
                updatedAt: now
            },
            {
                id: 'jur-2',
                title: 'Automated Surface Defect Inspection in Remanufacturing Using Few-Shot Vision',
                authors: 'F. MacLeod, A. Campbell',
                year: 2023,
                venue: 'Robotics and Computer-Integrated Manufacturing',
                doi: 'https://doi.org/10.1016/j.rcim.2023.102555',
                pdfPath: '',
                topic: 'Inspeksi Kualitas & Remanufaktur',
                countryRelevance: 'scotland',
                status: 'annotated',
                professorId: 'prof-2',
                notes: {
                    problem: 'Data cacat permukaan komponen remanufaktur jumlahnya sangat sedikit dan tidak seimbang.',
                    method: 'Prototypical network dengan augmentasi pencahayaan industri.',
                    datasetOrTools: 'Kamera line-scan, 420 citra komponen turbin, PyTorch.',
                    findings: 'Akurasi deteksi retak mikro mencapai 92.4% hanya dengan 10 sampel per kelas.',
                    limitationsGap: 'Kecepatan inferensi masih 140 ms per komponen, belum real-time untuk konveyor cepat.'
                },
                updatedAt: now
            },
            {
                id: 'jur-3',
                title: 'Energy-Aware Scheduling in Flexible Job Shop Manufacturing Systems',
                authors: 'H. Tanaka, R. Suzuki',
                year: 2024,
                venue: 'International Journal of Production Research',
                doi: 'https://doi.org/10.1080/00207543.2024.00012',
                pdfPath: '',
                topic: 'Optimasi Penjadwalan & Energi',
                countryRelevance: 'both',
                status: 'reading',
                notes: {
                    problem: 'Lonjakan konsumsi daya saat mesin idle pada lini produksi fleksibel.',
                    method: 'Multi-objective genetic algorithm (NSGA-II) untuk makespan dan energi.',
                    datasetOrTools: 'Benchmark FJSP standar + simulasi pabrik otomotif.',
                    findings: 'Penghematan energi 14% dengan kenaikan makespan di bawah 2%.',
                    limitationsGap: 'Asumsi waktu setup deterministik, belum mempertimbangkan gangguan mesin mendadak.'
                },
                updatedAt: now
            }
        ],
        learningNotes: [
            {
                id: 'note-1',
                title: 'Peluang Riset: Gabungan Few-Shot Vision + Digital Twin',
                category: 'research_idea',
                content: 'Dari paper Takahashi (2024) dan MacLeod (2023), kondisi pahat atau permukaan komponen bisa dipantau lebih akurat jika sinyal getaran digabung dengan citra few-shot saat pergantian batch material baru.',
                linkedJournalIds: ['jur-1', 'jur-2'],
                createdAt: now,
                updatedAt: now
            }
        ],
        emailLogs: [
            {
                id: 'log-1',
                professorId: 'prof-1',
                templateId: 'japan-formal',
                subject: 'Prospective Master Student Inquiry (LPDP Scholarship) - Smart Manufacturing',
                body: 'Dear Prof. Takahashi,\n\nI am writing to express my strong interest in joining your lab under the LPDP scholarship...',
                sentAt: sevenDaysAgo,
                status: 'sent'
            }
        ],
        milestones: [
            {
                id: 'ms-1',
                category: 'language_docs',
                title: 'Target skor IELTS >= 6.5 (atau TOEFL iBT >= 80)',
                dueDate: '2027-02-15',
                completed: false,
                notes: 'Syarat umum MSc di Skotlandia dan jalur reguler LPDP.'
            },
            {
                id: 'ms-2',
                category: 'lpdp',
                title: 'Finalisasi Draf Proposal Riset (berbasis sintesis 15-20 jurnal)',
                dueDate: '2027-03-01',
                completed: false,
                notes: 'Fokus pada gap transferabilitas model di lini manufaktur nyata.'
            },
            {
                id: 'ms-3',
                category: 'japan',
                title: 'Kirim email pendekatan ke 3 profesor lab manufaktur di Jepang',
                dueDate: '2027-01-30',
                completed: false,
                notes: 'Lampirkan CV akademik dan ringkasan minat riset 1 halaman.'
            }
        ]
    };
}
