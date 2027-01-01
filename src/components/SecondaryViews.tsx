import { useState } from 'react';
import { Award, Download, Info, Printer, Search, Trash2 } from 'lucide-react';
import { COURSES } from '../data/courses';
import { ARTICLES, CAREER_ROADMAPS, INTERVIEW_QA } from '../data/scamsAndLabs';
import { buildIssuedCertificate, calculateCourseCompletion, CERTIFICATE_PASS_THRESHOLD } from '../lib/academyLogic';
import { downloadCertificatePdf } from '../lib/certificatePdf';
import { getStoredSizeBytes, STORAGE_KEY } from '../lib/storage';
import { matchTutorTopic, TUTOR_TOPICS } from '../lib/tutorMatcher';
import { EngineNotice } from './EngineNotice';
import type { AppView, IssuedCertificate, Language, ToolId } from '../types';

/* ------------------- 1. OFFLINE CYBER TUTOR ------------------- */
export function TutorView({
  language,
  onNavigate,
  onOpenTool,
}: {
  language: Language;
  onNavigate: (view: AppView) => void;
  onOpenTool: (tool: ToolId) => void;
}) {
  const hi = language === 'hi';
  const [question, setQuestion] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');

  const match = submittedQuery ? matchTutorTopic(submittedQuery) : null;

  return (
    <div className="animate-view-enter mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
        {hi ? 'साइबर ट्यूटर (ऑफ़लाइन शैक्षिक ज्ञानकोश)' : 'Cyber Tutor (Curated Offline Knowledge Base)'}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        {hi
          ? 'पारदर्शिता सूचना: इस संस्करण में कोई लाइव जनरेटिव AI मॉडल नहीं जुड़ा है। यह आपके प्रश्न को हमारे सत्यापित ऑफ़लाइन साइबर सुरक्षा उत्तरों और पाठों से मिलाता है।'
          : 'Transparency notice: No live generative AI model is connected in this frontend build. This tutor matches your question against our curated offline educational knowledge base and recommends relevant lessons.'}
      </p>

      <EngineNotice mode="educational" language={language} />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSubmittedQuery(question);
        }}
        className="mt-6 flex flex-col gap-3 sm:flex-row"
      >
        <label htmlFor="tutor-query" className="sr-only">
          {hi ? 'अपना साइबर सुरक्षा प्रश्न लिखें' : 'Ask a cybersecurity question'}
        </label>
        <input
          id="tutor-query"
          type="text"
          maxLength={300}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={hi ? 'जैसे: OTP ठगी क्या है? या UPI QR नियम?' : 'e.g. What is a digital arrest call? or UPI QR safety'}
          className="w-full rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
        <button
          type="submit"
          className="whitespace-nowrap rounded-md bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 dark:bg-sky-500 dark:text-slate-950"
        >
          {hi ? 'उत्तर खोजें' : 'Find Answer'}
        </button>
      </form>

      <div className="mt-4 flex flex-wrap gap-2">
        {TUTOR_TOPICS.slice(0, 6).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              const label = hi ? t.titleHi : t.titleEn;
              setQuestion(label);
              setSubmittedQuery(label);
            }}
            className="rounded-md bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {hi ? t.titleHi : t.titleEn}
          </button>
        ))}
      </div>

      {match && (
        <div role="status" className="mt-8 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111A26]">
          {match.matched ? (
            <>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
                {hi ? match.topic.titleHi : match.topic.titleEn}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {hi ? match.topic.answerHi : match.topic.answerEn}
              </p>
              <ul className="mt-4 list-disc space-y-1.5 ps-5 text-sm text-slate-700 dark:text-slate-300">
                {(hi ? match.topic.checklistHi : match.topic.checklistEn).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => {
                  if (match.topic.recommendedTool) {
                    onOpenTool(match.topic.recommendedTool);
                  } else {
                    onNavigate(match.topic.recommendedView);
                  }
                }}
                className="mt-5 rounded-md bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 dark:bg-sky-500 dark:text-slate-950"
              >
                {hi ? match.topic.recommendedLabelHi : match.topic.recommendedLabelEn}
              </button>
            </>
          ) : (
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                {hi ? 'यह प्रश्न स्थानीय ज्ञानकोश में नहीं मिला' : 'Topic not found in offline library'}
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                {hi
                  ? 'यह ऑफ़लाइन ट्यूटर केवल चुने हुए मुख्य विषयों को कवर करता है। ऊपर दिए गए किसी सुझाव पर क्लिक करें या अकादमी के पाठ पढ़ें।'
                  : 'This curated local tutor covers common safety topics only. Try one of the suggested topics above or browse CyberShield Academy lessons.'}
              </p>
            </div>
          )}
        </div>
      )}
      <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111A26]">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
          {hi ? 'त्वरित अभ्यास प्रश्न' : 'Quick Defensive Practice'}
        </h2>
        <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
          {hi
            ? 'कोई अनजान कॉलर कहता है कि आपके आधार पर अवैध पार्सल है और वीडियो कॉल पर पैसे ट्रांसफर करने को कहता है। पहला सही कदम क्या है?'
            : 'An unknown caller claims an illegal parcel uses your ID and asks you to stay on a video call and transfer money for "verification." What is the safest first step?'}
        </p>
        <div className="mt-4 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('report')}
            className="rounded-md bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 dark:bg-cyan-400 dark:text-slate-950"
          >
            {hi ? 'कॉल काटें और रिपोर्ट केंद्र खोलें' : 'Disconnect & Open Reporting Center'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('labs')}
            className="rounded-md border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {hi ? 'फ़र्ज़ी कॉल लैब में अभ्यास करें' : 'Practice in Call Lab'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------- 2. CAREERS ------------------- */
export function CareersView({ language }: { language: Language }) {
  const hi = language === 'hi';
  return (
    <div className="animate-view-enter mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          {hi ? 'साइबर सुरक्षा करियर रोडमैप' : 'Cybersecurity Career Development'}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {hi
            ? 'वास्तविक कौशल-आधारित सीखने के रास्ते। हम किसी वेतन या नौकरी की गारंटी नहीं देते—निरंतर अभ्यास और नैतिक प्रोजेक्ट ही सबसे अच्छा आधार हैं।'
            : 'Realistic skill-based learning roadmaps, beginner project ideas, and interview practice. No salary promises or job guarantees are claimed.'}
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {CAREER_ROADMAPS.map((rm) => (
          <article key={rm.id} className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111A26]">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">{rm.title[language]}</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{rm.summary[language]}</p>
            <h3 className="mt-4 text-xs font-semibold text-slate-900 dark:text-slate-100">
              {hi ? 'प्रमुख कौशल' : 'Core skills'}
            </h3>
            <ul className="mt-2 list-disc space-y-1 ps-5 text-sm text-slate-700 dark:text-slate-300">
              {rm.skills.map((s, i) => (
                <li key={i}>{s[language]}</li>
              ))}
            </ul>
            <p className="mt-4 border-t border-slate-200 pt-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
              <strong className="text-slate-900 dark:text-slate-200">{hi ? 'प्रोजेक्ट विचार: ' : 'Project idea: '}</strong>
              {rm.projectIdea[language]}
            </p>
          </article>
        ))}
      </div>

      <section className="mt-12">
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">
          {hi ? 'शुरुआती इंटरव्यू प्रश्न अभ्यास' : 'Beginner Interview Practice'}
        </h2>
        <div className="mt-5 space-y-4">
          {INTERVIEW_QA.map((item) => (
            <div key={item.id} className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111A26]">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{item.q[language]}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{item.a[language]}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ------------------- 3. CERTIFICATES ------------------- */
export function CertificatesView({
  language,
  completedLessons,
  quizBestScores,
  certificates,
  onIssueCertificate,
}: {
  language: Language;
  completedLessons: string[];
  quizBestScores: Record<string, number>;
  certificates: IssuedCertificate[];
  onIssueCertificate: (cert: IssuedCertificate) => void;
}) {
  const hi = language === 'hi';
  const [learnerName, setLearnerName] = useState('');
  const [verifyId, setVerifyId] = useState('');
  const [verifyAttempted, setVerifyAttempted] = useState(false);

  const verifiedCert = certificates.find(
    (c) => c.id.toUpperCase() === verifyId.trim().toUpperCase()
  );

  return (
    <div className="animate-view-enter mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          {hi ? 'पूर्णता प्रमाण पत्र' : 'Certificates of Completion'}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {hi
            ? `किसी कोर्स के सभी पाठ पूरे करें और अंतिम मूल्यांकन में कम से कम ${CERTIFICATE_PASS_THRESHOLD}% अंक प्राप्त करें। नाम देना पूरी तरह वैकल्पिक है।`
            : `Complete all lessons in a course and score at least ${CERTIFICATE_PASS_THRESHOLD}% on the final assessment. Providing your name is optional.`}
        </p>
      </div>

      <div className="mt-6 rounded-xl border border-slate-200 bg-slate-100 p-5 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
        <p className="flex items-start gap-2">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" aria-hidden="true" />
          <span>
            {hi
              ? 'ईमानदार सूचना: ये स्वतंत्र CyberShield AI पूर्णता प्रमाण पत्र हैं—ये सरकारी अनुमोदित, विश्वविद्यालय मान्यता प्राप्त या पेशेवर लाइसेंस नहीं हैं। प्रमाण पत्र केवल इस ब्राउज़र में सहेजे जाते हैं; दूसरे डिवाइस से वैश्विक सत्यापन के लिए सुरक्षित बैकएंड सर्वर आवश्यक है।'
              : 'Honest disclosure: These are independent CyberShield AI certificates of completion—not government-approved, university-accredited, or professional licenses. Certificates are stored locally in this browser only; cross-device trusted verification requires a signed backend server.'}
          </span>
        </p>
      </div>

      <div className="mt-6 max-w-md">
        <label htmlFor="cert-name-input" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
          {hi ? 'प्रमाण पत्र पर नाम (वैकल्पिक)' : 'Learner name on certificate (optional)'}
        </label>
        <input
          id="cert-name-input"
          type="text"
          maxLength={80}
          value={learnerName}
          onChange={(e) => setLearnerName(e.target.value)}
          placeholder={hi ? 'खाली छोड़ने पर "CyberShield Learner"' : 'Leave blank for "CyberShield Learner"'}
          className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
        {COURSES.map((course) => {
          const comp = calculateCourseCompletion(course, completedLessons, quizBestScores[course.id] ?? 0);
          const issued = certificates.find((c) => c.courseId === course.id);

          return (
            <div key={course.id} className="print-certificate-area rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111A26]">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">{course.title[language]}</h2>
              <p className="mt-1 font-mono-code text-xs text-slate-600 dark:text-slate-400">
                {hi ? 'पाठ' : 'Lessons'}: {comp.completedCount}/{comp.totalLessons} · {hi ? 'सर्वोत्तम स्कोर' : 'Best score'}: {quizBestScores[course.id] ?? 0}%
              </p>

              {issued ? (
                <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900 dark:bg-emerald-950/40">
                  <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">{issued.learnerName}</p>
                  <p className="mt-1 font-mono-code text-xs text-emerald-800 dark:text-emerald-300">
                    ID: {issued.id} · {issued.issuedAt} · {issued.scorePercent}%
                  </p>
                  <div className="no-print mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void downloadCertificatePdf(issued, language)}
                      className="inline-flex items-center gap-1.5 rounded-md bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-700 dark:bg-sky-500 dark:text-slate-950"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      {hi ? 'PDF डाउनलोड करें' : 'Download PDF'}
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:text-slate-200"
                    >
                      <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                      {hi ? 'प्रिंट करें' : 'Print'}
                    </button>
                  </div>
                </div>
              ) : comp.certificateEligible ? (
                <button
                  type="button"
                  onClick={() =>
                    onIssueCertificate(
                      buildIssuedCertificate(course, quizBestScores[course.id] ?? 0, learnerName)
                    )
                  }
                  className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 dark:bg-sky-500 dark:text-slate-950"
                >
                  <Award className="h-4 w-4" aria-hidden="true" />
                  {hi ? 'प्रमाण पत्र बनाएँ' : 'Generate Certificate'}
                </button>
              ) : (
                <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                  {hi
                    ? `अनलॉक करने के लिए सभी ${course.lessons.length} पाठ पूरे करें और अंतिम जाँच में 80%+ लाएँ।`
                    : `Finish all ${course.lessons.length} lessons and score 80%+ on the final quiz to unlock.`}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Honest Local Verification */}
      <section className="no-print mt-12 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111A26]">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
          {hi ? 'स्थानीय प्रमाण पत्र जाँच (केवल इसी ब्राउज़र में)' : 'Local Certificate Lookup (This Browser Only)'}
        </h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setVerifyAttempted(true);
          }}
          className="mt-4 flex flex-col gap-3 sm:flex-row sm:max-w-lg"
        >
          <label htmlFor="verify-cert-id" className="sr-only">
            {hi ? 'प्रमाण पत्र आईडी दर्ज करें' : 'Enter Certificate ID'}
          </label>
          <input
            id="verify-cert-id"
            type="text"
            maxLength={40}
            value={verifyId}
            onChange={(e) => {
              setVerifyId(e.target.value);
              setVerifyAttempted(false);
            }}
            placeholder="CSAI-2026-XXXXXX"
            className="font-mono-code w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            {hi ? 'जाँचें' : 'Check ID'}
          </button>
        </form>
        {verifyAttempted && (
          <p role="status" className="mt-3 text-sm text-slate-700 dark:text-slate-300">
            {verifiedCert
              ? hi
                ? `इस ब्राउज़र में मिला: ${verifiedCert.learnerName} — ${verifiedCert.courseTitleHi} (${verifiedCert.scorePercent}%, ${verifiedCert.issuedAt})`
                : `Found locally in this browser: ${verifiedCert.learnerName} — ${verifiedCert.courseTitleEn} (${verifiedCert.scorePercent}%, ${verifiedCert.issuedAt})`
              : hi
              ? 'इस ब्राउज़र में यह ID नहीं मिली। ध्यान दें कि दूसरे डिवाइस से सत्यापन के लिए बैकएंड सर्वर उपलब्ध नहीं है।'
              : 'Not found in this browser’s local storage. Cross-device verification is unavailable without a backend server.'}
          </p>
        )}
      </section>
    </div>
  );
}

/* ------------------- 4. ARTICLES / GUIDES ------------------- */
export function ArticlesView({ language }: { language: Language }) {
  const hi = language === 'hi';
  return (
    <div className="animate-view-enter mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
        {hi ? 'शैक्षिक मार्गदर्शिकाएँ एवं लेख' : 'Educational Guides & Articles'}
      </h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        {hi
          ? 'सरल भाषा में विश्वसनीय साइबर सुरक्षा जानकारी—बिना किसी बनावटी आँकड़े या डर फैलाने वाले शीर्षकों के।'
          : 'Plain-language guides built around established public recommendations—no fabricated statistics or scare headlines.'}
      </p>

      <div className="mt-8 space-y-6">
        {ARTICLES.map((art) => (
          <article key={art.id} className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#111A26]">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {art.category[language]} · {art.readTimeMinutes} {hi ? 'मिनट पढ़ें' : 'min read'}
            </p>
            <h2 className="mt-2 text-xl font-bold text-slate-900 dark:text-slate-50">{art.title[language]}</h2>
            <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-300">{art.excerpt[language]}</p>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {art.paragraphs.map((p, idx) => (
                <p key={idx}>{p[language]}</p>
              ))}
            </div>
            <p className="mt-4 border-t border-slate-200 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              {art.sourceNote[language]}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}

/* ------------------- 5. PRIVACY & LIMITATIONS ------------------- */
export function PrivacyView({
  language,
  completedLessonsCount,
  certificatesCount,
  onClearAllData,
}: {
  language: Language;
  completedLessonsCount: number;
  certificatesCount: number;
  onClearAllData: () => void;
}) {
  const hi = language === 'hi';
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [clearedMsg, setClearedMsg] = useState(false);
  const storedBytes = getStoredSizeBytes();

  return (
    <div className="animate-view-enter mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
        {hi ? 'गोपनीयता, सुरक्षा और आर्किटेक्चर सीमाएँ' : 'Privacy, Security & Limitations'}
      </h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        {hi
          ? 'सरल शब्दों में समझें कि CyberShield AI आपके डेटा का उपयोग कैसे करता है और क्या नहीं करता।'
          : 'Plain-language summary of what stays on your device, what is never collected, and which features require a backend server.'}
      </p>

      <div className="mt-8 space-y-6">
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111A26]">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
            {hi ? 'जो कभी सहेजा या भेजा नहीं जाता' : 'What is never stored or transmitted'}
          </h2>
          <ul className="mt-3 list-disc space-y-1.5 ps-5 text-sm text-slate-700 dark:text-slate-300">
            <li>{hi ? 'पासवर्ड शक्ति जाँच में टाइप किए गए पासवर्ड केवल RAM मेमोरी में रहते हैं।' : 'Passwords typed in the Password Strength Checker stay strictly in memory.'}</li>
            <li>{hi ? 'पेस्ट किए गए फ़िशिंग संदेश या URL कहीं अपलोड या सहेजे नहीं जाते।' : 'Pasted phishing messages and inspected URLs are never uploaded or saved.'}</li>
            <li>{hi ? 'कोई विज्ञापन, कोई ट्रैकिंग कुकी और कोई नकली विज़िटर विश्लेषण नहीं।' : 'No ads, no analytics cookies, and no fabricated visitor counters.'}</li>
          </ul>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111A26]">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
            {hi ? 'स्थानीय डेटा नियंत्रण (आपके ब्राउज़र में)' : 'Local Browser Storage Inspector'}
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            {hi
              ? `वर्तमान में इस ब्राउज़र में ${completedLessonsCount} पूर्ण पाठ और ${certificatesCount} प्रमाण पत्र सहेजे गए हैं (लगभग ${storedBytes} बाइट्स)।`
              : `Currently storing ${completedLessonsCount} completed lessons and ${certificatesCount} certificates in this browser (${storedBytes} bytes).`}
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-2 pe-4 font-semibold">{hi ? 'स्टोरेज कुंजी' : 'Storage Key'}</th>
                  <th className="py-2 pe-4 font-semibold">{hi ? 'सहेजा गया डेटा' : 'Contents Saved'}</th>
                  <th className="py-2 font-semibold">{hi ? 'बाहर भेजा जाता है?' : 'Transmitted?'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 dark:divide-slate-800/70 dark:text-slate-300">
                <tr>
                  <td className="py-2.5 pe-4 font-mono-code text-[11px]">{STORAGE_KEY}</td>
                  <td className="py-2.5 pe-4">
                    {hi
                      ? 'भाषा, थीम, लक्ष्य, पूर्ण पाठ/लैब, क्विज़ स्कोर, चेकलिस्ट और स्थानीय प्रमाण पत्र'
                      : 'Language, theme, learning goal, completed lessons/labs, quiz scores, checklists & local certs'}
                  </td>
                  <td className="py-2.5 font-semibold text-emerald-700 dark:text-emerald-400">
                    {hi ? 'नहीं (केवल ब्राउज़र)' : 'No (browser only)'}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pe-4 font-mono-code text-[11px]">{hi ? '(कोई नहीं)' : '(none)'}</td>
                  <td className="py-2.5 pe-4">
                    {hi
                      ? 'पासवर्ड, पेस्ट किए गए SMS/ईमेल, जाँचे गए URL, रिपोर्ट ड्राफ्ट टेक्स्ट'
                      : 'Entered passwords, pasted SMS/emails, inspected URLs, report draft text'}
                  </td>
                  <td className="py-2.5 font-semibold text-emerald-700 dark:text-emerald-400">
                    {hi ? 'कभी सहेजा नहीं' : 'Never persisted'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {!confirmOpen ? (
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="mt-4 inline-flex items-center gap-2 rounded-md border border-red-300 bg-red-50 px-4 py-2 text-sm font-semibold text-red-800 hover:bg-red-100 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              {hi ? 'सभी स्थानीय डेटा हटाएँ' : 'Delete All Local Data'}
            </button>
          ) : (
            <div className="mt-4 rounded-lg border border-red-300 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/60">
              <p className="text-sm font-medium text-red-900 dark:text-red-200">
                {hi
                  ? 'क्या आप वाकई सभी पाठ प्रगति, स्कोर और स्थानीय प्रमाण पत्र हटाना चाहते हैं?'
                  : 'Are you sure you want to remove all saved progress, quiz scores, and local certificates?'}
              </p>
              <div className="mt-3 flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onClearAllData();
                    setConfirmOpen(false);
                    setClearedMsg(true);
                  }}
                  className="rounded-md bg-red-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                >
                  {hi ? 'हाँ, हटाएँ' : 'Yes, delete'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmOpen(false)}
                  className="rounded-md border border-slate-300 bg-white px-4 py-1.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  {hi ? 'रद्द करें' : 'Cancel'}
                </button>
              </div>
            </div>
          )}

          {clearedMsg && (
            <p role="status" className="mt-3 text-sm text-emerald-700 dark:text-emerald-400">
              {hi ? 'सभी स्थानीय डेटा सफलतापूर्वक हटा दिया गया।' : 'All local browser data has been cleared.'}
            </p>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111A26]">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
            {hi ? 'बैकएंड-आधारित सुविधाएँ (वर्तमान में उपलब्ध नहीं)' : 'Backend-Dependent Features (Not Available Locally)'}
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            {hi
              ? 'यह निःशुल्क फ्रंटएंड-ओनली आर्किटेक्चर है। क्रॉस-डिवाइस प्रगति सिंक, वैश्विक रूप से सत्यापित डिजिटल प्रमाण पत्र, लाइव AI चैट, वास्तविक मैलवेयर स्कैनिंग, एडमिन डैशबोर्ड और फ़ीडबैक संग्रहण के लिए एक सुरक्षित बैकएंड सर्वर आवश्यक होता है।'
              : 'Because this deployment uses a free frontend-only architecture, cross-device progress sync, globally trusted certificate verification, live generative AI, real-time malware threat feeds, admin panels, and server-side analytics are intentionally not simulated.'}
          </p>
        </section>
      </div>
    </div>
  );
}
