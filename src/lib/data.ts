import type { LucideIcon } from "lucide-react";
import {
  Atom,
  Baby,
  Calculator,
  BookA,
  BookOpenText,
  Brain,
  Briefcase,
  ClipboardCheck,
  Cpu,
  Dna,
  Dumbbell,
  FileSearch,
  FlaskConical,
  FolderKanban,
  Globe,
  GraduationCap,
  HeartHandshake,
  Landmark,
  Languages,
  Layers,
  Leaf,
  LibraryBig,
  MessagesSquare,
  MonitorSmartphone,
  Palette,
  PenTool,
  Presentation,
  School,
  ShieldCheck,
  Sigma,
  Sprout,
  Scale,
  TrendingUp,
  Wrench,
} from "lucide-react";
import { slugify } from "./utils";

export const company = {
  name: "Nextstep Education Consultancy",
  shortName: "NextStep",
  tagline: "Your future, our guidance.",
  description:
    "Nextstep Education Consultancy provides professional, subject-specific education consultancy across Ethiopia: curriculum review, teacher development, assessment design, research and school improvement.",
  // Contact details supplied by the client.
  email: "tbbkal@gmail.com",
  phones: [
    { display: "0911 72 24 43", tel: "+251911722443" },
    { display: "0709 72 24 43", tel: "+251709722443" },
  ],
  address: "YZ Building, 2nd Floor, Tor Hailoch, Addis Ababa, Ethiopia",
  addressLocal: "ጦር ኃይሎች",
  // Area-level pin until the client sends the exact Google Maps link for the building.
  mapUrl: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Tor Hailoch, Addis Ababa, Ethiopia"),
  // Still the drafted default: the client has not confirmed office hours.
  hours: "Mon – Fri, 8:30 AM – 5:30 PM (EAT)",
};

/**
 * Manager shown with full contact details (client request).
 * Rendered only once `name` is filled in.
 */
export const managerContact = {
  name: "Tilahun Belayneh",
  title: "Managing Director / General Manager",
  phones: company.phones,
  email: company.email,
};

export type SocialKey = "facebook" | "telegram" | "whatsapp" | "tiktok" | "linkedin" | "youtube";

/** Social profiles. Only entries with a URL are shown on the site. */
export const socials: { key: SocialKey; label: string; url: string }[] = [
  { key: "facebook", label: "Facebook", url: "" },
  { key: "telegram", label: "Telegram", url: "https://t.me/+251911722443" },
  { key: "whatsapp", label: "WhatsApp", url: "https://wa.me/251911722443" },
  { key: "tiktok", label: "TikTok", url: "" },
  { key: "linkedin", label: "LinkedIn", url: "" },
  { key: "youtube", label: "YouTube", url: "" },
];
export const activeSocials = socials.filter((s) => s.url);

/**
 * Consultant photos, keyed by position slug. Drop the file in /public/team and add an entry, e.g.
 *   "mathematics-education-consultant": { src: "/team/mathematics.jpg", alt: "Mathematics Education Consultant" },
 * The client will send the Mathematics specialist's photo; until then the subject icon is shown.
 */
export const consultantPhotos: Record<string, { src: string; alt: string }> = {
  "mathematics-education-consultant": { src: "/team/mathematics.jpg", alt: "Mathematics Education Consultant at Nextstep" },
};

/* ------------------------------------------------------------------ */
/* Consultant profiles (real people)                                   */
/* ------------------------------------------------------------------ */

export type ConsultantProfile = {
  slug: string;
  name: string;
  positionSlug: string;
  /** Other roles this person holds (position slugs). */
  alsoHolds?: string[];
  subject?: string;
  bio: string[];
  helpsWith: string[];
  worksWith: string[];
  /** Direct contact for this person. */
  contact: PersonContact;
};

export type PersonContact = {
  phones: { display: string; tel: string }[];
  email: string;
  /** International number without "+" for wa.me links, e.g. 251911722443. */
  whatsapp?: string;
  /** Telegram link, e.g. https://t.me/username or https://t.me/+2519... */
  telegram?: string;
};

/** The office line, used for specialists who don't have their own details yet. */
export const officeContact: PersonContact = {
  phones: company.phones,
  email: company.email,
  whatsapp: "251911722443",
  telegram: "https://t.me/+251911722443",
};

// Only facts the client has given: name, role and that he consults for anyone who wants support.
export const consultantProfiles: ConsultantProfile[] = [
  {
    slug: "tilahun-belayneh",
    name: "Tilahun Belayneh",
    positionSlug: "mathematics-education-consultant",
    alsoHolds: ["managing-director-general-manager"],
    subject: "Mathematics",
    bio: [
      "Tilahun Belayneh is the Managing Director of Nextstep Education Consultancy and its Mathematics Education Consultant. He offers mathematics consultancy to anyone who wants it: schools, teachers, parents and students.",
      "He helps strengthen how mathematics is taught and learned, from curriculum and lesson planning to assessment, exam preparation and support for learners who find mathematics difficult.",
    ],
    helpsWith: [
      "Building conceptual understanding, problem solving and mathematical reasoning",
      "Support for learners who struggle with foundational mathematics",
      "Lesson plans, worked examples and teaching materials",
      "Competency-based tests, model questions and national-exam preparation",
      "Training and classroom feedback for mathematics teachers",
      "Reviewing mathematics curricula, textbooks and teachers' guides",
    ],
    worksWith: ["Schools and school leaders", "Mathematics teachers", "Parents and students", "Education offices and NGOs"],
    // The client gave 0911 72 24 43 / 0709 72 24 43 and tbbkal@gmail.com as his contact.
    contact: officeContact,
  },
];

export const getProfile = (slug: string) => consultantProfiles.find((p) => p.slug === slug);
export const profileForPosition = (positionSlug: string) =>
  consultantProfiles.find((p) => p.positionSlug === positionSlug || p.alsoHolds?.includes(positionSlug));

/** Names of people in each role, keyed by position slug. */
export const teamNames: Record<string, string> = Object.fromEntries(
  consultantProfiles.flatMap((p) => [p.positionSlug, ...(p.alsoHolds ?? [])].map((slug) => [slug, p.name])),
);

/* ------------------------------------------------------------------ */
/* Departments                                                         */
/* ------------------------------------------------------------------ */

export type DepartmentKey = "management" | "academic" | "professional";

export const departments: Record<
  DepartmentKey,
  { key: DepartmentKey; letter: string; name: string; short: string; summary: string; icon: LucideIcon }
> = {
  management: {
    key: "management",
    letter: "A",
    name: "Management and Leadership",
    short: "Leadership",
    summary:
      "Sets direction, safeguards quality, and keeps every consultancy engagement financially and academically sound.",
    icon: Landmark,
  },
  academic: {
    key: "academic",
    letter: "B",
    name: "Academic and Subject Consultancy",
    short: "Subject consultancy",
    summary:
      "A dedicated specialist for each of 25 subject areas, from Mathematics and Afaan Oromo to Early Childhood Education.",
    icon: GraduationCap,
  },
  professional: {
    key: "professional",
    letter: "C",
    name: "Cross-cutting Professional Services",
    short: "Professional services",
    summary:
      "Nine service lines that work across every subject: training, curriculum, research, assessment, EdTech and more.",
    icon: Layers,
  },
};

/* ------------------------------------------------------------------ */
/* Leadership roles                                                    */
/* ------------------------------------------------------------------ */

export type LeadershipRole = {
  title: string;
  reportsTo: string | null;
  purpose: string;
  duties: string[];
  kpis: string[];
  icon: LucideIcon;
};

export const leadership: LeadershipRole[] = [
  {
    title: "Managing Director / General Manager",
    reportsTo: "Board of Directors",
    purpose:
      "Provide overall strategic leadership, ensuring the consultancy delivers high-quality, sustainable education services that meet client and national education priorities.",
    duties: [
      "Set the consultancy's vision, strategy and annual business plan.",
      "Approve major consultancy proposals, contracts and partnerships.",
      "Represent the consultancy to government bodies, donors and clients.",
      "Oversee financial health, risk management and legal compliance.",
      "Lead, motivate and hold the senior management team accountable.",
    ],
    kpis: ["Annual revenue and growth targets met", "Client retention and satisfaction", "Strategic plan milestones achieved"],
    icon: Landmark,
  },
  {
    title: "Deputy General Manager",
    reportsTo: "Managing Director / General Manager",
    purpose:
      "Support the General Manager in running day-to-day operations and coordinate departments so that projects are delivered on time and to standard.",
    duties: [
      "Coordinate the work of all departments and resolve cross-team issues.",
      "Monitor project portfolios, timelines and resource allocation.",
      "Act on behalf of the General Manager when delegated.",
      "Lead internal policy development and operational improvement.",
    ],
    kpis: ["On-time project delivery rate", "Operational efficiency improvements", "Staff performance review completion"],
    icon: Briefcase,
  },
  {
    title: "Academic Director",
    reportsTo: "Managing Director / General Manager",
    purpose:
      "Lead all academic and subject consultancy work, guaranteeing the technical quality and relevance of every product to the Ethiopian education context.",
    duties: [
      "Supervise the 25 subject consultants and assign them to engagements.",
      "Approve academic deliverables: curricula, materials, assessments and reports.",
      "Align consultancy products with national curricula and education standards.",
      "Plan the professional growth of the academic team.",
    ],
    kpis: ["Quality rating of academic deliverables", "Consultant utilisation", "Client feedback on technical quality"],
    icon: GraduationCap,
  },
  {
    title: "Education Program Manager",
    reportsTo: "Deputy General Manager",
    purpose:
      "Plan, coordinate and manage education programs and projects from inception to close-out, on scope, on time and on budget.",
    duties: [
      "Develop project work plans, budgets and implementation schedules.",
      "Coordinate cross-cutting departments on multi-disciplinary programs.",
      "Manage client communication, reporting and deliverable sign-off.",
      "Track risks, issues and changes throughout the project lifecycle.",
    ],
    kpis: ["Projects delivered within budget", "Milestone completion rate", "Client reporting timeliness"],
    icon: FolderKanban,
  },
  {
    title: "Quality Assurance and Monitoring Manager",
    reportsTo: "Academic Director",
    purpose:
      "Establish and run the systems that monitor, evaluate and continuously improve the quality of all consultancy services.",
    duties: [
      "Design quality standards, checklists and review procedures.",
      "Conduct peer reviews of deliverables before release to clients.",
      "Lead monitoring and evaluation of ongoing engagements.",
      "Report on quality trends and recommend corrective actions.",
    ],
    kpis: ["Deliverables passing first QA review", "M&E reports submitted on schedule", "Corrective actions closed"],
    icon: ShieldCheck,
  },
  {
    title: "Research and Development Manager",
    reportsTo: "Academic Director",
    purpose:
      "Drive evidence-based practice by leading educational research and developing new consultancy products and methods.",
    duties: [
      "Design and supervise educational research studies.",
      "Develop new service offerings based on research findings and market needs.",
      "Publish research briefs and present findings to clients and partners.",
      "Build research partnerships with universities and institutes.",
    ],
    kpis: ["Research studies completed", "New services launched", "Publications and presentations"],
    icon: FileSearch,
  },
  {
    title: "Finance and Administration Manager",
    reportsTo: "Managing Director / General Manager",
    purpose:
      "Manage the finance, human resources, procurement and administrative functions that keep the consultancy running smoothly and compliantly.",
    duties: [
      "Prepare budgets, financial statements and project cost reports.",
      "Manage payroll, procurement, contracts and asset records.",
      "Ensure compliance with Ethiopian tax, labour and audit requirements.",
      "Oversee recruitment, onboarding and HR administration.",
    ],
    kpis: ["Accurate, timely financial reports", "Clean external audit", "Procurement turnaround time"],
    icon: Calculator,
  },
];

/* ------------------------------------------------------------------ */
/* Subjects (25)                                                       */
/* ------------------------------------------------------------------ */

export const subjectCategories = [
  "Natural Sciences",
  "Languages",
  "Social Sciences",
  "Technical & Vocational",
  "Arts & Wellbeing",
  "Education Studies",
] as const;
export type SubjectCategory = (typeof subjectCategories)[number];

export type Subject = {
  no: number;
  name: string;
  position: string;
  slug: string;
  category: SubjectCategory;
  icon: LucideIcon;
  focus: string[];
};

const s = (
  no: number,
  name: string,
  position: string,
  category: SubjectCategory,
  icon: LucideIcon,
  focus: string[],
): Subject => ({ no, name, position, slug: slugify(position), category, icon, focus });

export const subjects: Subject[] = [
  s(1, "Mathematics", "Mathematics Education Consultant", "Natural Sciences", Sigma, [
    "Strengthen conceptual understanding, problem solving and mathematical reasoning across grade levels.",
    "Advise on numeracy interventions for learners who struggle with foundational mathematics.",
    "Develop worked examples, manipulatives guidance and national-exam style practice items.",
  ]),
  s(2, "Physics", "Physics Education Consultant", "Natural Sciences", Atom, [
    "Design practical, low-cost laboratory activities and demonstrations.",
    "Link physics concepts to real-world and Ethiopian technology contexts.",
    "Support teachers in teaching quantitative problem solving and experimental skills.",
  ]),
  s(3, "Chemistry", "Chemistry Education Consultant", "Natural Sciences", FlaskConical, [
    "Promote safe laboratory practice and chemical handling procedures in schools.",
    "Develop microscale and locally sourced experiment guides.",
    "Strengthen teaching of chemical equations, stoichiometry and reaction concepts.",
  ]),
  s(4, "Biology", "Biology Education Consultant", "Natural Sciences", Dna, [
    "Integrate health, genetics and ecology topics relevant to Ethiopian communities.",
    "Design field-study and specimen-based inquiry activities.",
    "Support practical assessment of biological investigation skills.",
  ]),
  s(5, "English", "English Language Education Consultant", "Languages", BookA, [
    "Improve the four language skills: listening, speaking, reading and writing.",
    "Support English as medium of instruction across secondary subjects.",
    "Develop graded readers and communicative classroom activities.",
  ]),
  s(6, "Amharic", "Amharic Language Education Consultant", "Languages", Languages, [
    "Strengthen Fidel literacy, reading fluency and comprehension.",
    "Develop Amharic literature and grammar teaching resources.",
    "Advise on Amharic curriculum alignment and assessment.",
  ]),
  s(7, "Afaan Oromo", "Afaan Oromo Education Consultant", "Languages", MessagesSquare, [
    "Support Qubee literacy instruction and early-grade reading programs.",
    "Develop Afaan Oromo teaching materials and supplementary readers.",
    "Advise schools on mother-tongue instruction practice.",
  ]),
  s(8, "Other Ethiopian languages", "Mother Tongue Education Consultant", "Languages", BookOpenText, [
    "Support mother-tongue-based multilingual education in regional languages.",
    "Guide orthography-aligned material development with language communities.",
    "Train teachers in early-grade reading in learners' first language.",
  ]),
  s(9, "History", "History Education Consultant", "Social Sciences", Landmark, [
    "Promote balanced, source-based teaching of Ethiopian and world history.",
    "Develop inquiry tasks using primary sources and local heritage.",
    "Strengthen historical thinking and chronological understanding.",
  ]),
  s(10, "Geography", "Geography Education Consultant", "Social Sciences", Globe, [
    "Integrate map work, fieldwork and geospatial skills into teaching.",
    "Link geography content to Ethiopian landscapes, climate and resources.",
    "Develop data-interpretation activities using local datasets.",
  ]),
  s(11, "Civics and Ethical Education", "Civics Education Consultant", "Social Sciences", Scale, [
    "Promote active citizenship, democratic values and ethical reasoning.",
    "Develop participatory, discussion-based lesson approaches.",
    "Align civics content with constitutional principles and national values.",
  ]),
  s(12, "Economics", "Economics Education Consultant", "Social Sciences", TrendingUp, [
    "Contextualise economic concepts using Ethiopian market and policy examples.",
    "Develop data-based and case-study learning activities.",
    "Strengthen learners' financial literacy and analytical skills.",
  ]),
  s(13, "Business Education", "Business Education Consultant", "Social Sciences", Briefcase, [
    "Support entrepreneurship, accounting and business studies teaching.",
    "Develop project-based tasks such as business plans and mini-enterprises.",
    "Link curriculum with local business and employment opportunities.",
  ]),
  s(14, "ICT / Computer Science", "ICT Education Consultant", "Technical & Vocational", Cpu, [
    "Develop computational thinking and programming curricula and resources.",
    "Advise schools on ICT lab setup, use and maintenance.",
    "Train teachers in digital literacy and safe technology use.",
  ]),
  s(15, "Technical and Vocational Education", "TVET Education Consultant", "Technical & Vocational", Wrench, [
    "Align TVET programs with occupational standards and labour-market needs.",
    "Develop competency-based training and assessment packages.",
    "Strengthen industry linkages and cooperative training.",
  ]),
  s(16, "Agricultural Science", "Agricultural Education Consultant", "Natural Sciences", Sprout, [
    "Develop school-garden and practical agriculture learning activities.",
    "Link agricultural science teaching to local farming systems.",
    "Promote climate-smart and sustainable agriculture content.",
  ]),
  s(17, "Environmental Science", "Environmental Education Consultant", "Natural Sciences", Leaf, [
    "Integrate climate change, conservation and sustainability topics.",
    "Design project-based environmental action activities.",
    "Support environmental clubs and community-based learning.",
  ]),
  s(18, "Physical Education", "Physical Education Consultant", "Arts & Wellbeing", Dumbbell, [
    "Promote inclusive, safe and skill-based physical education programs.",
    "Develop practical assessment rubrics for motor skills and fitness.",
    "Advise on sports facilities use and extracurricular activity planning.",
  ]),
  s(19, "Art Education", "Art Education Consultant", "Arts & Wellbeing", Palette, [
    "Promote creativity through visual arts, music and performing arts.",
    "Integrate Ethiopian cultural heritage and crafts into art lessons.",
    "Develop portfolio-based assessment approaches.",
  ]),
  s(20, "Special Needs Education", "Inclusive Education Consultant", "Education Studies", HeartHandshake, [
    "Advise on identification and support of learners with special needs.",
    "Develop individualised education plans and adapted materials.",
    "Train teachers in inclusive pedagogy and universal design for learning.",
  ]),
  s(21, "Early Childhood Education", "Early Childhood Education Consultant", "Education Studies", Baby, [
    "Support play-based, developmentally appropriate pre-primary programs.",
    "Develop early literacy, numeracy and socio-emotional learning resources.",
    "Advise on child-friendly classroom environments and caregiver engagement.",
  ]),
  s(22, "Educational Psychology", "Educational Psychology Consultant", "Education Studies", Brain, [
    "Apply learning and motivation theory to improve instruction.",
    "Support guidance, counselling and learner wellbeing services.",
    "Advise on classroom management and positive behaviour approaches.",
  ]),
  s(23, "Educational Leadership", "Educational Leadership Consultant", "Education Studies", School, [
    "Build the capacity of principals and supervisors in instructional leadership.",
    "Support school strategic planning and self-assessment.",
    "Advise on staff supervision, appraisal and school governance.",
  ]),
  s(24, "Curriculum and Instruction", "Curriculum Development Consultant", "Education Studies", LibraryBig, [
    "Lead curriculum framework, syllabus and scope-and-sequence development.",
    "Review curricula for coherence, relevance and progression.",
    "Advise on active learning and competency-based instruction.",
  ]),
  s(25, "Assessment and Evaluation", "Educational Assessment Consultant", "Education Studies", ClipboardCheck, [
    "Design valid and reliable tests, item banks and marking schemes.",
    "Analyse assessment data and report on learning outcomes.",
    "Train teachers in formative and continuous assessment practices.",
  ]),
];

/* ------------------------------------------------------------------ */
/* Cross-cutting professional services (9)                             */
/* ------------------------------------------------------------------ */

export type Service = {
  name: string;
  slug: string;
  role: string;
  icon: LucideIcon;
  summary: string;
  deliverables: string[];
};

const svc = (name: string, role: string, icon: LucideIcon, summary: string, deliverables: string[]): Service => ({
  name,
  slug: slugify(name),
  role,
  icon,
  summary,
  deliverables,
});

export const services: Service[] = [
  svc("Teacher professional development and training", "Teacher Development Coordinator", Presentation,
    "Needs-based, practical training that changes what happens in the classroom.",
    ["Training needs assessment", "Workshops and in-service programs", "Coaching and classroom follow-up", "Training impact reports"]),
  svc("Curriculum development and revision", "Curriculum Development Coordinator", LibraryBig,
    "Curriculum frameworks and syllabi aligned to national standards and learner needs.",
    ["Curriculum frameworks", "Syllabi and scope & sequence", "Curriculum review reports", "Teacher guides"]),
  svc("Educational research and consultancy", "Educational Research Coordinator", FileSearch,
    "Rigorous studies that give decision makers evidence they can act on.",
    ["Baseline and endline studies", "Policy briefs", "Learning assessments", "Research reports"]),
  svc("Examination preparation and assessment", "Assessment and Examination Coordinator", ClipboardCheck,
    "Valid, reliable exams and preparation programs that build real competence.",
    ["Item banks and model exams", "Marking schemes", "Exam-readiness programs", "Results analysis"]),
  svc("School improvement and institutional development", "School Improvement Coordinator", School,
    "Whole-school support that strengthens leadership, teaching and community ties.",
    ["School self-assessment", "Improvement plans", "Leadership coaching", "Progress reviews"]),
  svc("Digital learning and educational technology", "EdTech Coordinator", MonitorSmartphone,
    "Practical technology that works in Ethiopian classrooms, online or offline.",
    ["Digital content", "LMS setup and training", "Blended-learning design", "EdTech readiness audits"]),
  svc("Educational material and textbook development", "Learning Materials Coordinator", PenTool,
    "Engaging, accurate, culturally relevant textbooks and learning materials.",
    ["Textbooks and teacher guides", "Supplementary readers", "Worksheets and workbooks", "Material evaluation"]),
  svc("Monitoring, evaluation and quality assurance", "M&E and Quality Assurance Coordinator", ShieldCheck,
    "Frameworks that track progress and keep programs honest and on course.",
    ["M&E frameworks and indicators", "Data collection tools", "Quality audits", "Evaluation reports"]),
  svc("Educational project planning and implementation", "Education Project Coordinator", FolderKanban,
    "End-to-end project management for education programs of any scale.",
    ["Project design and proposals", "Work plans and budgets", "Implementation support", "Donor reporting"]),
];

/* ------------------------------------------------------------------ */
/* Standard job-description format (14 parts)                          */
/* ------------------------------------------------------------------ */

export const jdSections = [
  { id: "job-title", label: "Job title" },
  { id: "department", label: "Department" },
  { id: "duty-station", label: "Duty station" },
  { id: "reports-to", label: "Reports to" },
  { id: "purpose", label: "Job purpose" },
  { id: "duties", label: "Major duties and responsibilities" },
  { id: "subject-responsibilities", label: "Specific subject-related responsibilities" },
  { id: "qualifications", label: "Required academic qualifications" },
  { id: "experience", label: "Required work experience" },
  { id: "technical", label: "Technical and professional competencies" },
  { id: "behavioral", label: "Behavioral competencies" },
  { id: "kpis", label: "Key performance indicators (KPIs)" },
  { id: "relationships", label: "Working relationships" },
  { id: "accountability", label: "Accountability and reporting requirements" },
] as const;

export type Degree = "Diploma" | "BA/BSc" | "MA/MSc" | "PhD";
export const degreeRank: Record<Degree, number> = { Diploma: 1, "BA/BSc": 2, "MA/MSc": 3, PhD: 4 };

export type Position = {
  slug: string;
  title: string;
  department: DepartmentKey;
  dutyStation: string;
  reportsTo: string;
  employmentType: "Full-time" | "Part-time / Contract";
  minYears: number;
  minDegree: Degree;
  icon: LucideIcon;
  category?: SubjectCategory;
  isReferenceExample?: boolean;
  purpose: string;
  duties: string[];
  subjectResponsibilities: string[];
  qualifications: string[];
  experience: string[];
  technical: string[];
  behavioral: string[];
  kpis: string[];
  relationships: { internal: string[]; external: string[] };
  accountability: string[];
};

const DUTY_STATION = "Addis Ababa (Head Office), with field travel";

const behavioral = [
  "Integrity, professionalism and respect for diversity.",
  "Client focus and commitment to quality.",
  "Teamwork and collaboration across disciplines.",
  "Initiative, adaptability and continuous learning.",
  "Effective time management under deadlines.",
];

const consultantAccountability = [
  "Accountable to the Academic Director for the technical quality of all subject deliverables.",
  "Submits monthly activity reports and end-of-assignment consultancy reports.",
  "Ensures all deliverables pass Quality Assurance review before release to clients.",
  "Maintains accurate records of trainings, observations and materials produced.",
];

function subjectPosition(sub: Subject): Position {
  const lower = sub.name.toLowerCase();
  const isMath = sub.no === 1;
  return {
    slug: sub.slug,
    title: sub.position,
    department: "academic",
    dutyStation: DUTY_STATION,
    reportsTo: "Academic Director",
    employmentType: "Full-time",
    minYears: 3,
    minDegree: "MA/MSc",
    icon: sub.icon,
    category: sub.category,
    isReferenceExample: isMath,
    purpose: isMath
      ? "To provide professional mathematics education consultancy services through curriculum analysis, instructional improvement, teacher development, assessment design, and the development of quality mathematics teaching and learning materials in accordance with the Ethiopian education context."
      : `To provide professional ${lower} education consultancy services through curriculum analysis, instructional improvement, teacher development, assessment design, and the development of quality ${lower} teaching and learning materials in accordance with the Ethiopian education context.`,
    duties: [
      `Review ${lower} curricula, syllabi, textbooks, and teachers' guides in line with applicable Ethiopian education standards.`,
      `Provide professional advice on ${lower} teaching methodologies.`,
      "Develop lesson plans, teaching materials, and instructional resources.",
      "Design competency-based assessment tools, examinations, and model questions.",
      `Conduct ${lower} teachers' professional development training.`,
      "Identify students' learning difficulties and recommend appropriate interventions.",
      `Support schools in improving ${lower} achievement.`,
      "Conduct classroom observation and provide professional feedback.",
      `Undertake educational research related to ${lower} teaching and learning.`,
      "Prepare consultancy reports and recommendations.",
    ],
    subjectResponsibilities: sub.focus,
    qualifications: [
      `MA/MSc in ${sub.name} Education, ${sub.name}, or a closely related field.`,
      `A BSc/BA in ${sub.name} or ${sub.name} Education.`,
      "Teaching qualification or relevant professional training is an advantage.",
    ],
    experience: [
      "Minimum of 3–5 years of relevant teaching, academic, or educational consultancy experience.",
      "Experience in curriculum development and teacher training is an advantage.",
    ],
    technical: [
      `Strong ${lower} subject knowledge.`,
      "Curriculum interpretation and analysis.",
      "Instructional design and assessment development.",
      "Training and facilitation skills.",
      "Research and analytical skills.",
      "Excellent report-writing and communication skills.",
    ],
    behavioral,
    kpis: [
      `Quality of ${lower} consultancy reports.`,
      "Number and quality of instructional materials developed.",
      "Effectiveness of teacher training programs.",
      "Improvement in teaching and assessment practices.",
      "Client and institutional satisfaction.",
    ],
    relationships: {
      internal: ["Academic Director", "Quality Assurance and Monitoring Manager", "Other subject consultants", "Cross-cutting service coordinators"],
      external: ["Schools and teachers", "Woreda, zonal and regional education bureaus", "Ministry of Education", "Universities and development partners"],
    },
    accountability: consultantAccountability,
  };
}

function leadershipPosition(role: LeadershipRole): Position {
  const isTop = role.reportsTo === "Board of Directors";
  return {
    slug: slugify(role.title),
    title: role.title,
    department: "management",
    dutyStation: "Addis Ababa (Head Office)",
    reportsTo: role.reportsTo ?? "Board of Directors",
    employmentType: "Full-time",
    minYears: isTop ? 10 : 7,
    minDegree: "MA/MSc",
    icon: role.icon,
    purpose: role.purpose,
    duties: role.duties,
    subjectResponsibilities: [
      "Ensure services in this area align with the Ethiopian education policy and curriculum framework.",
      "Champion evidence-based practice across subject and cross-cutting teams.",
    ],
    qualifications: [
      "MA/MSc in Education, Educational Leadership, Management, or a closely related field.",
      "PhD or professional leadership certification is an advantage.",
    ],
    experience: [
      `Minimum of ${isTop ? 10 : 7} years of progressive experience, including at least ${isTop ? 5 : 3} years in a senior management role.`,
      "Experience in the education sector or with education development programs.",
    ],
    technical: [
      "Strategic planning and organisational leadership.",
      "Budgeting, financial oversight and resource management.",
      "Stakeholder engagement and negotiation.",
      "Performance management and reporting.",
    ],
    behavioral: [...behavioral, "Decisive, ethical leadership and sound judgement."],
    kpis: role.kpis,
    relationships: {
      internal: ["Senior management team", "Department heads and coordinators", "All staff"],
      external: ["Ministry of Education and regional bureaus", "Clients and development partners", "Auditors, regulators and suppliers"],
    },
    accountability: [
      `Reports to the ${role.reportsTo ?? "Board of Directors"} on performance against agreed targets.`,
      "Submits quarterly management reports and an annual performance report.",
      "Accountable for the compliance and integrity of their area of responsibility.",
    ],
  };
}

function servicePosition(svcItem: Service): Position {
  return {
    slug: slugify(svcItem.role),
    title: svcItem.role,
    department: "professional",
    dutyStation: DUTY_STATION,
    reportsTo: "Education Program Manager",
    employmentType: "Full-time",
    minYears: 5,
    minDegree: "MA/MSc",
    icon: svcItem.icon,
    purpose: `To lead the consultancy's ${svcItem.name.toLowerCase()} service line, delivering high-quality, client-focused solutions that draw on the expertise of subject consultants.`,
    duties: [
      `Plan and coordinate all ${svcItem.name.toLowerCase()} assignments.`,
      "Prepare technical proposals, work plans and budgets for client engagements.",
      "Mobilise and coordinate subject consultants for each assignment.",
      "Ensure deliverables meet quality standards and client requirements.",
      "Develop tools, templates and methods for the service line.",
      "Prepare progress and completion reports.",
    ],
    subjectResponsibilities: svcItem.deliverables.map((d) => `Oversee the production of ${d.toLowerCase()}.`),
    qualifications: [
      "MA/MSc in Education or a field relevant to the service line.",
      "Professional training in project management or a related specialism is an advantage.",
    ],
    experience: [
      "Minimum of 5 years of relevant experience, including at least 2 years coordinating projects or teams.",
    ],
    technical: [
      "Project planning and coordination.",
      "Proposal and report writing.",
      "Facilitation and stakeholder engagement.",
      "Monitoring and quality control.",
    ],
    behavioral,
    kpis: [
      "Number of assignments delivered on time and within budget.",
      "Client satisfaction ratings.",
      "Quality review pass rate of deliverables.",
      "New business generated for the service line.",
    ],
    relationships: {
      internal: ["Education Program Manager", "Academic Director", "Subject consultants", "Finance and Administration"],
      external: ["Clients and partner institutions", "Schools and education offices", "Suppliers and associate experts"],
    },
    accountability: [
      "Reports to the Education Program Manager on service-line performance.",
      "Submits monthly progress reports and end-of-assignment reports.",
      "Accountable for service-line budgets and quality.",
    ],
  };
}

export const positions: Position[] = [
  ...leadership.map(leadershipPosition),
  ...subjects.map(subjectPosition),
  ...services.map(servicePosition),
];

export const getPosition = (slug: string) => positions.find((p) => p.slug === slug);

export const stats = [
  { value: 25, label: "Subject areas covered", suffix: "" },
  { value: 7, label: "Leadership roles", suffix: "" },
  { value: 9, label: "Professional service lines", suffix: "" },
  { value: 14, label: "Point job-description standard", suffix: "" },
];
