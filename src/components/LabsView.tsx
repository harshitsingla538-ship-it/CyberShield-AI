import { useState } from 'react';
import { ArrowLeft, CheckCircle2, FlaskConical } from 'lucide-react';
import { LAB_SCENARIOS } from '../data/scamsAndLabs';
import type { Language } from '../types';

interface LabsViewProps {
  language: Language;
  completedLabs: string[];
  onMarkLabComplete: (labId: string) => void;
}

const INBOX_ITEMS = [
  {
    id: 'm1',
    from: 'noreply-alert@bank-verify-demo.xyz',
    subjectEn: 'URGENT: Update PAN within 2 hours or account blocked',
    subjectHi: 'अत्यावश्यक: 2 घंटे में PAN अपडेट करें वरना खाता बंद',
    bodyEn: 'Dear customer, click http://kyc-demo.xyz to verify OTP immediately.',
    bodyHi: 'प्रिय ग्राहक, OTP सत्यापित करने के लिए तुरंत http://kyc-demo.xyz खोलें।',
    isScam: true,
    whyEn: 'Suspicious domain (.xyz), generic greeting, artificial urgency, and OTP link.',
    whyHi: 'संदिग्ध डोमेन (.xyz), सामान्य अभिवादन, जल्दबाज़ी और OTP लिंक।',
  },
  {
    id: 'm2',
    from: 'library-notice@university.edu.in',
    subjectEn: 'Book return reminder: Introduction to Networking',
    subjectHi: 'पुस्तक वापसी अनुस्मारक: नेटवर्किंग का परिचय',
    bodyEn: 'Your borrowed book is due Friday. Please return it at the main desk during library hours. No links or payment needed.',
    bodyHi: 'आपकी पुस्तक शुक्रवार को देय है। कृपया पुस्तकालय समय में काउंटर पर लौटाएँ। कोई लिंक या भुगतान आवश्यक नहीं है।',
    isScam: false,
    whyEn: 'Expected message with no urgency, no payment request, and no suspicious links.',
    whyHi: 'सामान्य संदेश—कोई जल्दबाज़ी, भुगतान माँग या संदिग्ध लिंक नहीं।',
  },
  {
    id: 'm3',
    from: '+91-98XXX-XXXXX (Unknown personal number)',
    subjectEn: 'Power disconnection tonight at 9:30 PM',
    subjectHi: 'आज रात 9:30 बजे बिजली कनेक्शन कट जाएगा',
    bodyEn: 'Previous month bill not updated. Call officer immediately and install ElectricityUpdate.apk.',
    bodyHi: 'पिछले महीने का बिल अपडेट नहीं हुआ। तुरंत कॉल करें और ElectricityUpdate.apk इंस्टॉल करें।',
    isScam: true,
    whyEn: 'Personal number threat plus APK download—a classic electricity scam.',
    whyHi: 'निजी नंबर से धमकी और APK डाउनलोड—बिजली बिल ठगी का आम तरीक़ा।',
  },
];

const URL_PAIRS = [
  {
    id: 'p1',
    legit: 'https://cybercrime.gov.in/',
    fake: 'http://cybercrime.gov.in.alert-check.xyz/',
    hintEn: 'The real domain sits immediately before the first single "/".',
    hintHi: 'असली डोमेन पहले "/" से ठीक पहले होता है।',
  },
  {
    id: 'p2',
    legit: 'https://onlinesbi.sbi/',
    fake: 'https://sbi-kyc-unlock-demo.top/login',
    hintEn: 'Hyphenated brand words on unrelated .top domains are lookalikes.',
    hintHi: 'अनजान .top डोमेन पर ब्रांड नाम लिखना नकली पहचान का संकेत है।',
  },
];

const CALL_STEPS = [
  {
    promptEn: 'Caller: "I am speaking from Customs. A parcel in your Aadhaar name contains illegal items. Stay on video call and do not tell your family."',
    promptHi: 'कॉलर: "मैं कस्टम्स विभाग से बोल रहा हूँ। आपके आधार पर अवैध पार्सल पकड़ा गया है। वीडियो कॉल पर रहें और परिवार को न बताएँ।"',
    options: [
      {
        labelEn: 'Stay on the call and transfer money to prove innocence',
        labelHi: 'कॉल पर रहें और निर्दोष साबित होने के लिए पैसे भेज दें',
        safe: false,
        feedbackEn: 'Unsafe. Real agencies never ask for video-call "digital arrests" or verification payments.',
        feedbackHi: 'असुरक्षित। असली एजेंसियां वीडियो कॉल पर गिरफ्तारी या पैसों की माँग नहीं करतीं।',
      },
      {
        labelEn: 'Hang up immediately and inform a trusted family member',
        labelHi: 'तुरंत कॉल काटें और भरोसेमंद परिजन को बताएँ',
        safe: true,
        feedbackEn: 'Safe choice. Disconnecting breaks the isolation tactic right away.',
        feedbackHi: 'सुरक्षित कदम। कॉल काटने से डर और अलगाव की चाल तुरंत टूटती है।',
      },
    ],
  },
];

const INCIDENT_ORDER = [
  { id: 'step-bank', en: 'Call your bank & dial 1930 to freeze unauthorized transfers', hi: 'बैंक को कॉल करें और 1930 पर सूचना दें' },
  { id: 'step-pw', en: 'Reset exposed passwords from a separate clean device', hi: 'अलग साफ़ डिवाइस से उजागर पासवर्ड बदलें' },
  { id: 'step-evidence', en: 'Save screenshots, UTR IDs, and report on cybercrime.gov.in', hi: 'स्क्रीनशॉट व UTR सहेजकर cybercrime.gov.in पर रिपोर्ट करें' },
];

export function LabsView({ language, completedLabs, onMarkLabComplete }: LabsViewProps) {
  const hi = language === 'hi';
  const [activeLabId, setActiveLabId] = useState<string | null>(null);
  const [inboxChoices, setInboxChoices] = useState<Record<string, 'scam' | 'safe'>>({});
  const [urlChoices, setUrlChoices] = useState<Record<string, 'legit' | 'fake'>>({});
  const [callChoice, setCallChoice] = useState<number | null>(null);
  const [incidentChecks, setIncidentChecks] = useState<string[]>([]);

  const activeLab = LAB_SCENARIOS.find((l) => l.id === activeLabId) ?? null;

  if (activeLab) {
    const isDone = completedLabs.includes(activeLab.id);
    return (
      <div className="animate-view-enter mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <button
          type="button"
          onClick={() => setActiveLabId(null)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 hover:underline dark:text-sky-400"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {hi ? 'सभी लैब पर लौटें' : 'Back to all labs'}
        </button>

        <h1 className="mt-6 text-2xl font-bold text-slate-900 dark:text-slate-50">
          {activeLab.title[language]}
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          {hi
            ? 'यह एक सुरक्षित, काल्पनिक और केवल रक्षात्मक अभ्यास है।'
            : 'Safe, fictional, isolated simulation focused purely on recognition and defense.'}
        </p>

        {activeLab.type === 'inbox' && (
          <div className="mt-8 space-y-5">
            {INBOX_ITEMS.map((item) => {
              const choice = inboxChoices[item.id];
              const correct =
                choice && ((choice === 'scam' && item.isScam) || (choice === 'safe' && !item.isScam));
              return (
                <div key={item.id} className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111A26]">
                  <p className="font-mono-code text-xs text-slate-500 dark:text-slate-400">From: {item.from}</p>
                  <p className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">
                    {hi ? item.subjectHi : item.subjectEn}
                  </p>
                  <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">{hi ? item.bodyHi : item.bodyEn}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      aria-pressed={choice === 'scam'}
                      onClick={() => setInboxChoices((p) => ({ ...p, [item.id]: 'scam' }))}
                      className={`min-h-[40px] rounded-md border px-3.5 py-1.5 text-xs font-semibold ${
                        choice === 'scam'
                          ? 'border-amber-600 bg-amber-50 text-amber-900 dark:bg-amber-950 dark:text-amber-200'
                          : 'border-slate-300 text-slate-700 dark:border-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {hi ? 'संदिग्ध / ठगी' : 'Flag as Phishing'}
                    </button>
                    <button
                      type="button"
                      aria-pressed={choice === 'safe'}
                      onClick={() => setInboxChoices((p) => ({ ...p, [item.id]: 'safe' }))}
                      className={`min-h-[40px] rounded-md border px-3.5 py-1.5 text-xs font-semibold ${
                        choice === 'safe'
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                          : 'border-slate-300 text-slate-700 dark:border-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {hi ? 'सामान्य / सुरक्षित' : 'Looks Legitimate'}
                    </button>
                  </div>
                  {choice && (
                    <p role="status" className="mt-3 text-sm text-slate-700 dark:text-slate-300">
                      <strong className={correct ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}>
                        {correct ? (hi ? 'सही पहचान: ' : 'Correct: ') : hi ? 'ध्यान दें: ' : 'Review: '}
                      </strong>
                      {hi ? item.whyHi : item.whyEn}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {activeLab.type === 'url-compare' && (
          <div className="mt-8 space-y-5">
            {URL_PAIRS.map((pair, idx) => {
              const choice = urlChoices[pair.id];
              const legitFirst = idx % 2 === 0;
              const options: { key: 'legit' | 'fake'; label: string }[] = legitFirst
                ? [
                    { key: 'legit', label: pair.legit },
                    { key: 'fake', label: pair.fake },
                  ]
                : [
                    { key: 'fake', label: pair.fake },
                    { key: 'legit', label: pair.legit },
                  ];
              return (
                <div key={pair.id} className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111A26]">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {hi ? `जोड़ा ${idx + 1}: असली आधिकारिक पता चुनें` : `Pair ${idx + 1}: Select the authentic domain`}
                  </p>
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {options.map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        aria-pressed={choice === opt.key}
                        onClick={() => setUrlChoices((p) => ({ ...p, [pair.id]: opt.key }))}
                        className={`font-mono-code min-h-[48px] break-all rounded-md border p-3 text-start text-xs transition-colors ${
                          choice === opt.key
                            ? opt.key === 'legit'
                              ? 'border-emerald-600 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-100'
                              : 'border-amber-600 bg-amber-50 text-amber-950 dark:border-amber-500 dark:bg-amber-950/60 dark:text-amber-100'
                            : 'border-slate-300 bg-slate-50 text-slate-900 hover:border-sky-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  {choice && (
                    <p role="status" className="mt-3 text-sm text-slate-700 dark:text-slate-300">
                      <strong className={choice === 'legit' ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}>
                        {choice === 'legit' ? (hi ? 'सही! ' : 'Correct! ') : hi ? 'यह नकली है। ' : 'That one is a lookalike. '}
                      </strong>
                      {hi ? pair.hintHi : pair.hintEn}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {activeLab.type === 'call-branch' && (
          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111A26]">
            <p className="text-base font-medium text-slate-900 dark:text-slate-100">
              {hi ? CALL_STEPS[0].promptHi : CALL_STEPS[0].promptEn}
            </p>
            <div className="mt-5 space-y-3">
              {CALL_STEPS[0].options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-pressed={callChoice === idx}
                  onClick={() => setCallChoice(idx)}
                  className={`min-h-[44px] w-full rounded-md border p-4 text-start text-sm transition-colors ${
                    callChoice === idx
                      ? opt.safe
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-100'
                        : 'border-amber-600 bg-amber-50 text-amber-950 dark:border-amber-500 dark:bg-amber-950/60 dark:text-amber-100'
                      : 'border-slate-300 bg-slate-50 text-slate-900 hover:border-sky-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'
                  }`}
                >
                  {hi ? opt.labelHi : opt.labelEn}
                </button>
              ))}
            </div>
            {callChoice !== null && (
              <p className="mt-4 text-sm text-slate-700 dark:text-slate-300">
                <strong className={CALL_STEPS[0].options[callChoice].safe ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}>
                  {CALL_STEPS[0].options[callChoice].safe ? (hi ? 'सही निर्णय: ' : 'Great choice: ') : hi ? 'सावधान: ' : 'Be careful: '}
                </strong>
                {hi ? CALL_STEPS[0].options[callChoice].feedbackHi : CALL_STEPS[0].options[callChoice].feedbackEn}
              </p>
            )}
          </div>
        )}

        {activeLab.type === 'incident' && (
          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111A26]">
            <p className="text-sm text-slate-700 dark:text-slate-300">
              {hi
                ? 'गलती से OTP साझा करने के बाद इन तीन आवश्यक सुरक्षा कदमों का अभ्यास करें:'
                : 'Practice verifying the three critical recovery actions after an accidental OTP disclosure:'}
            </p>
            <div className="mt-5 space-y-3">
              {INCIDENT_ORDER.map((step, idx) => {
                const checked = incidentChecks.includes(step.id);
                return (
                  <label key={step.id} className="flex cursor-pointer items-center gap-3 rounded-md border border-slate-200 p-4 dark:border-slate-700">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setIncidentChecks((prev) =>
                          prev.includes(step.id) ? prev.filter((x) => x !== step.id) : [...prev, step.id]
                        )
                      }
                      className="h-4 w-4 rounded text-sky-600"
                    />
                    <span className="text-sm text-slate-900 dark:text-slate-100">
                      {idx + 1}. {step[language]}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-8">
          <button
            type="button"
            onClick={() => onMarkLabComplete(activeLab.id)}
            className={`inline-flex items-center gap-2 rounded-md px-5 py-2.5 text-sm font-semibold ${
              isDone
                ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                : 'bg-sky-600 text-white hover:bg-sky-700 dark:bg-sky-500 dark:text-slate-950'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            {isDone ? (hi ? 'लैब पूर्ण ✓' : 'Lab Completed ✓') : hi ? 'अभ्यास पूर्ण चिह्नित करें' : 'Mark Lab Complete'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-view-enter mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="max-w-3xl">
        <h1 className="flex items-center gap-2.5 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          <FlaskConical className="h-7 w-7 text-sky-600 dark:text-sky-400" aria-hidden="true" />
          {hi ? 'इंटरैक्टिव रक्षात्मक लैब' : 'Interactive Virtual Labs'}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {hi
            ? 'ये सभी अभ्यास सुरक्षित, काल्पनिक और केवल पहचान व बचाव सिखाने के लिए बनाए गए हैं। कोई आक्रामक या अनधिकृत गतिविधि शामिल नहीं है।'
            : 'Fictional, isolated simulations designed exclusively to teach scam recognition, safe verification, and incident response.'}
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
        {LAB_SCENARIOS.map((lab) => {
          const done = completedLabs.includes(lab.id);
          return (
            <div
              key={lab.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111A26]"
            >
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {lab.difficulty === 'beginner' ? (hi ? 'शुरुआती' : 'Beginner') : hi ? 'मध्यम' : 'Intermediate'} ·{' '}
                  {hi ? 'काल्पनिक सिमुलेशन' : 'Fictional simulation'}
                </p>
                <h2 className="mt-2 text-lg font-bold text-slate-900 dark:text-slate-50">
                  {lab.title[language]}
                </h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  {lab.description[language]}
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setActiveLabId(lab.id)}
                  className="rounded-md bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 dark:bg-sky-500 dark:text-slate-950"
                >
                  {hi ? 'अभ्यास शुरू करें' : 'Start Simulation'}
                </button>
                {done && (
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    {hi ? 'पूर्ण ✓' : 'Completed ✓'}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
