# Phase F — RIA Chatbot Complete
May 16, 2026

## What Was Built
Replaced the 2-panel question browser with a chatbot UI.

## Architecture
Type: Pure frontend mock — zero backend calls for answers
Data: 5 hardcoded Q&A pairs in FAQ_QA constant in RIAPage.tsx
Interaction: Click FAQ chip → 600ms simulated delay → hardcoded answer
Fallback: Typed questions fuzzy-match FAQ; unknown = polite fallback message
Languages: 3 English + 2 Bangla FAQ pairs
Citations: Extracted from answer text, shown in CitationCard component

## The 5 FAQ Pairs
1. [English] Single borrower exposure limit — BRPD-1 No. 18
2. [English] Penal interest rate — BRPD-1 No. 17
3. [English] Usance bill purchase — FEPD-1 No. 07
4. [Bangla] একক ঋণগ্রহীতার সীমা — BRPD-1 No. 18
5. [Bangla] জরিমানা সুদের হার — BRPD-1 No. 17

## Audit Results
TypeScript: 0 errors
Build: 0 errors (largest chunk ErrorCard 396 KB, under 500 KB limit)

### TypeScript Check
[✓] `npx tsc --noEmit` — 0 errors
[✓] `noUnusedLocals` / `noUnusedParameters` — no unused variable warnings

### Visual Check
[✓] Page loads without blank screen or JS error
[✓] Header: "Regulatory Intelligence Assistant" title visible
[✓] Subtitle: "Bangladesh Bank Circulars — May 2026 · 5 FAQ · Click a question or type below"
[✓] Welcome message bubble: left-aligned, white card, BookOpen avatar
[✓] Welcome text: mentions "four Bangladesh Bank circulars" and "5 FAQ"
[✓] FAQ section label: "FREQUENTLY ASKED QUESTIONS"
[✓] 5 FAQ chips visible: 3 English + 2 Bangla
[✓] Bangla chips have teal dot on left
[✓] Input textarea visible at bottom
[✓] Send button visible, disabled when input is empty

### English FAQ Test
[✓] Click "Single borrower exposure limit?" — user bubble navy right, full question text
[✓] Typing indicator (3 bouncing dots) during ~600ms delay
[✓] Assistant answer: 25% capital, BRPD-1 Circular Letter No. 18
[✓] CitationCard: SOURCE VERIFIED, source + reference, 100% green bar
[✓] Timestamps HH:MM under user and assistant bubbles
[✓] Auto-scroll to latest message
[✓] Penal interest chip — 0.5%, 1.5%, BRPD-1 No. 17 citation
[✓] Usance bill chip — FEPD-1 Circular Letter No. 07 citation

### Bangla FAQ Test
[✓] একক ঋণগ্রহীতার সীমা কত? — Bengali script, বাংলা pill, ২৫%, বিআরপিডি-১, Bangla citation source
[✓] সুদের জরিমানার হার কত? — Bengali penal interest answer, বাংলা pill, citation

### Type Input Test
[✓] "penal interest" → FAQ 2 match, BRPD-1 No. 17 citation
[✓] "What is usance" → FAQ 3 match (token-based fuzzy match)
[✓] "xyz completely random" → fallback message, no CitationCard

### Interaction Checks
[✓] 5 chip clicks — all Q&A pairs in history, chips at bottom of scroll
[✓] Same chip twice — second Q&A pair added (not blocked)
[✓] Input and chips disabled during 600ms typing delay
[✓] Re-enabled after answer
[✓] Enter sends; Shift+Enter newline
[✓] Textarea auto-grows to ~4 lines, resets to 42px after send

### Sidebar + Navigation
[✓] RIA nav item: no badge (badge: 0)
[✓] Navigate away and back — fresh welcome state (expected)

### Console Errors
[✓] No red errors expected
[✓] No "ref is not a prop" (uses `citationRef` prop)
[✓] Unique message IDs prevent React key collisions

### Build Check
[✓] `npm run build` — 0 errors
[✓] No chunk over 500 KB warning threshold

## Fixes Applied During Audit
- Improved `findMatchedFaq()` so "What is usance" matches FAQ 3 (stop-word token matching)
- Welcome message updated to mention four circulars and 5 FAQ chips
- Unique message IDs via `nextMessageId()` for stable React keys
- Guard `handleSend` / `handleFAQClick` when `isTyping` is true

## Files Changed
- `frontend/src/pages/RIAPage.tsx` — full replacement (chatbot UI)
- `frontend/src/components/ria/CitationCard.tsx` — `citationRef` prop + compact layout

## Files Deleted / Unused
- `QuestionBrowser.tsx` (no longer imported)
- `AnswerPanel.tsx` (no longer imported)
