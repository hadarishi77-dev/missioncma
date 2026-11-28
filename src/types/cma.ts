export type StudyLevel = 'Foundation' | 'Intermediate' | 'Final';
export type MaterialType = 'Notes' | 'RTP' | 'MTP' | 'Past Paper';

export interface MaterialRecord {
  id: string;
  title: string;
  level: StudyLevel;
  subject: string;
  type: MaterialType;
  file_key: string;
  file_name: string;
  file_size: number;
  created_at: string;
  updated_at: string;
}

export interface LevelInfo {
  level: StudyLevel;
  code: string;
  subtitle: string;
  summary: string;
  image: string;
  imageAlt: string;
  papers: { code: string; name: string }[];
}

export const CMA_LEVELS: LevelInfo[] = [
  {
    level: 'Foundation',
    code: 'Stage 01 · Entry Level',
    subtitle: '4 Core Papers · 400 Marks',
    summary:
      'Build conceptual fluency in double-entry accounting, business law, commercial mathematics, and microeconomic principles.',
    image: '/images/level-foundation.webp',
    imageAlt:
      'Overhead study flat-lay of ruled accounting ledgers, brass ruler, scientific calculator, and fountain pen on a matte navy desk.',
    papers: [
      { code: 'Paper 1', name: 'Fundamentals of Business Laws and Business Communication' },
      { code: 'Paper 2', name: 'Fundamentals of Financial and Cost Accounting' },
      { code: 'Paper 3', name: 'Fundamentals of Business Mathematics and Statistics' },
      { code: 'Paper 4', name: 'Fundamentals of Business Economics and Management' },
    ],
  },
  {
    level: 'Intermediate',
    code: 'Stage 02 · Group I & II',
    subtitle: '8 Specialized Papers · 800 Marks',
    summary:
      'Master statutory direct & indirect taxation, cost accounting systems, corporate laws, operations management, and financial auditing.',
    image: '/images/level-intermediate.webp',
    imageAlt:
      'Stacked statutory tax and cost accounting reference volumes beside analytical worksheets and a brass lamp.',
    papers: [
      { code: 'Paper 5', name: 'Business Laws and Ethics' },
      { code: 'Paper 6', name: 'Financial Accounting' },
      { code: 'Paper 7', name: 'Direct and Indirect Taxation' },
      { code: 'Paper 8', name: 'Cost Accounting' },
      { code: 'Paper 9', name: 'Operations Management and Strategic Management' },
      { code: 'Paper 10', name: 'Corporate Accounting and Auditing' },
      { code: 'Paper 11', name: 'Financial Management and Business Data Analytics' },
      { code: 'Paper 12', name: 'Management Accounting' },
    ],
  },
  {
    level: 'Final',
    code: 'Stage 03 · Group III & IV',
    subtitle: '8 Executive Papers · 800 Marks',
    summary:
      'Command strategic cost management, Ind AS corporate financial reporting, international taxation, and enterprise valuation.',
    image: '/images/level-final.webp',
    imageAlt:
      'Executive boardroom mahogany table with a strategic valuation binder and fountain pen overlooking a dusk skyline.',
    papers: [
      { code: 'Paper 13', name: 'Corporate and Economic Laws' },
      { code: 'Paper 14', name: 'Strategic Financial Management' },
      { code: 'Paper 15', name: 'Direct Tax Laws and International Taxation' },
      { code: 'Paper 16', name: 'Strategic Cost Management' },
      { code: 'Paper 17', name: 'Cost and Management Audit' },
      { code: 'Paper 18', name: 'Corporate Financial Reporting' },
      { code: 'Paper 19', name: 'Indirect Tax Laws and Practice' },
      { code: 'Paper 20', name: 'Elective: Strategic Performance & Valuation' },
    ],
  },
];

export const ALL_SUBJECTS_BY_LEVEL: Record<StudyLevel, string[]> = {
  Foundation: CMA_LEVELS[0].papers.map((p) => `${p.code}: ${p.name}`),
  Intermediate: CMA_LEVELS[1].papers.map((p) => `${p.code}: ${p.name}`),
  Final: CMA_LEVELS[2].papers.map((p) => `${p.code}: ${p.name}`),
};

export interface MockQuestion {
  id: string;
  level: StudyLevel;
  paper: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export const MOCK_QUESTIONS: MockQuestion[] = [
  {
    id: 'fnd-1',
    level: 'Foundation',
    paper: 'Paper 2 · Financial & Cost Accounting',
    question:
      'Which accounting concept requires that expenses incurred to earn revenue be recognized in the same accounting period as the related revenue?',
    options: [
      'Matching Concept',
      'Going Concern Concept',
      'Money Measurement Concept',
      'Dual Aspect Concept',
    ],
    correctIndex: 0,
    explanation:
      'The Matching Concept pairs period costs directly with the revenues they helped generate so periodic profit is accurately measured.',
  },
  {
    id: 'fnd-2',
    level: 'Foundation',
    paper: 'Paper 1 · Business Laws',
    question:
      'Under the Indian Contract Act, 1872, an agreement enforceable by law at the option of one or more parties, but not at the option of the others, is:',
    options: [
      'Void Agreement',
      'Voidable Contract',
      'Illegal Agreement',
      'Unenforceable Contract',
    ],
    correctIndex: 1,
    explanation:
      'Section 2(i) defines a voidable contract as one enforceable at the option of the aggrieved party whose consent was not free.',
  },
  {
    id: 'fnd-3',
    level: 'Foundation',
    paper: 'Paper 3 · Business Mathematics',
    question:
      'If the Arithmetic Mean of 5 observations is 24 and one observation of 32 is excluded, what is the Arithmetic Mean of the remaining 4 observations?',
    options: ['20', '22', '23', '26'],
    correctIndex: 1,
    explanation:
      'Total of 5 observations = 5 × 24 = 120. Removing 32 leaves 88; 88 ÷ 4 = 22.',
  },
  {
    id: 'fnd-4',
    level: 'Foundation',
    paper: 'Paper 4 · Business Economics',
    question:
      'When cross elasticity of demand between two goods X and Y is positive, goods X and Y are classified as:',
    options: [
      'Complementary Goods',
      'Substitute Goods',
      'Giffen Goods',
      'Unrelated Goods',
    ],
    correctIndex: 1,
    explanation:
      'A price rise in good Y increases demand for good X when the two products serve as substitutes, yielding positive cross elasticity.',
  },
  {
    id: 'int-1',
    level: 'Intermediate',
    paper: 'Paper 8 · Cost Accounting',
    question:
      'In Standard Costing, Material Usage Variance is calculated using which formula (where SQ = Standard Quantity, AQ = Actual Quantity, SP = Standard Price)?',
    options: [
      '(SP − AP) × AQ',
      '(SQ − AQ) × SP',
      '(SQ − AQ) × AP',
      '(SR − AR) × AH',
    ],
    correctIndex: 1,
    explanation:
      'Material Usage Variance isolates physical quantity efficiency valued at Standard Price: (SQ for actual output − AQ) × SP.',
  },
  {
    id: 'int-2',
    level: 'Intermediate',
    paper: 'Paper 12 · Management Accounting',
    question:
      'If P/V Ratio is 40% and Margin of Safety is ₹2,50,000, what is the Net Profit earned by the firm?',
    options: ['₹62,500', '₹1,00,000', '₹1,50,000', '₹6,25,000'],
    correctIndex: 1,
    explanation:
      'Profit = Margin of Safety × P/V Ratio = ₹2,50,000 × 0.40 = ₹1,00,000.',
  },
  {
    id: 'int-3',
    level: 'Intermediate',
    paper: 'Paper 7 · Direct & Indirect Taxation',
    question:
      'Under GST law, Input Tax Credit (ITC) on motor vehicles used for transportation of passengers is generally blocked unless seating capacity exceeds:',
    options: [
      '7 persons including driver',
      '10 persons including driver',
      '13 persons including driver',
      '15 persons including driver',
    ],
    correctIndex: 2,
    explanation:
      'Section 17(5)(a) of the CGST Act blocks ITC on passenger motor vehicles having approved seating capacity of not more than 13 persons (including driver).',
  },
  {
    id: 'int-4',
    level: 'Intermediate',
    paper: 'Paper 6 · Financial Accounting',
    question:
      'In Departmental Accounting, lighting and heating expenses are most appropriately apportioned among departments on the basis of:',
    options: [
      'Departmental Sales Value',
      'Number of Light Points or Floor Area',
      'Direct Wages Paid',
      'Value of Machinery',
    ],
    correctIndex: 1,
    explanation:
      'Lighting and heating correlate with light points / floor area occupied by each department.',
  },
  {
    id: 'fin-1',
    level: 'Final',
    paper: 'Paper 16 · Strategic Cost Management',
    question:
      'When a supplying division operates at full capacity and faces an active external market, the optimal minimum transfer price under standard economic theory is:',
    options: [
      'Marginal Cost only',
      'Full Cost plus fixed markup',
      'External Market Price minus avoided selling costs',
      'Variable Cost minus opportunity cost',
    ],
    correctIndex: 2,
    explanation:
      'At full capacity, Transfer Price = Variable Cost + Lost Contribution (Opportunity Cost), which equals External Market Price less saved external selling expenses.',
  },
  {
    id: 'fin-2',
    level: 'Final',
    paper: 'Paper 14 · Strategic Financial Management',
    question:
      'According to the Capital Asset Pricing Model (CAPM), if the risk-free rate is 6%, market return is 14%, and asset Beta is 1.25, the expected return is:',
    options: ['14.0%', '15.5%', '16.0%', '17.5%'],
    correctIndex: 2,
    explanation:
      'E(R) = Rf + β(Rm − Rf) = 6% + 1.25 × (14% − 6%) = 6% + 10% = 16.0%.',
  },
  {
    id: 'fin-3',
    level: 'Final',
    paper: 'Paper 18 · Corporate Financial Reporting',
    question:
      'Under Ind AS 116 (Leases), a lessee initially measures the Lease Liability at:',
    options: [
      'Undiscounted sum of minimum lease payments',
      'Present value of lease payments not paid at commencement date',
      'Fair value of the underlying asset',
      'Residual guaranteed amount only',
    ],
    correctIndex: 1,
    explanation:
      'Ind AS 116 requires lessees to recognize a Lease Liability at the present value of unpaid lease payments discounted at the interest rate implicit in the lease (or incremental borrowing rate).',
  },
  {
    id: 'fin-4',
    level: 'Final',
    paper: 'Paper 17 · Cost and Management Audit',
    question:
      'Under the Companies (Cost Records and Audit) Rules, Form CRA-4 is used for filing the Cost Audit Report with the Central Government within how many days of receipt from the Cost Auditor?',
    options: ['15 days', '30 days', '60 days', '90 days'],
    correctIndex: 1,
    explanation:
      'A company must file the Cost Audit Report in Form CRA-4 within 30 days of receiving the report from the Cost Auditor.',
  },
];

export interface PortalUpdateItem {
  id: string;
  date: string;
  category: string;
  title: string;
  summary: string;
}

export const PORTAL_UPDATES: PortalUpdateItem[] = [
  {
    id: 'upd-1',
    date: 'Nov 2026',
    category: 'Syllabus 2022',
    title: 'Updated RTP & MTP Compilations Uploaded Across All Three Levels',
    summary:
      'Revision Test Papers and Model Test Papers aligned with the latest Finance Act amendments are now available in the Study Library.',
  },
  {
    id: 'upd-2',
    date: 'Nov 2026',
    category: 'Final · Paper 18',
    title: 'Ind AS 115 & Ind AS 116 Working Notes & Consolidation Templates',
    summary:
      'Step-by-step solved numerical sheets for group consolidation, lease liability schedules, and impairment testing added under Final Notes.',
  },
  {
    id: 'upd-3',
    date: 'Oct 2026',
    category: 'Intermediate · Paper 8',
    title: 'Standard Costing & Marginal Costing Formula Ready Reckoner',
    summary:
      'Concise 18-page revision workbook covering material, labour, overhead variances, and make-or-buy decision frameworks.',
  },
  {
    id: 'upd-4',
    date: 'Oct 2026',
    category: 'Mock Tests',
    title: 'Interactive Timed Practice Sets Added for Foundation, Inter & Final',
    summary:
      'Test conceptual readiness under exam timing with immediate solution breakdowns directly on the portal.',
  },
];
