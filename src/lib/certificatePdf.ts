import type { IssuedCertificate, Language } from '../types';

/**
 * Generates a minimal spec-compliant PDF 1.4 wrapping a JPEG byte array
 * (zero third-party dependencies; supports both English & Hindi when rendered from Canvas).
 */
export function buildPdfFromJpegBytes(jpegBytes: Uint8Array, pageWidth = 842, pageHeight = 595): Uint8Array {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let byteOffset = 0;

  const pushStr = (s: string) => {
    const b = encoder.encode(s);
    chunks.push(b);
    byteOffset += b.length;
  };
  const pushBytes = (b: Uint8Array) => {
    chunks.push(b);
    byteOffset += b.length;
  };

  pushStr('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

  // 1: Catalog
  offsets.push(byteOffset);
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  // 2: Pages
  offsets.push(byteOffset);
  pushStr('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  // 3: Page (A4 Landscape: 842 x 595 pt)
  offsets.push(byteOffset);
  pushStr(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /Resources << /XObject << /Im0 4 0 R >> >> /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Contents 5 0 R >>\nendobj\n`
  );

  // 4: Image XObject (DCTDecode JPEG)
  offsets.push(byteOffset);
  pushStr(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width 1684 /Height 1190 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  pushBytes(jpegBytes);
  pushStr('\nendstream\nendobj\n');

  // 5: Content stream
  const content = `q\n${pageWidth} 0 0 ${pageHeight} 0 0 cm\n/Im0 Do\nQ\n`;
  offsets.push(byteOffset);
  pushStr(`5 0 obj\n<< /Length ${content.length} >>\nstream\n${content}endstream\nendobj\n`);

  const xrefOffset = byteOffset;
  pushStr(`xref\n0 ${offsets.length}\n`);
  pushStr('0000000000 65535 f \n');
  for (let i = 1; i < offsets.length; i += 1) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  pushStr(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`);

  const total = new Uint8Array(byteOffset);
  let pos = 0;
  for (const c of chunks) {
    total.set(c, pos);
    pos += c.length;
  }
  return total;
}

export function renderCertificateCanvas(cert: IssuedCertificate, lang: Language): HTMLCanvasElement {
  const width = 1684;
  const height = 1190;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // Clean crisp light background for printing and PDF readability
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, width, height);

  // Outer architectural border
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 10;
  ctx.strokeRect(48, 48, width - 96, height - 96);

  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 3;
  ctx.strokeRect(68, 68, width - 136, height - 136);

  // Header brand line
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(140, 140, 96, 6);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#0284c7';
  ctx.font = '700 28px "Plus Jakarta Sans", "Noto Sans Devanagari", sans-serif';
  ctx.fillText('CYBERSHIELD AI  ·  LEARN. PRACTICE. PROTECT.', width / 2, 220);

  ctx.fillStyle = '#0f172a';
  ctx.font = '700 58px "Plus Jakarta Sans", "Noto Sans Devanagari", sans-serif';
  ctx.fillText(
    lang === 'hi' ? 'पूर्णता प्रमाण पत्र' : 'Certificate of Completion',
    width / 2,
    330
  );

  ctx.fillStyle = '#475569';
  ctx.font = '400 26px "Plus Jakarta Sans", "Noto Sans Devanagari", sans-serif';
  ctx.fillText(
    lang === 'hi' ? 'यह प्रमाणित किया जाता है कि' : 'This independently recognizes that',
    width / 2,
    430
  );

  ctx.fillStyle = '#0f172a';
  ctx.font = '700 54px "Plus Jakarta Sans", "Noto Sans Devanagari", sans-serif';
  ctx.fillText(cert.learnerName, width / 2, 520);

  // Underline
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(420, 550);
  ctx.lineTo(width - 420, 550);
  ctx.stroke();

  ctx.fillStyle = '#475569';
  ctx.font = '400 26px "Plus Jakarta Sans", "Noto Sans Devanagari", sans-serif';
  ctx.fillText(
    lang === 'hi' ? 'ने सफलतापूर्वक पाठ्यक्रम और अंतिम मूल्यांकन पूरा किया:' : 'successfully completed the course and final assessment:',
    width / 2,
    635
  );

  ctx.fillStyle = '#0369a1';
  ctx.font = '700 38px "Plus Jakarta Sans", "Noto Sans Devanagari", sans-serif';
  ctx.fillText(lang === 'hi' ? cert.courseTitleHi : cert.courseTitleEn, width / 2, 710);

  // Metadata row
  ctx.fillStyle = '#334155';
  ctx.font = '600 24px "IBM Plex Mono", "Plus Jakarta Sans", monospace';
  ctx.fillText(
    `Score: ${cert.scorePercent}%   ·   Date: ${cert.issuedAt}   ·   ID: ${cert.id}`,
    width / 2,
    815
  );

  // Bottom hairline & honest independence notice
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(180, 930);
  ctx.lineTo(width - 180, 930);
  ctx.stroke();

  ctx.fillStyle = '#475569';
  ctx.font = '600 22px "Plus Jakarta Sans", "Noto Sans Devanagari", sans-serif';
  ctx.fillText(
    lang === 'hi'
      ? 'स्वतंत्र CyberShield AI पूर्णता प्रमाण पत्र'
      : 'Independent CyberShield AI Certificate of Completion',
    width / 2,
    995
  );

  ctx.fillStyle = '#64748b';
  ctx.font = '400 18px "Plus Jakarta Sans", "Noto Sans Devanagari", sans-serif';
  ctx.fillText(
    lang === 'hi'
      ? 'यह सरकारी अनुमोदित, विश्वविद्यालय मान्यता प्राप्त या पेशेवर लाइसेंस नहीं है। सत्यापन केवल स्थानीय ब्राउज़र में उपलब्ध है।'
      : 'Not government-approved, university-accredited, or a professional license. Stored locally; cross-device verification requires a backend server.',
    width / 2,
    1042
  );

  return canvas;
}

export async function downloadCertificatePdf(cert: IssuedCertificate, lang: Language): Promise<void> {
  const canvas = renderCertificateCanvas(cert, lang);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
  const base64 = dataUrl.split(',')[1] ?? '';
  const binary = atob(base64);
  const jpegBytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    jpegBytes[i] = binary.charCodeAt(i);
  }
  const pdfBytes = buildPdfFromJpegBytes(jpegBytes);
  const blob = new Blob([pdfBytes.slice()], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `CyberShield-AI-${cert.id}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
