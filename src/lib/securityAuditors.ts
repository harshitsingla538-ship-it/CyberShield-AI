export interface FileSecurityFinding {
  id: string;
  severity: 'info' | 'warning' | 'danger';
  titleEn: string;
  titleHi: string;
  detailEn: string;
  detailHi: string;
}

export interface FileInspectionResult {
  fileName: string;
  extension: string;
  detectedType: string;
  fileSizeBytes: number;
  riskLevel: 'low' | 'caution' | 'high';
  findings: FileSecurityFinding[];
  honestNoteEn: string;
  honestNoteHi: string;
}

const HIGH_RISK_EXTENSIONS = new Set([
  '.exe', '.apk', '.msi', '.bat', '.cmd', '.ps1', '.vbs', '.js', '.jse', '.scr', '.hta', '.jar', '.reg', '.lnk', '.iso', '.img', '.dmg', '.sh',
]);

const ARCHIVE_EXTENSIONS = new Set(['.zip', '.rar', '.7z', '.tar', '.gz']);

const DOCUMENT_EXTENSIONS = new Set(['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.txt', '.csv']);
const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp']);

function startsWithBytes(bytes: Uint8Array, sig: number[]): boolean {
  if (bytes.length < sig.length) return false;
  for (let i = 0; i < sig.length; i += 1) {
    if (bytes[i] !== sig[i]) return false;
  }
  return true;
}

export function detectMagicByteType(header: Uint8Array): string {
  if (startsWithBytes(header, [0x4d, 0x5a])) return 'windows-pe'; // MZ
  if (startsWithBytes(header, [0x7f, 0x45, 0x4c, 0x46])) return 'linux-elf'; // \x7fELF
  if (startsWithBytes(header, [0x25, 0x50, 0x44, 0x46])) return 'pdf'; // %PDF
  if (startsWithBytes(header, [0x89, 0x50, 0x4e, 0x47])) return 'png'; // PNG
  if (startsWithBytes(header, [0xff, 0xd8, 0xff])) return 'jpeg'; // JPEG
  if (startsWithBytes(header, [0x47, 0x49, 0x46, 0x38])) return 'gif'; // GIF8
  if (startsWithBytes(header, [0x50, 0x4b, 0x03, 0x04])) return 'zip-container'; // ZIP/APK/DOCX/JAR
  if (startsWithBytes(header, [0xca, 0xfe, 0xba, 0xbe])) return 'macho-or-java-class';
  if (startsWithBytes(header, [0x23, 0x21])) return 'shell-script'; // #!
  return 'unknown';
}

export function inspectSuspiciousFile(
  fileName: string,
  headerBytes: Uint8Array,
  fileSizeBytes: number
): FileInspectionResult {
  const safeName = fileName.trim() || 'unnamed-file';
  const lower = safeName.toLowerCase();
  const parts = lower.split('.');
  const extension = parts.length > 1 ? `.${parts[parts.length - 1]}` : '';
  const detectedType = detectMagicByteType(headerBytes);
  const findings: FileSecurityFinding[] = [];
  let riskPoints = 0;

  // 1. Right-to-left override (RTLO) spoofing character in filename
  if (/[\u202e\u202d\u200f]/.test(safeName)) {
    riskPoints += 65;
    findings.push({
      id: 'rtlo-spoof',
      severity: 'danger',
      titleEn: 'Hidden Unicode direction character in filename',
      titleHi: 'फ़ाइल नाम में छिपा हुआ Unicode दिशा अक्षर मिला',
      detailEn: 'Attackers use invisible characters to make an executable look like a PDF or image name.',
      detailHi: 'हमलावर असली एक्सटेंशन छिपाने के लिए अदृश्य अक्षरों का उपयोग करते हैं।',
    });
  }

  // 2. Double extension disguise (e.g., invoice.pdf.exe or card.jpg.apk)
  if (parts.length >= 3) {
    const prevExt = `.${parts[parts.length - 2]}`;
    if ((DOCUMENT_EXTENSIONS.has(prevExt) || IMAGE_EXTENSIONS.has(prevExt)) && HIGH_RISK_EXTENSIONS.has(extension)) {
      riskPoints += 60;
      findings.push({
        id: 'double-ext',
        severity: 'danger',
        titleEn: `Double-extension disguise detected (${prevExt}${extension})`,
        titleHi: `दोहरे एक्सटेंशन का धोखा मिला (${prevExt}${extension})`,
        detailEn: `This file appears to mimic a ${prevExt} file but is actually a ${extension} executable/installer.`,
        detailHi: `यह फ़ाइल ${prevExt} दस्तावेज़/फ़ोटो जैसी दिखती है लेकिन वास्तव में ${extension} इंस्टॉलर/प्रोग्राम है।`,
      });
    }
  }

  // 3. High-risk executable or Android APK extension
  if (HIGH_RISK_EXTENSIONS.has(extension)) {
    riskPoints += 40;
    findings.push({
      id: 'high-risk-ext',
      severity: 'warning',
      titleEn: `Executable or installer extension (${extension})`,
      titleHi: `इंस्टॉलर या निष्पादन योग्य फ़ाइल (${extension})`,
      detailEn: 'Never install APKs, scripts, or executables received through SMS, WhatsApp, or unknown links.',
      detailHi: 'SMS, WhatsApp या अनजान लिंक से मिली APK या प्रोग्राम फ़ाइल कभी इंस्टॉल न करें।',
    });
  } else if (ARCHIVE_EXTENSIONS.has(extension)) {
    riskPoints += 15;
    findings.push({
      id: 'archive-file',
      severity: 'info',
      titleEn: `Compressed archive (${extension})`,
      titleHi: `संपीड़ित आर्काइव फ़ाइल (${extension})`,
      detailEn: 'Archives can hide risky files inside. Do not extract or open unexpected password-protected ZIPs.',
      detailHi: 'आर्काइव फ़ाइल के भीतर खतरनाक फ़ाइलें छिपी हो सकती हैं। अनजान ZIP फ़ाइल न खोलें।',
    });
  }

  // 4. Magic-byte mismatch detection (extension claims PDF/image, bytes show executable/script!)
  const claimsPdf = extension === '.pdf';
  const claimsImage = IMAGE_EXTENSIONS.has(extension);
  if ((claimsPdf || claimsImage) && (detectedType === 'windows-pe' || detectedType === 'linux-elf' || detectedType === 'shell-script' || detectedType === 'macho-or-java-class')) {
    riskPoints += 75;
    findings.push({
      id: 'magic-mismatch-exec',
      severity: 'danger',
      titleEn: `File header mismatch: disguised ${detectedType}`,
      titleHi: `फ़ाइल हेडर मेल नहीं खाता: छिपी हुई ${detectedType} फ़ाइल`,
      detailEn: `The name ends in ${extension}, but its raw opening bytes match an executable binary (${detectedType}). Do not open it.`,
      detailHi: `फ़ाइल का नाम ${extension} है, लेकिन इसकी आंतरिक संरचना एक प्रोग्राम (${detectedType}) से मेल खाती है। इसे न खोलें।`,
    });
  } else if (claimsPdf && detectedType !== 'pdf' && headerBytes.length >= 4) {
    riskPoints += 25;
    findings.push({
      id: 'magic-mismatch-pdf',
      severity: 'warning',
      titleEn: 'PDF signature not found in opening bytes',
      titleHi: 'शुरुआती बाइट्स में मान्य PDF पहचान नहीं मिली',
      detailEn: 'This file is named .pdf but does not begin with standard %PDF bytes.',
      detailHi: 'फ़ाइल का नाम .pdf है लेकिन यह मानक %PDF हेडर से शुरू नहीं होती।',
    });
  } else if (claimsImage && detectedType !== 'jpeg' && detectedType !== 'png' && detectedType !== 'gif' && detectedType !== 'unknown') {
    riskPoints += 30;
    findings.push({
      id: 'magic-mismatch-img',
      severity: 'warning',
      titleEn: `Image name does not match detected container (${detectedType})`,
      titleHi: `छवि का नाम वास्तविक फ़ाइल प्रकार (${detectedType}) से मेल नहीं खाता`,
      detailEn: 'Verify the sender through a trusted channel before opening this attachment.',
      detailHi: 'खोलने से पहले भेजने वाले की आधिकारिक पुष्टि करें।',
    });
  }

  if (fileSizeBytes === 0) {
    findings.push({
      id: 'empty-file',
      severity: 'info',
      titleEn: 'File is empty (0 bytes)',
      titleHi: 'फ़ाइल खाली है (0 बाइट)',
      detailEn: 'Zero-byte files cannot contain documents or media.',
      detailHi: '0 बाइट वाली फ़ाइल में कोई दस्तावेज़ या मीडिया नहीं होता।',
    });
  }

  if (findings.length === 0) {
    findings.push({
      id: 'no-structural-anomaly',
      severity: 'info',
      titleEn: 'No filename or header spoofing detected',
      titleHi: 'फ़ाइल नाम या हेडर में कोई धोखाधड़ी नहीं मिली',
      detailEn: `Detected header type: ${detectedType}. Still remain cautious with macros or unexpected attachments.`,
      detailHi: `पाया गया हेडर प्रकार: ${detectedType}। फिर भी अनजान अटैचमेंट खोलते समय सावधानी रखें।`,
    });
  }

  const riskLevel: FileInspectionResult['riskLevel'] =
    riskPoints >= 60 ? 'high' : riskPoints >= 25 ? 'caution' : 'low';

  return {
    fileName: safeName,
    extension: extension || '(none)',
    detectedType,
    fileSizeBytes,
    riskLevel,
    findings,
    honestNoteEn:
      'Local structural & magic-byte inspection only. This does NOT perform live antivirus signature scanning or malware sandboxing. Never execute suspicious files.',
    honestNoteHi:
      'यह केवल स्थानीय फ़ाइल संरचना और हेडर जाँच है। यह लाइव एंटीवायरस स्कैन या मैलवेयर सैंडबॉक्स का स्थान नहीं लेती।',
  };
}

export function bytesToHex(bytes: ArrayBuffer): string {
  return Array.from(new Uint8Array(bytes))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function computeHashes(buffer: ArrayBuffer): Promise<{ sha256: string; sha1: string }> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new Error('Web Crypto API is unavailable in this browser.');
  }
  const [sha256Buf, sha1Buf] = await Promise.all([
    subtle.digest('SHA-256', buffer),
    subtle.digest('SHA-1', buffer),
  ]);
  return {
    sha256: bytesToHex(sha256Buf),
    sha1: bytesToHex(sha1Buf),
  };
}

/* ---------- HTTP Security Header Auditor ---------- */
export interface HeaderAuditItem {
  header: string;
  present: boolean;
  value: string;
  status: 'good' | 'weak' | 'missing';
  recommendation: string;
  remediationLine: string;
}

export interface HeaderAuditResult {
  score: number;
  grade: 'A' | 'B' | 'C' | 'D';
  items: HeaderAuditItem[];
}

export function auditHttpHeaders(rawHeaders: string): HeaderAuditResult {
  const map = new Map<string, string>();
  for (const line of rawHeaders.split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx <= 0) continue;
    const key = line.slice(0, idx).trim().toLowerCase();
    const val = line.slice(idx + 1).trim();
    if (key) map.set(key, val);
  }

  const check = (
    header: string,
    evaluate: (val: string) => { status: 'good' | 'weak'; recommendation: string },
    missingRec: string,
    remediationLine: string
  ): HeaderAuditItem => {
    const val = map.get(header.toLowerCase()) ?? '';
    if (!val) {
      return { header, present: false, value: '', status: 'missing', recommendation: missingRec, remediationLine };
    }
    const res = evaluate(val);
    return { header, present: true, value: val, status: res.status, recommendation: res.recommendation, remediationLine };
  };

  const items: HeaderAuditItem[] = [
    check(
      'Content-Security-Policy',
      (v) => {
        if (/unsafe-inline|unsafe-eval|\*/i.test(v)) {
          return { status: 'weak', recommendation: 'Remove unsafe-inline/unsafe-eval or broad wildcards where possible.' };
        }
        if (!/\bdefault-src\b|\bscript-src\b/i.test(v)) {
          return { status: 'weak', recommendation: "Add explicit default-src 'self' (and object-src 'none'; frame-ancestors 'none') directives." };
        }
        return { status: 'good', recommendation: 'CSP defines source directives without unsafe-inline/eval or wildcards.' };
      },
      'Add a Content-Security-Policy header to limit XSS and unauthorized script origins.',
      "Content-Security-Policy: default-src 'self'; object-src 'none'; frame-ancestors 'none'"
    ),
    check(
      'Strict-Transport-Security',
      (v) => {
        const m = v.match(/max-age=(\d+)/i);
        const age = m ? Number(m[1]) : 0;
        return age >= 15552000
          ? { status: 'good', recommendation: 'HSTS enforces HTTPS for at least 6 months.' }
          : { status: 'weak', recommendation: 'Increase max-age to at least 31536000 (1 year).' };
      },
      'Enable HSTS so browsers automatically use HTTPS.',
      'Strict-Transport-Security: max-age=31536000; includeSubDomains'
    ),
    check(
      'X-Content-Type-Options',
      (v) =>
        v.trim().toLowerCase() === 'nosniff'
          ? { status: 'good', recommendation: 'Prevents MIME-type sniffing.' }
          : { status: 'weak', recommendation: 'Set value strictly to nosniff.' },
      'Add X-Content-Type-Options: nosniff to stop MIME confusion.',
      'X-Content-Type-Options: nosniff'
    ),
    check(
      'X-Frame-Options',
      (v) =>
        /^(deny|sameorigin)$/i.test(v.trim())
          ? { status: 'good', recommendation: 'Protects against clickjacking framing.' }
          : { status: 'weak', recommendation: 'Use DENY or SAMEORIGIN.' },
      'Add X-Frame-Options: DENY (or CSP frame-ancestors) against clickjacking.',
      'X-Frame-Options: DENY'
    ),
    check(
      'Referrer-Policy',
      (v) => {
        const tokens = v.toLowerCase().split(',').map((t) => t.trim()).filter(Boolean);
        const effective = tokens[tokens.length - 1] ?? '';
        const strongPolicies = new Set([
          'no-referrer',
          'same-origin',
          'strict-origin',
          'strict-origin-when-cross-origin',
        ]);
        return strongPolicies.has(effective)
          ? { status: 'good', recommendation: 'Limits sensitive URL leakage across sites.' }
          : { status: 'weak', recommendation: 'Prefer strict-origin-when-cross-origin or no-referrer (avoid no-referrer-when-downgrade or unsafe-url).' };
      },
      'Set Referrer-Policy to limit path/query leakage to third parties.',
      'Referrer-Policy: strict-origin-when-cross-origin'
    ),
    check(
      'Permissions-Policy',
      (v) =>
        /=\s*\*|\(\s*\*\s*\)/.test(v)
          ? { status: 'weak', recommendation: 'Avoid wildcard (*) feature allowances; restrict unused permissions to ().' }
          : { status: 'good', recommendation: 'Browser feature permissions are explicitly constrained.' },
      'Consider disabling unused features (camera, microphone, geolocation).',
      'Permissions-Policy: camera=(), microphone=(), geolocation=()'
    ),
  ];

  const rawPoints = items.reduce((acc, item) => acc + (item.status === 'good' ? 1 : item.status === 'weak' ? 0.5 : 0), 0);
  const score = Math.round((rawPoints / items.length) * 100);
  const grade: HeaderAuditResult['grade'] = score >= 90 ? 'A' : score >= 70 ? 'B' : score >= 45 ? 'C' : 'D';
  return { score, grade, items };
}

/* ---------- Email Authentication (SPF / DMARC) Auditor ---------- */
export interface DnsAuthResult {
  protocol: 'spf' | 'dmarc' | 'unknown';
  status: 'strong' | 'weak' | 'danger' | 'invalid';
  summary: string;
  details: string[];
}

export function auditDnsEmailAuth(rawRecord: string): DnsAuthResult {
  const rec = rawRecord.trim().replace(/^["']|["']$/g, '').trim();
  if (!rec) {
    return {
      protocol: 'unknown',
      status: 'invalid',
      summary: 'Paste an SPF (v=spf1...) or DMARC (v=DMARC1...) DNS TXT record to analyze.',
      details: [],
    };
  }

  if (/^v=spf1\b/i.test(rec)) {
    const details: string[] = [];
    const lookupTokens = rec.match(/\b(include:|a\b|mx\b|ptr\b|exists:|redirect=)/gi)?.length ?? 0;
    if (lookupTokens > 10) {
      details.push(`Warning: ${lookupTokens} potential DNS lookups detected — SPF permits a maximum of 10.`);
    }
    if (/\+all\b/i.test(rec)) {
      return {
        protocol: 'spf',
        status: 'danger',
        summary: 'Permissive "+all" allows ANY server on the internet to spoof emails for this domain.',
        details: ['Replace "+all" with "-all" (hard fail) or "~all" (soft fail) after listing legitimate senders.', ...details],
      };
    }
    if (/\?all\b/i.test(rec)) {
      return {
        protocol: 'spf',
        status: 'weak',
        summary: 'Neutral "?all" provides minimal anti-spoofing protection.',
        details: ['Consider tightening to "~all" while testing, then "-all".', ...details],
      };
    }
    if (/-all\b/i.test(rec)) {
      details.unshift('Uses strict "-all" (fail unauthorized senders).');
      return {
        protocol: 'spf',
        status: lookupTokens > 10 ? 'weak' : 'strong',
        summary: lookupTokens > 10 ? 'SPF uses -all but exceeds the 10-lookup limit.' : 'Strong SPF hard-fail policy detected.',
        details,
      };
    }
    if (/~all\b/i.test(rec)) {
      details.unshift('Uses soft-fail "~all" (suspicious mail marked rather than strictly rejected).');
      return { protocol: 'spf', status: 'weak', summary: 'Moderate SPF policy (~all). Pair with DMARC enforcement.', details };
    }
    return {
      protocol: 'spf',
      status: 'weak',
      summary: 'SPF record lacks an explicit all mechanism (-all / ~all).',
      details: ['Explicitly define how unlisted servers should be handled.', ...details],
    };
  }

  if (/^v=dmarc1\b/i.test(rec)) {
    const pMatch = rec.match(/\bp\s*=\s*(reject|quarantine|none)\b/i);
    const policy = pMatch ? pMatch[1].toLowerCase() : 'missing';
    const hasRua = /\brua\s*=/i.test(rec);
    const details: string[] = [];
    if (hasRua) details.push('Aggregate reporting address (rua=) is configured.');
    else details.push('No rua= reporting address set; add one to monitor spoofing attempts.');

    if (policy === 'missing') {
      details.unshift('Required p= tag (reject, quarantine, or none) is missing or invalid.');
      return { protocol: 'dmarc', status: 'invalid', summary: 'Invalid DMARC record: missing p= policy tag.', details };
    }
    if (policy === 'reject') {
      details.push('Unauthorized spoofed mail is instructed to be rejected.');
      return { protocol: 'dmarc', status: 'strong', summary: 'Strong DMARC enforcement (p=reject).', details };
    }
    if (policy === 'quarantine') {
      details.push('Unauthorized mail is sent to spam/quarantine.');
      return { protocol: 'dmarc', status: 'weak', summary: 'Moderate DMARC enforcement (p=quarantine).', details };
    }
    details.push('p=none monitors only — it does NOT block spoofed messages.');
    return { protocol: 'dmarc', status: 'danger', summary: 'Monitor-only DMARC (p=none) allows spoofed emails through.', details };
  }

  return {
    protocol: 'unknown',
    status: 'invalid',
    summary: 'Record does not start with v=spf1 or v=DMARC1.',
    details: ['Example SPF: v=spf1 include:_spf.example.com -all', 'Example DMARC: v=DMARC1; p=reject; rua=mailto:dmarc@example.com'],
  };
}

/* ---------- QR / UPI Payload Safety Inspector ---------- */
export interface QrPayloadResult {
  kind: 'upi-payment' | 'url' | 'dangerous-scheme' | 'phone-sms' | 'wifi' | 'plain-text' | 'empty';
  riskLevel: 'low' | 'caution' | 'high';
  title: string;
  findings: string[];
  extractedAddress?: string;
}

export function analyzeQrPayload(rawPayload: string): QrPayloadResult {
  const payload = rawPayload.trim();
  if (!payload) {
    return { kind: 'empty', riskLevel: 'low', title: 'Enter decoded QR text or payment link', findings: [] };
  }

  if (/^(javascript|data|vbscript|file):/i.test(payload)) {
    return {
      kind: 'dangerous-scheme',
      riskLevel: 'high',
      title: 'Dangerous executable QR scheme detected',
      findings: ['Never open QR payloads beginning with javascript:, data:, vbscript:, or file:.'],
    };
  }

  if (/^upi:\/\/(pay|collect|mandate)/i.test(payload)) {
    const isMandate = /^upi:\/\/mandate/i.test(payload);
    const findings = [
      isMandate
        ? 'UPI Mandate request: approving this can authorize recurring auto-debits from your account.'
        : 'Golden rule: Scanning this QR code SENDS money from your account—it NEVER receives money.',
    ];
    let payee = '';
    try {
      const u = new URL(payload);
      payee = u.searchParams.get('pa') ?? '';
      const pn = u.searchParams.get('pn') ?? '';
      const am = u.searchParams.get('am') ?? '';
      if (payee) findings.push(`Payee UPI ID: ${payee}`);
      if (pn) findings.push(`Display Name: ${pn} (verify carefully — scammers use misleading names)`);
      if (am) findings.push(`Pre-filled Amount: ${am} (money will be debited if you enter your UPI PIN!)`);
    } catch {
      findings.push('Malformed UPI link parameters — do not approve in any payment app.');
    }
    return {
      kind: 'upi-payment',
      riskLevel: 'caution',
      title: 'UPI Payment Deduction Request',
      findings,
      extractedAddress: payee || undefined,
    };
  }

  if (/^(tel|smsto|sms):/i.test(payload)) {
    return {
      kind: 'phone-sms',
      riskLevel: 'caution',
      title: 'QR triggers a phone call or pre-written SMS',
      findings: ['Verify the destination number before calling or sending any SMS, especially if claiming KYC or banking support.'],
    };
  }

  if (/^wifi:/i.test(payload)) {
    return {
      kind: 'wifi',
      riskLevel: 'caution',
      title: 'QR joins a Wi-Fi network',
      findings: ['Avoid joining unknown public Wi-Fi networks for banking, shopping, or entering passwords.'],
    };
  }

  if (/^https?:\/\//i.test(payload)) {
    return {
      kind: 'url',
      riskLevel: payload.startsWith('http://') ? 'caution' : 'low',
      title: payload.startsWith('http://') ? 'Unencrypted HTTP Website Link' : 'Website Link (Inspect domain carefully)',
      findings: [
        'Copy this URL into the URL Safety Checker to inspect lookalikes, shorteners, or Punycode tricks.',
      ],
      extractedAddress: payload,
    };
  }

  return {
    kind: 'plain-text',
    riskLevel: 'low',
    title: 'Plain text QR content',
    findings: ['This payload contains plain text rather than an active payment or web redirect.'],
  };
}
