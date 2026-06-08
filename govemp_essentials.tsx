import React, { useState, useEffect, useRef } from 'react';
import { 
  BookOpen, CheckCircle, Search, MessageSquare, Menu, 
  X, ChevronRight, Home, FileText, Send, AlertCircle, 
  ChevronLeft, User, FileCheck, FolderTree, Calculator, 
  Scale, Mail, Repeat, ShieldCheck, Banknote, Briefcase, 
  UploadCloud, Database, Settings, Activity, FileUp, Loader2, 
  Trash2, Lock, KeyRound, LogIn, GraduationCap, ShieldAlert,
  Youtube, Instagram, Facebook, MessageCircle, Globe, AtSign, 
  ArrowRight, Landmark, Receipt, TrainTrack, Download, Building
} from 'lucide-react';

// ==========================================
// --- GEMINI API INTEGRATION ---
// ==========================================

const callGeminiAPI = async (prompt, systemInstruction = "") => {
  const apiKey = "";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;
  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
  };
  if (systemInstruction) {
    payload.systemInstruction = { parts: [{ text: systemInstruction }] };
  }

  const retries = [1000, 2000, 4000, 8000, 16000];
  for (let i = 0; i < retries.length + 1; i++) {
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const result = await response.json();
      return result.candidates?.[0]?.content?.parts?.[0]?.text || "No response generated.";
    } catch (error) {
      if (i === retries.length) {
        console.error("Gemini API failed after all retries.", error);
        return "Sorry, I am currently experiencing connection issues. Please try again later.";
      }
      await new Promise(resolve => setTimeout(resolve, retries[i]));
    }
  }
};

// ==========================================
// --- SCALABLE MODULES (LDCE & RULES) ---
// ==========================================

const MODULES = [
  { id: 'postal', name: 'India Post LDCE', icon: <Mail size={16} />, color: 'text-rose-600', bg: 'bg-rose-100', border: 'border-rose-200' },
  { id: 'railway', name: 'Railways Group B', icon: <TrainTrack size={16} />, color: 'text-teal-600', bg: 'bg-teal-100', border: 'border-teal-200' },
  { id: 'defence', name: 'CAPF & CBIC LDCE', icon: <ShieldAlert size={16} />, color: 'text-orange-600', bg: 'bg-orange-100', border: 'border-orange-200' },
  { id: 'education', name: 'KVS & NVS LDE', icon: <GraduationCap size={16} />, color: 'text-indigo-600', bg: 'bg-indigo-100', border: 'border-indigo-200' },
  { id: 'css', name: 'CSS & Secretariat', icon: <Building size={16} />, color: 'text-cyan-600', bg: 'bg-cyan-100', border: 'border-cyan-200' },
  { id: 'tax_pay', name: 'Pay Commission & Tax', icon: <Receipt size={16} />, color: 'text-emerald-600', bg: 'bg-emerald-100', border: 'border-emerald-200' },
  { id: 'pension', name: 'NPS, PPF & Gratuity', icon: <Landmark size={16} />, color: 'text-amber-600', bg: 'bg-amber-100', border: 'border-amber-200' },
  { id: 'rules', name: 'Leave, Lien & Conduct', icon: <Briefcase size={16} />, color: 'text-blue-600', bg: 'bg-blue-100', border: 'border-blue-200' }
];

// ==========================================
// --- HIGHLY DETAILED KNOWLEDGE BASE ---
// ==========================================

const INITIAL_DOCS = [
  {
    id: 'd_ldce_postal', module: 'postal', subject: 'India Post Exams', chapter: 'Inspector of Posts (IP)', title: 'LDCE: Inspector of Posts (IP) & PA/SA Guidelines',
    content: `### 1. Inspector of Posts (IP) LDCE Framework
The Limited Departmental Competitive Examination for the Inspector of Posts is the premier administrative leap for postal employees, moving them to Group 'B' Non-Gazetted status.
* **Feeder Cadre Eligibility:** Open to Level-4, 5, or 6 officials (HSG-II, LSG, PA/SA) who have completed **8 years of regular qualifying service**.
* **Age Limit:** The maximum age limit is 45 years. A crucial 5-year relaxation is provided for SC/ST candidates, making their upper limit 50 years.
* **Syllabus Breakdown (1200 Marks):** The exam consists of 4 papers (300 marks each). Paper I & II focus heavily on statutory acts (Post Office Act 2023, PMLA 2002, Consumer Protection Act, IT Act 2000). Paper III & IV cover Indian Economy, Reasoning, and a critical 50-mark section on Noting and Drafting.
* **Promotional Impact:** Selection is based on an All India Merit List. Successful candidates leap directly from Level-4/5 to Level-7, assuming independent leadership of postal sub-divisions.

### 2. Rule 38 Mutual Transfers
* **100% Online Compliance:** Rule 38 transfers are exclusively processed via the APT 2.0 portal.
* **72-Hour Cancellation Rule:** Candidates may decline an approved transfer within 72 hours without penalty. Declining after 72 hours and the issue of final orders permanently deducts one transfer chance, though the 3-year gap rule is waived for reapplying.`
  },
  {
    id: 'd_ldce_railway', module: 'railway', subject: 'Indian Railways', chapter: 'Group B Gazetted', title: 'Railways 30% LDCE: Group B Gazetted Officers',
    content: `### 1. The 30% LDCE Structure
Indian Railways conducts a 30% LDCE for promoting Technical and Non-Technical Group C staff to Group B Gazetted status (e.g., AME, AEN, APO).
* **Eligibility Focus:** It primarily targets experienced Group C staff looking for accelerated administrative and gazetted roles, bypassing the standard 70% seniority-based quota.
* **Examination Format:** The examination is heavily weighted towards a Centralized Computer Based Test (CBT).
* **Qualifying Threshold:** Candidates must secure a minimum of **75% qualifying marks** in the pre-test (CBT) to proceed further in the selection process.

### 2. Syllabus and Promotional Impact
* **Syllabus Focus:** The curriculum demands deep technical mastery of the specific railway discipline (Mechanical, Engineering, Personnel) combined with a thorough understanding of Railway Establishment Rules, Disciplinary (D&A) Rules, and Financial Propriety.
* **Career Jump:** This is one of the most significant departmental leaps, transforming a technical/clerical staff member into a Gazetted Officer with vast decision-making authority across railway divisions.`
  },
  {
    id: 'd_ldce_defence', module: 'defence', subject: 'CAPF & CBIC', chapter: 'Assistant Commandants', title: 'CAPF/CISF AC (EXE) & Customs Inspector LDCE',
    content: `### 1. CISF Assistant Commandant (AC) LDCE
Conducted by the UPSC, this LDCE facilitates the elevation of Sub-Inspectors and Inspectors to Group 'A' Gazetted command roles.
* **Physical Standards:** Candidates must maintain a strictly pristine **SHAPE-1 Medical Category**.
* **Syllabus Focus:** The examination demands an extraordinary balance of Physical Fitness (PET), operational leadership, and constitutional law.
* **Interview Weightage:** The final Personality Test/Interview carries a massive **150 marks**, making it the decisive factor for selection.
* **Promotional Impact:** A direct leap from Group C/B to Group A (Commandant level), leading armed battalions.

### 2. CBDT & CBIC (Income Tax / Customs Inspector)
* **Examination Modality:** The examination is notoriously stringent, often conducted **"Without Books"** to test rote memory and application of new financial laws.
* **Syllabus Core:** Evaluates legal and financial accuracy, including the latest GST provisions, Income Tax Act amendments, and Office Procedures.`
  },
  {
    id: 'd_ldce_education', module: 'education', subject: 'KVS & NVS LDE', chapter: 'Principal & VP', title: 'KVS LDE: Eligibility Traps & Exam Pattern',
    content: `### 1. Application Submission Protocol
* **Hard Copy Mandate:** Applying online on the KVS portal is only the first step. A **hard copy of the application must be printed, verified, and forwarded** by your Controlling/Reporting Officer. Failing to submit the hard copy will result in outright rejection of your candidature.

### 2. Common Rejection Reasons
* **Wrong Service Calculation:** The most common trap for candidates is counting "contractual" or "break-in-service" periods towards the 5-year or 3-year minimum service requirement. **Only regular, continuous service counts.** * **CTET Requirements:** For internal promotions from PRT to TGT, possessing valid CTET Paper-II credentials is absolutely mandatory without exception.

### 3. Examination Highlights
* **Format:** A combination of Pen-Paper and OMR Based testing.
* **Scoring Advantage:** Unlike many other competitive exams, the KVS LDE historically features **no negative marking**, encouraging candidates to attempt all pedagogical and administrative questions.`
  },
  {
    id: 'd_ldce_css', module: 'css', subject: 'Central Secretariat', chapter: 'Section Officer', title: 'CSS LDCE: Section Officer (Group B) by UPSC',
    content: `### 1. The Secretariat Backbone
The Central Secretariat Service (CSS) forms the administrative core of all Central Ministries in New Delhi. The LDCE for Section Officers is the gateway to policy-making roles.
* **Syllabus Focus:** The examination places an extremely high premium on **Noting and Drafting skills**, manual of office procedures, and extensive knowledge of the GFR (General Financial Rules).
* **Evaluation:** Candidates are tested on their ability to draft precise government orders, cabinet notes, and internal circulars.
* **Promotional Impact:** Successful candidates are placed as Section Officers (Group B) across apex ministries (Railway Board, IB, PMO, Home Affairs), putting them at the center of inter-ministerial policy formulation.`
  },
  {
    id: 'd_tax_pay', module: 'tax_pay', subject: 'Union Budget & 8th CPC', chapter: 'Tax Slabs', title: 'Income Tax AY 26-27 & 8th CPC Updates',
    content: `### 1. New Tax Regime (AY 2026-27)
* **Absolute Tax-Free Limit:** Under the new regime, annual income up to Rs. 12 Lakh attracts zero income tax.
* **Salaried Taxpayers Benefit:** With the standard deduction increased to Rs. 75,000, the effective tax-free income limit for salaried employees is now uniquely positioned at **Rs. 12.75 Lakh**.

### 2. 8th Pay Commission Projections
* **Implementation Target:** Expected by January 2026. The deadline for memorandum submission by the JCM was extended to May 31, 2026.
* **Core Demands:** A substantial hike in the Fitment Factor, restoration of OPS/UPS, and the complete elimination of NPS.`
  },
  {
    id: 'd_pension', module: 'pension', subject: 'Retirement Benefits', chapter: 'Gratuity & NPS', title: 'Gratuity Limits, PPF Extension & NPS 2025 Rules',
    content: `### 1. Rs 25 Lakh Gratuity Ceiling
* **New Limit:** Increased from Rs. 20 Lakh to **Rs. 25 Lakh**, effective from Jan 1, 2024.
* **The PSU Exemption Clause:** This applies ONLY to Central Government Civil Servants. It explicitly **does not apply** to employees of PSUs, State-Owned Banks, RBI, or autonomous bodies.

### 2. NPS Withdrawals 2025
* If the total accumulated pension wealth is **₹8 lakh or less**, subscribers can withdraw the entire 100% amount as a lump sum.
* Subscribers can remain invested up to **85 years of age**.`
  },
  {
    id: 'd_rules', module: 'rules', subject: 'Service Rules & TA', chapter: 'Reversion & Leave', title: 'Reversion Rulings, HPL, CCL & Technical Resignation',
    content: `### 1. Reversion from Promotion (Legal Precedents)
* **Protection of Original Post:** An employee promoted through the official hierarchy **cannot be reverted to a post lower than their original entry-level position**. Reverting an employee lower than their initial recruitment post is legally unsustainable.

### 2. HPL & CCL
* **HPL Accumulation:** There is **NO maximum limit** for HPL accumulation over an employee's career.
* **CCL Minimum Limits:** Child Care Leave cannot be granted for a period of less than **5 days at a time**.

### 3. Technical Resignation PSU Trap
* Resigning to join entities like **RBI, FCI, LIC, Banks, or PSUs** is **NOT** treated as a Technical Resignation. Your leave and pay benefits will lapse as they do not reciprocate Central Govt rules.`
  }
];

const INITIAL_QUIZ = [
  {
    id: 'q1', module: 'postal', type: 'LDCE Eligibility',
    question: "For the Inspector of Posts (IP) LDCE conducted by India Post, what is the maximum age limit for a candidate belonging to the SC/ST category?",
    options: ["40 Years", "45 Years", "50 Years", "No age limit"],
    correctAnswer: 2, explanation: "The standard maximum age limit for the IP LDCE is 45 years. However, a 5-year relaxation is provided for SC/ST candidates, making their upper age limit 50 years."
  },
  {
    id: 'q2', module: 'railway', type: 'LDCE Framework',
    question: "In the 30% LDCE for Group B Gazetted posts in Indian Railways, what is the minimum qualifying percentage required in the Centralized Computer Based Test (CBT)?",
    options: ["50%", "60%", "75%", "80%"],
    correctAnswer: 2, explanation: "According to the Railway LDCE blueprint, candidates must secure a stringent minimum of 75% qualifying marks in the CBT to proceed to the next stage of the selection process."
  },
  {
    id: 'q3', module: 'defence', type: 'Exam Modality',
    question: "Which of the following Departmental Competitive Examinations notoriously conducts a 'Without Books' paper to test the strict memory and application of new financial and legal regulations?",
    options: ["KVS Principal LDE", "CBDT & CBIC Inspector Exam", "CSS Section Officer Exam", "Postal Assistant DEST"],
    correctAnswer: 1, explanation: "The CBDT & CBIC Inspector Confirmation/Promotion exams feature specific 'Without Books' papers to rigorously test candidates on legal accuracy, GST provisions, and Income Tax laws."
  },
  {
    id: 'q4', module: 'education', type: 'KVS LDE',
    question: "A contractual teacher in KVS applies for the LDE 2025 promotion exam, combining 2 years of contract service and 3 years of regular service to meet the 5-year criteria. Will the application be accepted?",
    options: ["Yes, all service within KVS is counted.", "No, contractual service periods do not count towards the eligibility tenure.", "Yes, but they will be penalized with a lower rank.", "No, they must wait for 10 years of service."],
    correctAnswer: 1, explanation: "Only regular, continuous service counts towards the eligibility criteria in KVS LDE. Contractual service or break-in-service periods are strictly excluded and lead to application rejection."
  },
  {
    id: 'q5', module: 'rules', type: 'Service Law',
    question: "An employee was promoted from Technician Grade-III to Junior Engineer. Following disciplinary action, he was reverted to a Helper post (a post lower than his original entry post). Is this legal?",
    options: ["Yes, the disciplinary authority has unlimited power.", "Yes, provided the employee consents.", "No, an employee cannot be reverted to a post lower than their original entry-level position.", "No, reversion is entirely abolished under CCS Rules."],
    correctAnswer: 2, explanation: "Courts have consistently ruled that an employee promoted through the hierarchy cannot be reverted to a post lower than their original entry-level position. Such a demotion is punitive and bad in law."
  },
  {
    id: 'q6', module: 'pension', type: 'Gratuity Rules',
    question: "The maximum limit for Retirement Gratuity was raised to Rs. 25 Lakh. According to the DoPPW clarification, which group of employees is EXCLUDED from this revised limit?",
    options: ["Central Secretariat Service (CSS) officers", "Employees of Public Sector Undertakings (PSUs) and State-Owned Banks", "Postal Assistants and Sorting Assistants", "Railway Board Secretariat staff"],
    correctAnswer: 1, explanation: "The revised Rs. 25 Lakh gratuity ceiling applies only to Central government civil servants. It explicitly does NOT apply to employees of PSUs, State-Owned Banks, RBI, and autonomous bodies."
  }
];

// ==========================================
// --- MAIN APP COMPONENT ---
// ==========================================

export default function GovEmpApp() {
  const [currentRoute, setCurrentRoute] = useState('landing'); 
  const [documents, setDocuments] = useState(INITIAL_DOCS);
  const [quizzes, setQuizzes] = useState(INITIAL_QUIZ);
  const [modules, setModules] = useState(MODULES);

  const navigateTo = (route) => {
    window.scrollTo(0, 0);
    setCurrentRoute(route);
  };

  return (
    <div className="font-sans text-slate-800 bg-slate-50 min-h-screen selection:bg-[#ff9933]/30 selection:text-[#000080]">
      {currentRoute === 'landing' && <LandingPage onEnter={() => navigateTo('role-select')} />}
      {currentRoute === 'role-select' && <RoleSelectionScreen onSelect={(role) => navigateTo(role === 'admin' ? 'admin-login' : 'user-portal')} onBack={() => navigateTo('landing')} />}
      {currentRoute === 'admin-login' && <AdminLoginScreen onLoginSuccess={() => navigateTo('admin-portal')} onBack={() => navigateTo('role-select')} />}
      {currentRoute === 'admin-portal' && <AdminPortal onLogout={() => navigateTo('landing')} documents={documents} setDocuments={setDocuments} modules={modules} />}
      {currentRoute === 'user-portal' && <UserPortal onLogout={() => navigateTo('landing')} documents={documents} quizzes={quizzes} modules={modules} />}
    </div>
  );
}

// ==========================================
// --- 0. LANDING PAGE (GOVEMP ESSENTIALS) ---
// ==========================================

function LandingPage({ onEnter }) {
  const handleLogoError = (e) => {
    e.target.style.display = 'none';
    e.target.nextSibling.style.display = 'flex';
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Navbar */}
      <nav className="border-b border-slate-200 bg-white sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            <div className="flex items-center gap-3">
              <img src="148.png" alt="GovEmp Essentials Logo" onError={handleLogoError} className="h-14 w-auto object-contain" />
              <div style={{display: 'none'}} className="h-12 w-12 bg-[#000080] rounded-lg items-center justify-center text-white font-bold text-xl">GE</div>
              <div>
                <span className="font-extrabold text-2xl text-[#000080] tracking-tight">GovEmp Essentials</span>
              </div>
            </div>
            <div className="hidden md:flex items-center gap-6">
              <a href="https://youtube.com/@governmentemployeeessentials" target="_blank" rel="noreferrer" className="text-slate-500 hover:text-red-600 transition"><Youtube size={24} /></a>
              <a href="https://www.instagram.com/govempessential?igsh=MTJqOHY3MHRxaGkzdg==" target="_blank" rel="noreferrer" className="text-slate-500 hover:text-pink-600 transition"><Instagram size={24} /></a>
              <a href="https://t.me/govempessentials" target="_blank" rel="noreferrer" className="text-slate-500 hover:text-blue-500 transition"><MessageCircle size={24} /></a>
              <button onClick={onEnter} className="ml-4 bg-[#000080] hover:bg-[#000066] text-white px-6 py-2.5 rounded-full font-bold transition shadow-lg shadow-blue-900/20">
                Access Portal
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative bg-[#000080] overflow-hidden">
        <div className="absolute inset-0">
           <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#ff9933] rounded-full mix-blend-multiply filter blur-[128px] opacity-20"></div>
           <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-400 rounded-full mix-blend-multiply filter blur-[128px] opacity-20"></div>
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 flex flex-col items-center text-center">
          
          {/* Logo prominently displayed without emojis */}
          <div className="bg-white p-6 rounded-3xl shadow-2xl mb-10 flex items-center justify-center transform hover:scale-105 transition-transform duration-300">
            <img src="148.png" alt="GovEmp Essentials" onError={handleLogoError} className="h-32 md:h-40 w-auto object-contain" />
            <div style={{display: 'none'}} className="h-24 w-24 bg-[#ff9933] rounded-2xl items-center justify-center text-[#000080] font-bold text-4xl">GE</div>
          </div>
          
          <h1 className="text-4xl md:text-6xl font-extrabold text-white tracking-tight mb-8 leading-tight max-w-4xl">
            Welcome to GovEmp Essentials
          </h1>
          <p className="mt-4 text-lg md:text-xl text-slate-300 max-w-4xl leading-relaxed mb-12">
            We simplify complex Government Rules, Central Government Schemes, and Pension Benefits for employees and retirees across India.
            <br/><br/>
            From CGEGIS, CGHS, NPS, GPF, Leave Rules to 7th Pay Commission & upcoming 8th CPC updates, we bring you accurate, practical, and easy-to-understand information that helps you make better financial and career decisions.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <button onClick={onEnter} className="bg-[#ff9933] hover:bg-[#e68a2e] text-[#000080] text-lg font-bold px-8 py-4 rounded-full transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 flex items-center justify-center gap-2">
              Enter Learning Portal <ArrowRight size={20} />
            </button>
            <a href="#connect" className="bg-white/10 hover:bg-white/20 text-white text-lg font-bold px-8 py-4 rounded-full transition-all backdrop-blur-md border border-white/20 flex items-center justify-center">
              Connect With Us
            </a>
          </div>
        </div>
      </div>

      {/* Topics Section */}
      <div className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-extrabold text-[#000080] mb-4">Empowering Your Career & Finances</h2>
            <p className="text-slate-600 text-lg">Whether you're a Central Government Employee, GDS, or Pensioner, this platform is designed to keep you informed and empowered.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { title: "Departmental Exams (LDCE)", desc: "Syllabus and mock tests for India Post (IP/PA), Railways, KVS LDE, CAPF, and Customs exams.", icon: <GraduationCap size={28} className="text-indigo-600"/>, bg: "bg-indigo-50" },
              { title: "8th CPC & Pay Rules", desc: "Latest updates on the 7th Pay Commission, upcoming 8th CPC demands, and tax slab overviews.", icon: <Banknote size={28} className="text-teal-600"/>, bg: "bg-teal-50" },
              { title: "Pension & NPS", desc: "Simplifying National Pension System (NPS), OPS, GPF, and Rs 25 Lakh Gratuity rules.", icon: <Briefcase size={28} className="text-amber-600"/>, bg: "bg-amber-50" },
              { title: "Service & Leave Rules", desc: "Clear explanations of CCS Leave Rules, CCL, HPL, Lien, and Reversion legal rulings.", icon: <BookOpen size={28} className="text-blue-600"/>, bg: "bg-blue-50" },
              { title: "Rule 38 Transfers", desc: "Navigating the online transfer portals (APT 2.0), cancellation policies, and mutual transfers.", icon: <Repeat size={28} className="text-orange-600"/>, bg: "bg-orange-50" },
              { title: "CGHS & Medical", desc: "Step-by-step guides on Central Government Health Scheme benefits and claims.", icon: <ShieldAlert size={28} className="text-rose-600"/>, bg: "bg-rose-50" },
            ].map((feature, idx) => (
              <div key={idx} className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl transition-all hover:-translate-y-1">
                <div className={`w-14 h-14 rounded-2xl ${feature.bg} flex items-center justify-center mb-6`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-[#000080] mb-3">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Connect Section */}
      <div id="connect" className="py-20 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-extrabold text-[#000080] mb-6">Stay in the loop across all our platforms</h2>
          <p className="text-slate-600 text-lg mb-12 max-w-2xl mx-auto">Subscribe and follow us for daily government notifications, financial planning tips, and real-life examples.</p>
          
          <div className="flex flex-wrap justify-center gap-4 max-w-4xl mx-auto">
            <SocialButton href="https://youtube.com/@governmentemployeeessentials" icon={<Youtube />} label="YouTube" color="bg-red-50 text-red-600 hover:bg-red-600 hover:text-white border-red-200" sub="Daily Updates" />
            <SocialButton href="https://t.me/govempessentials" icon={<MessageCircle />} label="Telegram" color="bg-blue-50 text-blue-500 hover:bg-blue-500 hover:text-white border-blue-200" sub="PDFs & Circulars" />
            <SocialButton href="https://www.facebook.com/share/18Gbsakz7s/" icon={<Facebook />} label="Facebook" color="bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white border-indigo-200" sub="Community" />
            <SocialButton href="https://www.instagram.com/govempessential?igsh=MTJqOHY3MHRxaGkzdg==" icon={<Instagram />} label="Instagram" color="bg-pink-50 text-pink-600 hover:bg-pink-600 hover:text-white border-pink-200" sub="Quick Tips & Reels" />
            <SocialButton href="https://govempessentials.blogspot.com" icon={<Globe />} label="Website" color="bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white border-emerald-200" sub="Detailed Articles" />
            <SocialButton href="mailto:govempessentials@gmail.com" icon={<AtSign />} label="Email Us" color="bg-slate-100 text-slate-700 hover:bg-slate-700 hover:text-white border-slate-300" sub="Business Inquiries" />
          </div>
        </div>
      </div>

      <footer className="bg-[#000080] text-slate-400 py-8 text-center">
        <p>© 2026 GovEmp Essentials. Making Government Rules Simple & Useful.</p>
      </footer>
    </div>
  );
}

function SocialButton({ href, icon, label, color, sub }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={`flex flex-col items-center justify-center p-6 rounded-3xl border transition-all duration-300 w-40 h-40 ${color}`}>
      <div className="mb-3">{React.cloneElement(icon, { size: 32 })}</div>
      <span className="font-bold text-sm">{label}</span>
      <span className="text-[10px] opacity-80 mt-1 uppercase tracking-wider text-center">{sub}</span>
    </a>
  );
}

// ==========================================
// --- 1. GATEWAY SCREENS ---
// ==========================================

function RoleSelectionScreen({ onSelect, onBack }) {
  const handleLogoError = (e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; };

  return (
    <div className="min-h-screen bg-[#000080] flex items-center justify-center p-4 relative overflow-hidden font-sans">
      <button onClick={onBack} className="absolute top-8 left-8 text-slate-300 hover:text-white flex items-center gap-2 transition-colors z-20">
        <ChevronLeft size={20} /> Back to Home
      </button>
      
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-[#ff9933]/20 rounded-full blur-3xl pointer-events-none"></div>
      
      <div className="max-w-4xl w-full bg-white rounded-3xl p-8 md:p-12 relative z-10 text-center shadow-2xl">
        <div className="w-24 h-24 bg-transparent flex items-center justify-center mx-auto mb-4">
          <img src="148.png" alt="GovEmp Essentials Logo" onError={handleLogoError} className="max-h-full object-contain drop-shadow-md" />
          <div style={{display: 'none'}} className="h-20 w-20 bg-[#000080] rounded-xl items-center justify-center text-[#ff9933] font-bold text-3xl">GE</div>
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold text-[#000080] mb-4 tracking-tight">GovEmp Essentials</h1>
        <p className="text-slate-500 text-lg mb-12 max-w-2xl mx-auto">Select your portal access level. Administrators manage content and AI parsing, while candidates and employees access study materials.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
          <button onClick={() => onSelect('admin')} className="group bg-slate-50 hover:bg-white border-2 border-slate-200 hover:border-[#000080] p-8 rounded-2xl transition-all text-left flex flex-col items-center text-center shadow-sm hover:shadow-xl hover:-translate-y-1">
            <div className="w-16 h-16 bg-blue-100 text-[#000080] rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform"><Lock size={28} /></div>
            <h2 className="text-2xl font-bold text-[#000080] mb-2">Admin Backend</h2>
            <p className="text-slate-500 text-sm">Upload raw DoPT orders, manage AI extractions, and oversee the content database.</p>
          </button>

          <button onClick={() => onSelect('user')} className="group bg-slate-50 hover:bg-white border-2 border-slate-200 hover:border-[#ff9933] p-8 rounded-2xl transition-all text-left flex flex-col items-center text-center shadow-sm hover:shadow-xl hover:-translate-y-1">
            <div className="w-16 h-16 bg-orange-100 text-[#ff9933] rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform"><User size={28} /></div>
            <h2 className="text-2xl font-bold text-[#000080] mb-2">Employee App</h2>
            <p className="text-slate-500 text-sm">Access structured rules, download PDFs, take LDCE mock tests, and query the semantic search chatbot.</p>
          </button>
        </div>
      </div>
    </div>
  );
}

function AdminLoginScreen({ onLoginSuccess, onBack }) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const handleLogoError = (e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; };

  const handleLogin = (e) => {
    e.preventDefault();
    setIsLoading(true); setError('');
    setTimeout(() => {
      if (username === 'admin' && password === 'admin123') onLoginSuccess();
      else { setError('Invalid credentials.'); setIsLoading(false); }
    }, 800);
  };

  return (
    <div className="min-h-screen bg-[#000080] flex items-center justify-center p-4 relative font-sans">
      <button onClick={onBack} className="absolute top-8 left-8 text-slate-300 hover:text-white flex items-center gap-2 transition-colors">
        <ChevronLeft size={20} /> Back
      </button>
      
      <div className="max-w-md w-full bg-white rounded-3xl p-8 md:p-10 shadow-2xl animate-in zoom-in-95 duration-300">
        <div className="w-20 h-20 bg-transparent flex items-center justify-center mx-auto mb-4">
          <img src="148.png" alt="GovEmp Essentials" onError={handleLogoError} className="max-h-full object-contain" />
          <div style={{display: 'none'}} className="h-16 w-16 bg-blue-50 text-[#000080] rounded-2xl items-center justify-center"><KeyRound size={28} /></div>
        </div>
        <h2 className="text-2xl font-bold text-[#000080] text-center mb-2">Admin Login</h2>
        <p className="text-slate-500 text-sm text-center mb-8">Credentials pre-filled for demonstration.</p>

        {error && <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl mb-6 flex items-center gap-2"><AlertCircle size={16} /> {error}</div>}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5">Username</label>
            <div className="relative">
              <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-11 pr-4 py-3.5 text-slate-900 focus:outline-none focus:border-[#000080] focus:ring-1 focus:ring-[#000080] transition-all font-medium" required />
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5">Password</label>
            <div className="relative">
              <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-11 pr-4 py-3.5 text-slate-900 focus:outline-none focus:border-[#000080] focus:ring-1 focus:ring-[#000080] transition-all font-medium" required />
            </div>
          </div>
          <button type="submit" disabled={isLoading} className="w-full bg-[#ff9933] hover:bg-[#e68a2e] text-[#000080] font-extrabold py-3.5 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-70 mt-4 text-lg">
            {isLoading ? <Loader2 size={20} className="animate-spin" /> : <><LogIn size={20} /> Secure Login</>}
          </button>
        </form>
      </div>
    </div>
  );
}

// ==========================================
// --- 2. ADMIN BACKEND PORTAL ---
// ==========================================

function AdminPortal({ onLogout, documents, setDocuments, modules }) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const handleLogoError = (e) => { e.target.style.display = 'none'; };

  return (
    <div className="flex h-screen bg-slate-100 text-slate-800 font-sans overflow-hidden">
      {isMobileMenuOpen && <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setIsMobileMenuOpen(false)} />}

      <nav className={`fixed inset-y-0 left-0 w-72 bg-[#000080] text-white z-50 transform transition-transform duration-300 ease-in-out flex flex-col md:relative md:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
             <div className="bg-white p-1.5 rounded-lg flex items-center justify-center h-12 w-12">
               <img src="148.png" alt="Logo" onError={handleLogoError} className="max-h-full object-contain" />
             </div>
             <div>
               <div className="font-bold text-white text-lg leading-tight">Admin Console</div>
               <div className="text-[10px] text-[#ff9933] uppercase tracking-widest font-bold">GovEmp Backend</div>
             </div>
          </div>
          <button onClick={() => setIsMobileMenuOpen(false)} className="md:hidden text-white/50 hover:text-white"><X size={24} /></button>
        </div>

        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-2">
          <AdminNavItem icon={<Activity />} label="System Overview" isActive={activeTab === 'dashboard'} onClick={() => {setActiveTab('dashboard'); setIsMobileMenuOpen(false);}} />
          <AdminNavItem icon={<UploadCloud />} label="Data Ingestion" isActive={activeTab === 'upload'} onClick={() => {setActiveTab('upload'); setIsMobileMenuOpen(false);}} />
          <AdminNavItem icon={<FileText />} label="Content Library" isActive={activeTab === 'library'} onClick={() => {setActiveTab('library'); setIsMobileMenuOpen(false);}} />
        </div>

        <div className="p-4 border-t border-white/10">
          <button onClick={onLogout} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-white/10 hover:bg-red-500/20 hover:text-red-300 text-white rounded-xl transition-colors font-bold">
             <Settings size={18} /> Secure Logout
          </button>
        </div>
      </nav>

      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        <header className="md:hidden bg-white border-b border-slate-200 p-4 flex items-center justify-between z-30">
          <span className="font-bold text-[#000080] flex items-center gap-2"><Database size={18} className="text-[#ff9933]"/> Admin Console</span>
          <button onClick={() => setIsMobileMenuOpen(true)} className="text-slate-600"><Menu size={24} /></button>
        </header>

        <div className="flex-1 overflow-y-auto p-6 md:p-10 custom-scrollbar relative">
           {activeTab === 'dashboard' && <AdminDashboard docs={documents} onUpload={() => setActiveTab('upload')} />}
           {activeTab === 'upload' && <AdminUpload modules={modules} setDocuments={setDocuments} onSuccess={() => setActiveTab('library')} />}
           {activeTab === 'library' && <AdminLibrary docs={documents} setDocuments={setDocuments} />}
        </div>
      </main>
    </div>
  );
}

function AdminNavItem({ icon, label, isActive, onClick }) {
  return (
    <button onClick={onClick} className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all font-bold ${isActive ? 'bg-white text-[#000080] shadow-md' : 'hover:bg-white/10 text-white/70 hover:text-white'}`}>
      {React.cloneElement(icon, { size: 20 })} {label}
    </button>
  );
}

function AdminDashboard({ docs, onUpload }) {
  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in">
      <div>
        <h1 className="text-3xl font-extrabold text-[#000080]">System Overview</h1>
        <p className="text-slate-500 mt-1">Manage structured documents extracted from circulars and manuals.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200 p-6 rounded-3xl flex items-center gap-5 shadow-sm">
          <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl"><FileText size={28} /></div>
          <div>
            <div className="text-3xl font-extrabold text-slate-900">{docs.length}</div>
            <div className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-1">Processed Docs</div>
          </div>
        </div>
        <div className="bg-white border border-slate-200 p-6 rounded-3xl flex items-center gap-5 shadow-sm">
          <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl"><Database size={28} /></div>
          <div>
            <div className="text-3xl font-extrabold text-slate-900">4,215</div>
            <div className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-1">Embeddings</div>
          </div>
        </div>
        <div className="bg-white border border-slate-200 p-6 rounded-3xl flex items-center gap-5 shadow-sm">
          <div className="p-4 bg-orange-50 text-[#ff9933] rounded-2xl"><Activity size={28} /></div>
          <div>
            <div className="text-3xl font-extrabold text-slate-900">Active</div>
            <div className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-1">AI Pipeline</div>
          </div>
        </div>
      </div>

      <div className="bg-[#000080] p-8 md:p-10 rounded-[2rem] flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl">
        <div>
          <div className="inline-block px-3 py-1 bg-[#ff9933] text-[#000080] text-[11px] font-extrabold rounded-md mb-3 uppercase tracking-widest">Admin Action</div>
          <h2 className="text-2xl font-bold text-white mb-2">Ingest New Circulars</h2>
          <p className="text-slate-300 text-[15px] max-w-xl leading-relaxed">Paste raw text of DoPT OMs, Pay Commission reports, LDCE rules, or Postal Manuals. The AI will extract rules, and create structured markdown notes for the user portal.</p>
        </div>
        <button onClick={onUpload} className="shrink-0 bg-[#ff9933] hover:bg-[#e68a2e] text-[#000080] font-extrabold px-8 py-4 rounded-2xl flex items-center gap-2 transition-all shadow-lg hover:-translate-y-1">
          <UploadCloud size={20} /> Open Ingestion Tool
        </button>
      </div>
    </div>
  );
}

function AdminUpload({ modules, setDocuments, onSuccess }) {
  const [rawText, setRawText] = useState('');
  const [processingState, setProcessingState] = useState('idle'); 
  const [selectedModule, setSelectedModule] = useState(modules[0].id);
  const [docTitle, setDocTitle] = useState('');

  const handleSimulateUpload = async () => {
    if (!rawText || !docTitle) return;
    setProcessingState('uploading');
    
    try {
      setTimeout(() => setProcessingState('ocr'), 1000);
      setTimeout(() => setProcessingState('ai'), 2000);

      const prompt = `Extract the key rules, policies, and guidelines from the following government document. Format the output in clean Markdown with headings (###), bold text for emphasis, and bullet points. Keep it professional and easy to read for employees.\n\nDocument Text:\n${rawText}`;
      const aiContent = await callGeminiAPI(prompt, "You are an expert government policy analyst.");

      setProcessingState('complete');
      const newDoc = {
        id: 'd_' + Date.now(), 
        module: selectedModule, 
        subject: 'AI Extracted Policy', 
        chapter: docTitle.substring(0, 20), 
        title: docTitle,
        content: aiContent
      };
      setDocuments(prev => [newDoc, ...prev]);
      setTimeout(onSuccess, 2000);
    } catch (err) {
      setProcessingState('idle');
      alert("AI extraction failed.");
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in">
      <div className="flex items-center gap-4 mb-8">
         <div className="p-4 bg-white border border-slate-200 text-[#000080] rounded-2xl shadow-sm"><UploadCloud size={28} /></div>
         <div>
           <h1 className="text-3xl font-extrabold text-[#000080]">Data Ingestion Pipeline</h1>
           <p className="text-slate-500 font-medium">Parse unstructured Govt orders into readable notes.</p>
         </div>
      </div>

      {processingState === 'idle' ? (
        <div className="bg-white border border-slate-200 rounded-3xl p-8 md:p-10 shadow-sm">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Document Title</label>
              <input type="text" value={docTitle} onChange={(e) => setDocTitle(e.target.value)} placeholder="e.g., Circular on PPF Maturity 2026" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-slate-900 focus:outline-none focus:border-[#000080] focus:ring-1 focus:ring-[#000080] transition-colors font-medium" />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Assign to Module</label>
              <select value={selectedModule} onChange={(e) => setSelectedModule(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-slate-900 focus:outline-none focus:border-[#000080] focus:ring-1 focus:ring-[#000080] transition-colors font-medium">
                {modules.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Paste Raw Text (For AI Processing)</label>
              <textarea value={rawText} onChange={(e) => setRawText(e.target.value)} rows={6} placeholder="Paste the raw text of the Office Memorandum or Policy here..." className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-slate-900 focus:outline-none focus:border-[#000080] focus:ring-1 focus:ring-[#000080] transition-colors font-medium custom-scrollbar"></textarea>
            </div>
            <button onClick={handleSimulateUpload} disabled={!rawText || !docTitle || processingState !== 'idle'} className="w-full bg-[#000080] hover:bg-[#000066] disabled:opacity-50 text-white font-bold py-4 rounded-xl transition-all shadow-md flex items-center justify-center gap-2 text-lg">
              <Settings size={20} /> ✨ Run AI Extraction
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-3xl p-16 shadow-sm text-center">
          {processingState === 'complete' ? (
            <div className="animate-in zoom-in">
              <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6"><CheckCircle size={48} /></div>
              <h2 className="text-3xl font-extrabold text-slate-900 mb-2">Processing Complete</h2>
              <p className="text-slate-500 font-medium">Document mapped and pushed to GovEmp App.</p>
            </div>
          ) : (
            <div className="space-y-8 max-w-md mx-auto">
              <Loader2 size={64} className="mx-auto text-[#ff9933] animate-spin" />
              <div>
                <h2 className="text-xl font-bold text-slate-800 mb-3">
                  {processingState === 'uploading' && "1/3: Securely uploading..."}
                  {processingState === 'ocr' && "2/3: Running GovEmp AI Analysis..."}
                  {processingState === 'ai' && "3/3: Simplifying Rules & Structuring..."}
                </h2>
                <div className="w-full bg-slate-100 rounded-full h-3 mt-4 overflow-hidden shadow-inner">
                  <div className="bg-[#ff9933] h-3 transition-all duration-1000 ease-out rounded-full" style={{ width: processingState === 'uploading' ? '33%' : processingState === 'ocr' ? '66%' : '90%' }}></div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function AdminLibrary({ docs, setDocuments }) {
  const handleDelete = (id) => setDocuments(prev => prev.filter(d => d.id !== id));

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
           <h1 className="text-3xl font-extrabold text-[#000080]">Content Library</h1>
           <p className="text-slate-500 font-medium mt-1">Manage {docs.length} simplified rule documents.</p>
        </div>
      </div>
      <div className="grid gap-4">
        {docs.map(doc => (
          <div key={doc.id} className="bg-white border border-slate-200 p-6 rounded-2xl flex items-center justify-between hover:shadow-md transition-shadow">
            <div className="flex items-center gap-5">
               <div className="p-3 bg-blue-50 text-blue-600 rounded-xl hidden sm:block"><FileText size={24} /></div>
               <div>
                 <h3 className="font-bold text-slate-900 text-lg mb-1">{doc.title}</h3>
                 <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">{doc.subject} • {doc.chapter}</p>
               </div>
            </div>
            <div className="flex gap-3 items-center">
              <span className="hidden md:inline-block px-3 py-1.5 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-lg border border-emerald-200">Active</span>
              <button onClick={() => handleDelete(doc.id)} className="p-2.5 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors border border-transparent hover:border-rose-200" title="Delete">
                <Trash2 size={20} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ==========================================
// --- 3. USER FRONTEND PORTAL ---
// ==========================================

function UserPortal({ onLogout, documents, quizzes, modules }) {
  const [activeView, setActiveView] = useState('dashboard');
  const [activeModuleFilter, setActiveModuleFilter] = useState('all');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navigateTo = (view) => { setActiveView(view); setIsMobileMenuOpen(false); };
  const handleLogoError = (e) => { e.target.style.display = 'none'; };

  return (
    <div className="flex h-screen bg-slate-50 text-slate-800 font-sans overflow-hidden">
      {isMobileMenuOpen && <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 md:hidden" onClick={() => setIsMobileMenuOpen(false)} />}

      <nav className={`fixed inset-y-0 left-0 w-72 bg-white z-50 transform transition-transform duration-300 ease-in-out flex flex-col md:relative md:translate-x-0 border-r border-slate-200 shadow-xl md:shadow-none ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <div className="flex items-center gap-3">
             <div className="bg-transparent p-1 rounded-lg">
               <img src="148.png" alt="GovEmp" onError={handleLogoError} className="h-10 w-auto object-contain" />
             </div>
            <div>
              <span className="text-lg font-extrabold text-[#000080] tracking-tight block leading-tight">GovEmp Essentials</span>
            </div>
          </div>
          <button onClick={() => setIsMobileMenuOpen(false)} className="md:hidden text-slate-400 hover:text-[#000080] p-1"><X size={24} /></button>
        </div>

        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-2 custom-scrollbar">
          <UserNavItem icon={<Home />} label="Dashboard" isActive={activeView === 'dashboard'} onClick={() => navigateTo('dashboard')} />
          <UserNavItem icon={<BookOpen />} label="Detailed Rules" isActive={activeView === 'study'} onClick={() => navigateTo('study')} />
          <UserNavItem icon={<FileCheck />} label="LDCE Mock Tests" isActive={activeView === 'quiz'} onClick={() => navigateTo('quiz')} />
          <UserNavItem icon={<MessageSquare />} label="Ask GovEmp AI" isActive={activeView === 'chat'} onClick={() => navigateTo('chat')} />
          
          <div className="mt-8 mb-4 px-4">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Covered Departments</div>
          </div>
          <div className="space-y-1 px-2">
            {modules.map(m => (
               <div key={m.id} className="flex items-center gap-3 px-3 py-2 text-sm text-slate-600 font-medium">
                  <div className={`w-2 h-2 rounded-full ${m.bg.replace('bg-', 'bg-').replace('100', '500')}`}></div>
                  <span className="truncate">{m.name}</span>
               </div>
            ))}
          </div>
        </div>

        <div className="p-5 border-t border-slate-100 bg-slate-50">
           <button onClick={onLogout} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-white hover:bg-slate-200 text-slate-700 rounded-xl transition-colors text-sm font-bold border border-slate-200 shadow-sm">
             <Settings size={18} /> Exit App
          </button>
        </div>
      </nav>

      <main className="flex-1 flex flex-col h-full overflow-hidden relative bg-slate-50">
        <header className="md:hidden bg-white border-b border-slate-200 p-4 flex items-center justify-between z-30 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="bg-[#000080] text-white p-1.5 rounded-lg"><BookOpen size={20} /></div>
            <span className="font-extrabold text-[#000080]">GovEmp Essentials</span>
          </div>
          <button onClick={() => setIsMobileMenuOpen(true)} className="text-slate-600 p-1.5 hover:bg-slate-100 rounded-lg"><Menu size={24} /></button>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
          <div className="max-w-6xl mx-auto h-full">
            {activeView === 'dashboard' && <UserDashboard onNavigate={navigateTo} docsCount={documents.length} quizCount={quizzes.length}/>}
            {activeView === 'study' && <UserStudyView docs={documents} modules={modules} activeModule={activeModuleFilter} setModule={setActiveModuleFilter} />}
            {activeView === 'quiz' && <UserQuizEngine quizzes={quizzes} modules={modules} activeModule={activeModuleFilter} setModule={setActiveModuleFilter} />}
            {activeView === 'chat' && <UserChatAssistant docs={documents} />}
          </div>
        </div>
      </main>
    </div>
  );
}

function UserNavItem({ icon, label, isActive, onClick }) {
  return (
    <button onClick={onClick} className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all text-[15px] font-bold ${isActive ? 'bg-blue-50 text-[#000080] shadow-sm border border-blue-100' : 'hover:bg-slate-100 text-slate-600 hover:text-slate-900 border border-transparent'}`}>
      {React.cloneElement(icon, { size: 20 })} {label}
    </button>
  );
}

function UserDashboard({ onNavigate, docsCount, quizCount }) {
  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-10">
      <div>
        <h1 className="text-3xl md:text-4xl font-extrabold text-[#000080]">Hello, Employee 👋</h1>
        <p className="text-slate-500 mt-2 text-lg">Stay updated with the latest detailed rules, taxes, and departmental LDCE exams.</p>
      </div>

      <div className="bg-[#000080] rounded-[2rem] p-8 md:p-12 relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#ff9933]/20 rounded-full blur-3xl -translate-y-10 translate-x-20 pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
          <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/20 text-[#ff9933] shadow-inner">
             <BookOpen size={56} strokeWidth={1.5} />
          </div>
          <div className="flex-1 text-center md:text-left">
            <div className="inline-block px-3 py-1.5 bg-[#ff9933] text-[#000080] text-[11px] font-extrabold rounded-md mb-4 uppercase tracking-widest">New Detailed Content</div>
            <h3 className="text-3xl font-extrabold text-white mb-3">GovEmp Library Updated</h3>
            <p className="text-blue-100 mt-2 mb-8 text-[16px] max-w-2xl leading-relaxed">We've expanded our LDCE modules to include CAPF, KVS, Railways, and India Post. We've also added highly detailed guides covering the New Tax Regime (AY 26-27), Reversion Rulings, and Rule 38 Transfers. **All files are now available for PDF download.**</p>
            <div className="flex flex-wrap justify-center md:justify-start gap-4">
              <button onClick={() => onNavigate('study')} className="bg-[#ff9933] hover:bg-[#e68a2e] text-[#000080] text-[15px] font-extrabold px-8 py-4 rounded-xl transition shadow-lg hover:-translate-y-1">
                Read & Download Rules
              </button>
              <button onClick={() => onNavigate('quiz')} className="bg-white/10 hover:bg-white/20 text-white text-[15px] font-bold px-8 py-4 rounded-xl border border-white/20 transition hover:-translate-y-1">
                Take LDCE Mock Test
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-5 hover:shadow-md transition">
          <div className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl"><GraduationCap size={32} /></div>
          <div><h3 className="font-extrabold text-slate-900 text-lg">Department Exams</h3><p className="text-sm font-medium text-slate-500">PA/SA, KVS, Customs</p></div>
        </div>
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-5 hover:shadow-md transition">
          <div className="p-4 bg-teal-50 text-teal-600 rounded-2xl"><Banknote size={32} /></div>
          <div><h3 className="font-extrabold text-slate-900 text-lg">Tax & Pay</h3><p className="text-sm font-medium text-slate-500">8th CPC & AY 26-27 Slabs</p></div>
        </div>
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-5 hover:shadow-md transition">
          <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl"><Briefcase size={32} /></div>
          <div><h3 className="font-extrabold text-slate-900 text-lg">Service Rules</h3><p className="text-sm font-medium text-slate-500">Reversion & Tech Resig</p></div>
        </div>
      </div>
    </div>
  );
}

function UserStudyView({ docs, modules, activeModule, setModule }) {
  const filteredDocs = activeModule === 'all' ? docs : docs.filter(d => d.module === activeModule);
  const [selectedDoc, setSelectedDoc] = useState(filteredDocs[0] || null);
  const [simpleExplanation, setSimpleExplanation] = useState('');
  const [isExplaining, setIsExplaining] = useState(false);

  useEffect(() => {
    if (filteredDocs.length > 0 && (!selectedDoc || !filteredDocs.find(d => d.id === selectedDoc.id))) setSelectedDoc(filteredDocs[0]);
    else if (filteredDocs.length === 0) setSelectedDoc(null);
    setSimpleExplanation('');
  }, [activeModule, filteredDocs]);

  const handleExplainSimply = async () => {
    if (!selectedDoc) return;
    setIsExplaining(true);
    setSimpleExplanation('');
    const prompt = `Please explain the following government rule in very simple terms, like you are explaining it to a beginner. Use bullet points and avoid heavy bureaucratic jargon.\n\nRule Title: ${selectedDoc.title}\nContent:\n${selectedDoc.content}`;
    const response = await callGeminiAPI(prompt, "You are a helpful assistant that simplifies complex government rules into plain, easy-to-understand language.");
    setSimpleExplanation(response);
    setIsExplaining(false);
  };

  // Robust PDF Generation Logic utilizing a hidden iframe and @media print CSS
  const handleDownloadPDF = () => {
    if (!selectedDoc) return;
    
    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    document.body.appendChild(iframe);
    
    const contentWindow = iframe.contentWindow;
    const contentDocument = contentWindow.document;

    const formatMarkdownToHTML = (text) => {
      return text.split('\n').map(line => {
        if (line.startsWith('### ')) return `<h3>${line.replace('### ', '')}</h3>`;
        if (line.startsWith('* **')) return `<li><strong>${line.split('**')[1]}</strong>${line.split('**')[2]}</li>`;
        if (line.startsWith('* ')) return `<li>${line.replace('* ', '')}</li>`;
        if (line.trim() === '') return `<br/>`;
        let parsed = line.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
        return `<p>${parsed}</p>`;
      }).join('');
    };
    
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>${selectedDoc.title}</title>
          <style>
            @media print {
              @page { size: A4; margin: 20mm; }
              body { 
                font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; 
                color: #333; 
                line-height: 1.6; 
                position: relative; 
                -webkit-print-color-adjust: exact;
              }
              .watermark-bg {
                position: fixed;
                top: 0; left: 0; right: 0; bottom: 0;
                background-image: url('${window.location.origin}/148.png');
                background-repeat: repeat;
                background-position: center;
                background-size: 300px;
                opacity: 0.08;
                z-index: -1000;
              }
              .header-box {
                text-align: center;
                border-bottom: 2px solid #000080;
                padding-bottom: 20px;
                margin-bottom: 30px;
              }
              .logo { height: 60px; margin-bottom: 10px; }
              h1 { color: #000080; font-size: 24px; margin-bottom: 5px; }
              h3 { color: #000080; margin-top: 25px; font-size: 18px; border-bottom: 1px solid #e2e8f0; padding-bottom: 5px;}
              .meta { color: #666; font-size: 14px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; }
              .content-block { font-size: 14px; }
              ul { padding-left: 20px; }
              li { margin-bottom: 10px; }
              strong { color: #000080; }
              .footer { 
                position: fixed; 
                bottom: 0; 
                width: 100%; 
                text-align: center; 
                font-size: 10px; 
                color: #888; 
                border-top: 1px solid #eee;
                padding-top: 10px;
              }
            }
          </style>
        </head>
        <body>
          <div class="watermark-bg"></div>
          
          <div class="header-box">
            <img src="${window.location.origin}/148.png" class="logo" alt="GovEmp Essentials Logo" onerror="this.style.display='none';" />
            <h1>${selectedDoc.title}</h1>
            <div class="meta">${selectedDoc.subject} • ${selectedDoc.chapter}</div>
          </div>
          
          <div class="content-block">
            ${formatMarkdownToHTML(selectedDoc.content)}
          </div>
          
          <div class="footer">
            © 2026 GovEmp Essentials. Provided for educational and preparation purposes.
          </div>
        </body>
      </html>
    `;

    contentDocument.open();
    contentDocument.write(htmlContent);
    contentDocument.close();

    setTimeout(() => {
      contentWindow.focus();
      contentWindow.print();
      setTimeout(() => { document.body.removeChild(iframe); }, 1000);
    }, 800);
  };

  return (
    <div className="h-full flex flex-col animate-in fade-in">
      <div className="flex gap-3 overflow-x-auto pb-4 mb-2 custom-scrollbar snap-x">
        <button onClick={() => setModule('all')} className={`px-6 py-3 rounded-2xl text-[15px] font-extrabold whitespace-nowrap transition-all shrink-0 snap-start ${activeModule === 'all' ? 'bg-[#000080] text-white shadow-md' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>All Rules</button>
        {modules.map(mod => (
          <button key={mod.id} onClick={() => setModule(mod.id)} className={`px-5 py-3 rounded-2xl text-[15px] font-bold whitespace-nowrap transition-all flex items-center gap-2 shrink-0 snap-start ${activeModule === mod.id ? `${mod.bg} ${mod.color} border ${mod.border} shadow-sm ring-1 ring-${mod.color.split('-')[1]}-400` : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
            {mod.icon} {mod.name}
          </button>
        ))}
      </div>

      <div className="flex-1 flex flex-col md:flex-row gap-6 min-h-0">
        <div className="w-full md:w-1/3 overflow-y-auto space-y-4 pr-2 custom-scrollbar pb-10 md:pb-0">
          {filteredDocs.length === 0 ? (
             <div className="p-8 text-center bg-white border border-dashed border-slate-300 rounded-3xl text-slate-500 font-medium">No documents in this category.</div>
          ) : (
            filteredDocs.map(doc => {
              const isSelected = selectedDoc?.id === doc.id;
              const modInfo = modules.find(m => m.id === doc.module) || modules[0];
              return (
                <div key={doc.id} onClick={() => setSelectedDoc(doc)} className={`p-6 rounded-3xl border cursor-pointer transition-all duration-200 ${isSelected ? 'bg-white border-[#000080] shadow-lg scale-[1.02] ring-1 ring-[#000080]' : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-sm'}`}>
                  <span className={`text-[10px] uppercase font-extrabold px-2.5 py-1.5 rounded-lg border mb-3 inline-block ${modInfo.bg} ${modInfo.color} ${modInfo.border}`}>{modInfo.name}</span>
                  <div className={`font-extrabold text-[16px] leading-snug ${isSelected ? 'text-[#000080]' : 'text-slate-800'}`}>{doc.title}</div>
                </div>
              );
            })
          )}
        </div>

        {selectedDoc ? (
          <div className="w-full md:w-2/3 bg-white rounded-[2rem] border border-slate-200 shadow-sm flex flex-col h-full overflow-hidden">
            <div className="p-8 md:p-10 border-b border-slate-100 bg-slate-50 relative flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none"><FileText size={120} /></div>
              <div className="z-10">
                <h1 className="text-2xl md:text-3xl font-extrabold text-[#000080] leading-tight tracking-tight max-w-2xl">{selectedDoc.title}</h1>
                <p className="text-[15px] font-bold text-slate-500 mt-3 uppercase tracking-wider">{selectedDoc.subject} • {selectedDoc.chapter}</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 z-10 shrink-0">
                <button onClick={handleExplainSimply} disabled={isExplaining} className="bg-[#ff9933] hover:bg-[#e68a2e] text-[#000080] px-5 py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 transition shadow-md hover:-translate-y-0.5 disabled:opacity-70">
                  {isExplaining ? <Loader2 size={18} className="animate-spin" /> : '✨ Explain Simply'}
                </button>
                <button onClick={handleDownloadPDF} className="bg-[#000080] hover:bg-[#000066] text-white px-5 py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 transition shadow-md hover:-translate-y-0.5">
                  <Download size={18} /> Save as PDF
                </button>
              </div>
            </div>
            <div className="p-8 md:p-10 overflow-y-auto flex-1 custom-scrollbar">
              {simpleExplanation && (
                <div className="mb-8 p-6 bg-orange-50 border border-[#ff9933]/30 rounded-2xl animate-in slide-in-from-top-4 shadow-sm">
                  <h4 className="font-extrabold text-[#000080] mb-3 flex items-center gap-2">✨ AI Simplified Explanation</h4>
                  <div className="text-slate-800 text-[15px] font-medium leading-relaxed" dangerouslySetInnerHTML={{ __html: simpleExplanation.replace(/\n/g, '<br/>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                </div>
              )}
              <div className="prose prose-slate max-w-4xl prose-headings:font-extrabold prose-h3:text-[#000080] prose-h3:mt-8 prose-h3:mb-5 prose-p:text-slate-700 prose-p:leading-relaxed prose-li:font-medium">
                {selectedDoc.content.split('\n').map((line, idx) => {
                  if (line.startsWith('### ')) return <h3 key={idx} className="flex items-center gap-3 text-xl"><div className="w-2 h-6 bg-[#ff9933] rounded-full"></div>{line.replace('### ', '')}</h3>;
                  if (line.startsWith('* **')) return <li key={idx} className="ml-5 mb-3 text-[16px] text-slate-700"><strong className="text-[#000080] bg-blue-50 px-1.5 py-0.5 rounded-md">{line.split('**')[1]}</strong>{line.split('**')[2]}</li>;
                  if (line.startsWith('* ')) return <li key={idx} className="ml-5 mb-3 text-[16px] text-slate-700">{line.replace('* ', '')}</li>;
                  if (line.trim() === '') return null;
                  
                  const parsedLine = line.split(/(\*\*.*?\*\*)/g).map((part, index) => {
                    if (part.startsWith('**') && part.endsWith('**')) {
                      return <strong key={index} className="text-[#000080]">{part.slice(2, -2)}</strong>;
                    }
                    return part;
                  });

                  return <p key={idx} className="mb-5 text-[16px] font-medium leading-loose text-slate-700">{parsedLine}</p>;
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="hidden md:flex w-2/3 bg-slate-50 rounded-[2rem] border border-dashed border-slate-300 items-center justify-center text-slate-400 flex-col gap-4">
            <BookOpen size={48} className="text-slate-300"/>
            <span className="font-bold text-lg">Select a rule to read.</span>
          </div>
        )}
      </div>
    </div>
  );
}

function UserQuizEngine({ quizzes, modules, activeModule }) {
  const [quizState, setQuizState] = useState('start'); 
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [score, setScore] = useState(0);

  const filteredQuiz = activeModule === 'all' ? quizzes : quizzes.filter(q => q.module === activeModule);

  const startQuiz = () => { setQuizState('active'); setCurrentQuestionIdx(0); setAnswers({}); setScore(0); };
  const handleSelectOption = (idx) => { if (quizState !== 'review') setAnswers(prev => ({ ...prev, [currentQuestionIdx]: idx })); };
  const handleNext = () => { currentQuestionIdx < filteredQuiz.length - 1 ? setCurrentQuestionIdx(prev => prev + 1) : submitQuiz(); };
  
  const submitQuiz = () => {
    let s = 0; filteredQuiz.forEach((q, idx) => { if (answers[idx] === q.correctAnswer) s++; });
    setScore(s); setQuizState('review'); setCurrentQuestionIdx(0);
  };

  if (filteredQuiz.length === 0) return (
    <div className="h-full flex items-center justify-center animate-in fade-in"><div className="text-center p-10 bg-white rounded-3xl border border-slate-200 max-w-sm"><AlertCircle size={48} className="mx-auto text-slate-300 mb-4" /><p className="text-slate-500 font-bold">No mock tests available for this module.</p></div></div>
  );

  if (quizState === 'start') return (
    <div className="h-full flex items-center justify-center animate-in zoom-in-95 duration-300 pb-10">
      <div className="bg-white p-8 md:p-14 rounded-[2.5rem] border border-slate-200 shadow-xl max-w-xl w-full text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-3 bg-gradient-to-r from-[#000080] to-[#ff9933]"></div>
        <div className="w-24 h-24 bg-blue-50 text-[#000080] rounded-[2rem] flex items-center justify-center mx-auto mb-8 border border-blue-100 transform -rotate-3"><FileCheck size={48} /></div>
        <h2 className="text-3xl font-extrabold text-slate-900 mb-4 tracking-tight">LDCE & Rules Mock Simulator</h2>
        <p className="text-slate-500 mb-10 text-[16px] leading-relaxed font-medium">Test your knowledge on Income Tax, Reversion Rules, KVS/CISF Exams, and Gratuity limits.<br/><span className="inline-block mt-5 px-5 py-2 bg-[#ff9933]/10 text-[#000080] font-extrabold rounded-xl border border-[#ff9933]/20">{filteredQuiz.length} Questions</span></p>
        <button onClick={startQuiz} className="w-full bg-[#000080] hover:bg-[#000066] text-white font-extrabold py-4 rounded-2xl transition-all shadow-lg hover:-translate-y-1 text-lg">Start Evaluation</button>
      </div>
    </div>
  );

  const currentQ = filteredQuiz[currentQuestionIdx];
  const isAnswered = answers[currentQuestionIdx] !== undefined;
  const isCorrect = answers[currentQuestionIdx] === currentQ.correctAnswer;
  const modInfo = modules.find(m => m.id === currentQ.module);

  return (
    <div className="h-full flex flex-col max-w-3xl mx-auto animate-in fade-in pb-10 md:pb-0">
      <div className="flex justify-between items-center mb-8">
        <div className="text-[13px] font-extrabold text-slate-500 uppercase tracking-widest bg-white px-5 py-2.5 rounded-xl border border-slate-200 shadow-sm">Question {currentQuestionIdx + 1} of {filteredQuiz.length}</div>
        {quizState === 'review' && <div className="px-6 py-2.5 rounded-xl font-extrabold bg-[#000080] text-white shadow-md text-lg tracking-wide">Score: {score}/{filteredQuiz.length}</div>}
      </div>
      <div className="w-full h-3 bg-slate-200 rounded-full mb-8 overflow-hidden shadow-inner">
        <div className="h-full bg-[#ff9933] transition-all duration-500 rounded-full" style={{ width: `${((currentQuestionIdx + 1) / filteredQuiz.length) * 100}%` }}></div>
      </div>
      <div className="bg-white p-6 md:p-12 rounded-[2rem] border border-slate-200 shadow-sm flex-1 overflow-y-auto mb-6 custom-scrollbar">
        <div className="flex flex-wrap gap-3 mb-8">
           <span className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[11px] font-extrabold rounded-lg border uppercase tracking-wider ${modInfo?.bg} ${modInfo?.color} ${modInfo?.border}`}>{modInfo?.icon} {modInfo?.name}</span>
           <span className="px-3.5 py-1.5 bg-slate-100 text-slate-600 text-[11px] font-extrabold rounded-lg border border-slate-200 uppercase tracking-wider">{currentQ.type}</span>
        </div>
        <h3 className="text-xl md:text-2xl font-extrabold text-slate-900 mb-10 leading-relaxed">{currentQ.question}</h3>
        <div className="space-y-4">
          {currentQ.options.map((opt, idx) => {
            let btnClass = "w-full text-left p-5 md:p-6 rounded-2xl border-2 transition-all duration-200 flex justify-between items-center font-bold ";
            let icon = null;
            if (quizState === 'active') btnClass += answers[currentQuestionIdx] === idx ? "border-[#000080] bg-blue-50 text-[#000080] shadow-md transform scale-[1.01]" : "border-slate-200 hover:border-[#000080]/30 hover:bg-slate-50 text-slate-700";
            else if (idx === currentQ.correctAnswer) { btnClass += "border-emerald-500 bg-emerald-50 text-emerald-900 shadow-sm"; icon = <CheckCircle className="text-emerald-600 ml-4 shrink-0" size={24} />; }
            else if (answers[currentQuestionIdx] === idx) { btnClass += "border-rose-500 bg-rose-50 text-rose-900"; icon = <X className="text-rose-600 ml-4 shrink-0" size={24} />; }
            else btnClass += "border-slate-200 text-slate-400 opacity-50";
            return <button key={idx} onClick={() => handleSelectOption(idx)} disabled={quizState === 'review'} className={btnClass}><span className="text-[16px] leading-snug">{opt}</span>{icon}</button>;
          })}
        </div>
        {quizState === 'review' && (
          <div className={`mt-10 p-8 rounded-2xl border animate-in slide-in-from-top-4 ${isCorrect ? 'bg-emerald-50/80 border-emerald-200' : 'bg-rose-50/80 border-rose-200'}`}>
            <h4 className={`font-extrabold mb-3 flex items-center gap-2 text-lg ${isCorrect ? 'text-emerald-800' : 'text-rose-800'}`}><AlertCircle size={22} /> Rule Analysis</h4>
            <p className="text-slate-800 text-[15px] md:text-[16px] font-medium leading-relaxed">{currentQ.explanation}</p>
          </div>
        )}
      </div>
      <div className="flex justify-between items-center pb-4">
        {quizState === 'review' ? (
          <>
            <button onClick={() => setCurrentQuestionIdx(prev => Math.max(0, prev - 1))} disabled={currentQuestionIdx === 0} className="px-8 py-4 rounded-xl font-bold text-slate-500 disabled:opacity-30 hover:bg-white border border-transparent hover:border-slate-200 transition">Prev</button>
            {currentQuestionIdx < filteredQuiz.length - 1 ? <button onClick={() => setCurrentQuestionIdx(prev => prev + 1)} className="px-10 py-4 rounded-xl font-extrabold bg-[#000080] text-white hover:bg-[#000066] shadow-lg hover:-translate-y-1 transition">Next</button> : <button onClick={startQuiz} className="px-10 py-4 rounded-xl font-extrabold bg-[#ff9933] text-[#000080] hover:bg-[#e68a2e] shadow-lg hover:-translate-y-1 transition">Retake Test</button>}
          </>
        ) : (
          <button onClick={handleNext} disabled={!isAnswered} className="ml-auto flex items-center gap-2 px-12 py-4 rounded-xl font-extrabold bg-[#000080] text-white disabled:opacity-30 hover:bg-[#000066] transition-all shadow-lg disabled:shadow-none hover:-translate-y-1">{currentQuestionIdx === filteredQuiz.length - 1 ? 'Submit' : 'Next'} <ChevronRight size={20} /></button>
        )}
      </div>
    </div>
  );
}

function UserChatAssistant({ docs }) {
  const [messages, setMessages] = useState([
    { id: 1, text: "GovEmp ✨ AI Oracle Online. I am powered by Gemini and have read all your study materials. How can I help?", sender: 'ai' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = { id: Date.now(), text: input, sender: 'user' };
    setMessages(prev => [...prev, userMsg]); 
    setInput(''); 
    setIsTyping(true);

    const contextText = docs?.map(d => `Title: ${d.title}\nContent: ${d.content}`).join('\n\n---\n\n') || "";
    const prompt = `User Query: ${userMsg.text}\n\nAnswer the user's query based ONLY on the following government rules context. If the answer is not in the context, say "I don't have that information in my current database." Keep the response concise, accurate, and format with markdown.\n\nContext:\n${contextText}`;

    const aiResponse = await callGeminiAPI(prompt, "You are a knowledgeable assistant helping government employees understand their service rules and policies.");

    setMessages(prev => [...prev, { id: Date.now()+1, text: aiResponse, sender: 'ai' }]); 
    setIsTyping(false);
  };

  return (
    <div className="h-full flex flex-col bg-white rounded-[2rem] border border-slate-200 shadow-xl overflow-hidden max-w-4xl mx-auto">
      <div className="bg-[#000080] p-6 flex items-center gap-4 text-white shrink-0 relative overflow-hidden">
         <div className="absolute top-0 right-0 w-64 h-64 bg-[#ff9933]/20 rounded-full blur-3xl -translate-y-32 translate-x-20 pointer-events-none"></div>
         <div className="bg-white/10 p-3 rounded-xl border border-white/20 shadow-inner relative z-10"><Search size={24} className="text-[#ff9933]" /></div>
         <div className="relative z-10"><h2 className="font-extrabold text-lg">GovEmp AI Oracle</h2><p className="text-[11px] text-blue-200 uppercase tracking-widest font-bold mt-1">Semantic Search Active</p></div>
      </div>
      <div className="flex-1 p-4 md:p-8 overflow-y-auto bg-slate-50 space-y-6 custom-scrollbar">
         {messages.map(msg => (
          <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] md:max-w-[75%] p-5 rounded-3xl text-[15px] font-medium leading-relaxed shadow-sm ${msg.sender === 'user' ? 'bg-[#000080] text-white rounded-br-sm' : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm'}`} dangerouslySetInnerHTML={{ __html: msg.text.replace(/\*\*(.*?)\*\*/g, '<strong class="font-extrabold text-[#000080]">$1</strong>') }} />
          </div>
         ))}
         {isTyping && <div className="flex justify-start"><div className="bg-white border border-slate-200 p-5 rounded-3xl rounded-bl-sm flex gap-2.5 items-center shadow-sm"><div className="w-2.5 h-2.5 bg-[#ff9933] rounded-full animate-bounce"></div><div className="w-2.5 h-2.5 bg-[#ff9933] rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div><div className="w-2.5 h-2.5 bg-[#ff9933] rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div></div></div>}
         <div ref={messagesEndRef} />
      </div>
      <div className="p-4 md:p-6 bg-white border-t border-slate-100">
         <div className="flex items-center relative shadow-sm rounded-2xl">
           <input type="text" value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSend()} placeholder="Ask about Income Tax, KVS, Reversion or Rules..." className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-6 pr-16 py-4 focus:ring-2 focus:ring-[#000080] outline-none font-bold text-slate-800 placeholder:text-slate-400 placeholder:font-medium" disabled={isTyping} />
           <button onClick={handleSend} disabled={!input.trim() || isTyping} className="absolute right-2 bg-[#000080] text-white w-12 h-12 rounded-xl flex items-center justify-center hover:bg-[#000066] disabled:opacity-50 transition shadow-md"><Send size={20} className="ml-1"/></button>
         </div>
         <div className="flex gap-2 mt-4 overflow-x-auto custom-scrollbar pb-1 justify-center">
           <button onClick={() => setInput("What is the limit for New Tax Regime AY 26-27?")} className="text-[12px] font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-xl whitespace-nowrap transition border border-slate-200">✨ Income Tax Limits</button>
           <button onClick={() => setInput("Can an employee be reverted below their original entry post?")} className="text-[12px] font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-xl whitespace-nowrap transition border border-slate-200">✨ Reversion Rules</button>
           <button onClick={() => setInput("Does the 25 Lakh Gratuity limit apply to PSUs?")} className="text-[12px] font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-xl whitespace-nowrap transition border border-slate-200">✨ Gratuity PSU Rule</button>
         </div>
      </div>
    </div>
  );
}