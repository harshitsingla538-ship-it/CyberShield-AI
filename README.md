# CyberShield AI

**Learn. Practice. Protect.**

CyberShield AI is a free, bilingual (English & natural Hindi), privacy-first cybersecurity education platform designed for students, families, parents, and beginners. It runs completely in the browser with zero mandatory paid APIs, backends, or user accounts.

## Features

- **8 Interactive Educational Tools** (local-only, heuristic):
  - URL Safety Checker (structure, lookalikes, IP hosts, `@` authority confusion, HTTP/dangerous schemes)
  - Phishing Message Detector (English & Hindi urgency, OTP/KYC, digital arrest, QR scam indicators)
  - Password Strength Checker (strictly in-memory; never stored, logged, or transmitted)
  - Website Safety Guide & Checklist
  - Privacy Checkup Checklist
  - Browser Safety Checker
  - Deepfake Awareness Tool (educational guidance — never claims perfect detection)
  - Scam Risk Explainer
- **Academy (16 Bilingual Courses)** spanning Beginner, Intermediate, and Advanced levels with structured lessons, mini knowledge checks, final assessments (80% pass threshold), and local progress saving.
- **Interactive Practice Labs** covering safe defensive scenarios.
- **10 Indian Cyber Scam Guides** including official reporting guidance (`https://cybercrime.gov.in/` and helpline `1930`).
- **7+ Cybersecurity Career Roadmaps** (SOC Analyst, Cybersecurity Analyst, Security Engineer, Cloud Security, AI Security, Digital Forensics, Defensive Web App Basics, and more) with beginner project ideas and interview preparation Q&A.
- **Personal Learning Dashboard**: XP, levels, daily streak tracker, transparent awareness index (derived strictly from completed items), unlockable badges, daily/weekly/monthly challenges, and downloadable `.txt` progress report.
- **Resources & Learning Hub**: searchable bilingual Glossary, interactive Flashcards with mastery tracking, Cyber Myth Buster, Daily Safety Fact, Family Digital Safety Guide, and School Awareness Kit.
- **Global Search (`Ctrl/Cmd + K`)**: instant search across tools, courses, scam guides, and glossary terms.
- **Offline Cyber Tutor**: deterministic curated knowledge base with honest fallback when a topic is outside its offline scope.
- **Independent Local Certificates**: Canvas-to-JPEG-PDF-1.4 downloads with `CSAI-YYYY-XXXXXX` IDs.
- **Accessibility & UX**: English / हिन्दी switch, Light / Dark theme, Easy Reading mode, skip-to-content link, reduced-motion support, custom 404 view, Back-to-top control, and site info pages (About, Privacy, Terms, Disclaimer, Accessibility, Security Disclosure, Sources, Changelog, FAQ, Feedback).

## Folder Structure

```text
src/
  assets/images/         # Generated visual assets
  components/            # Modular UI views, Navbar, Footer, GlobalSearchModal
  data/                  # Courses (16), scams (10), labs, careers, glossary, flashcards
  lib/                   # Pure logic modules (analyzers, academy, gamification, PDF, storage, tests)
  App.tsx                # State, routing (?view= / ?tool=), shortcuts, layout
  index.css              # Tailwind CSS v4, dark variant, Easy Reading & print styles
  types.ts               # Shared TypeScript interfaces
public/
  robots.txt
  sitemap.xml
vercel.json              # Static SPA rewrite & safe security headers
```

## Privacy & Honest Limitations

- **Zero server uploads by default**: passwords are evaluated strictly in memory and never saved; pasted phishing messages are analyzed locally in the browser and discarded unless you keep them on screen.
- **Local-only progress & certificates**: learning progress, streaks, and certificates are stored in your browser's `localStorage`. Clearing browser data resets them. Certificates are independent educational completion certificates (not government-approved or university-accredited).
- **Heuristic tools & offline tutor**: the URL/phishing checkers use transparent local pattern checks rather than live threat-intelligence feeds or malware sandboxing. The Cyber Tutor uses a curated offline knowledge base, not a live generative AI API.
- **No complaint submission**: CyberShield AI never submits cybercrime complaints on your behalf. In India, always report cybercrime directly via `https://cybercrime.gov.in/` or call **1930**.
- **No public profiles or leaderboards**: disabled by default to protect students and children.
- **Backend-dependent features**: cloud cross-device sync, real email contact delivery, server-verified certificate lookup, and live threat-intelligence lookups require a backend service and are intentionally omitted to keep the platform free and static-hosting compatible.

## Local Development, Testing & Build

```bash
# Install dependencies
npm install

# Run unit tests for core logic
npx tsx --test src/lib/cybershield.test.ts

# Type check and lint
npm run lint

# Build for production
npm run build
```

## Deployment

- **Vercel**: import the repository; `vercel.json` handles SPA routing and security headers (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`). Build command: `npm run build`, output directory: `dist`.
- **GitHub / Other Static Hosts**: deploy the generated `dist/` folder to any static host with SPA fallback to `index.html`.
- **Google AI Studio**: ready to publish directly with zero paid API configuration required.
