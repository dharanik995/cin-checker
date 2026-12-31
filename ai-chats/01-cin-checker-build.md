# CIN \& LLPIN Checker - AI ChaCIN LLPIN App Architecture

# https://gemini.google.com/app/19ac6e7822d9e3c5

# User prompt: I am building a "CIN \& LLPIN Checker" web application using Vite, React, and

# Tailwind CSS v4 for CAs and lawyers to validate and parse Indian CINs (21-character codes)

# and LLPINs (7-character codes). Before writing code, outline a clean, modular folder structure

# separating MCA reference data, parsing/validation logic, and responsive UI components.

# Response: A clean \*\*CIN \& LLPIN Checker\*\* architecture should isolate \*\*MCA reference

# datasets\*\* (ownership codes, state/RoC mappings, industry/NIC codes, incorporation year

# bounds), \*\*pure parsing/validation logic\*\* (zero React or DOM imports), and \*\*presentation/UI

# layers\*\* so your rules are easy to audit for Chartered Accountants and corporate lawyers—and

# easy to unit-test. ### Recommended Folder Structure ```text cin-llpin-checker/ ├── index.html

# ├── package.json ├── vite.config.ts ├── tsconfig.json └── src/ ├── main.tsx ├── App.tsx

# ├── styles/ │ └── app.css # @import "tailwindcss"; + @theme tokens ├── types/ │ └──

# mca.ts # CIN/LLPIN segment types, error codes, audit records ├── data/ │ ├──

# ownershipCodes.ts # Listed/Unlisted/Govt/Section 8/OPC/etc. mappings │ ├── stateCodes.ts #

# 2-letter MCA state codes + RoC jurisdiction notes │ ├── nicSections.ts # NIC / industrial

# activity code dictionaries │ └── index.ts # Barrel exports + lookup helpers ├── lib/ │ ├──

# normalize.ts # Trim, uppercase, whitespace/hyphen stripping │ ├── validateCin.ts # 21-char

# regex, year bounds, segment checks │ ├── validateLlpin.ts # 7-char LLPIN format \& year

# validation │ ├── parseEntityId.ts # Auto-detect CIN vs LLPIN + unified result builder │ ├──

# batchParser.ts # CSV/paste multi-ID parsing \& summary counts │ └── exportReport.ts # JSON

# / CSV audit export helpers ├── hooks/ │ ├── useCheckerHistory.ts # Session/localStorage

# recent checks (opt-in) │ └── useBatchVerification.ts # Bulk paste/CSV state \& filter controls

# └── components/ ├── layout/ │ ├── AppShell.tsx # Light enterprise header, disclaimer

# banner, footer │ └── SectionCard.tsx # Reusable surface container ├── checker/ │ ├──

# IdentifierInput.tsx # Single-ID input, format hints, copy/clear │ ├── EntityBreakdown.tsx #

# Segmented visual decoding (Ownership/NIC/State/Year/RoC) │ ├── ValidationStatus.tsx #

# Valid/Warning/Invalid badges + rule-level reasons │ └── SampleChips.tsx # Quick CIN \&

# LLPIN test fixtures ├── batch/ │ ├── BatchPasteModal.tsx # Multi-line / CSV paste intake │

# └── ResultsTable.tsx # Filterable, sortable compliance verification table └── reference/ └──

# McaLegendDrawer.tsx # Collapsible reference guide for CAs/lawyers ``` ### Module

# Boundaries \& Key Responsibilities \* \*\*`src/data/` (MCA Reference Data):\*\* Keep all static

# lookup tables here as typed `Record` maps or `Map`s. Include an explicit `dataVersion` /

# `lastReviewed` constant so practitioners can verify which MCA reference revision the app is

# using. \* \*\*`src/lib/` (Pure Validation \& Parsing):\*\* Every function should be deterministic and

# side-effect free. \* Separate \*\*syntax validity\*\* (regex \& length) from \*\*semantic plausibility\*\*

# (e.g., incorporation year against current year, known state code, recognized ownership token)

# so borderline or newly updated MCA codes surface as \*warnings\* rather than silent false

# rejections. \* Keep a clear compliance disclaimer in the UI: structural/format verification does

# \*\*not\*\* prove active MCA registry status, name availability, or strike-off/defunct standing. \*

# \*\*`src/components/` (Responsive UI with Tailwind CSS v4):\*\* \* Configure `@theme` tokens in

# `src/styles/app.css` for calm, high-contrast light surfaces, tabular monospace alignment (`font-

# variant-numeric: tabular-nums`) for 21-char/7-char codes, and crisp status states. \* Render

# `EntityBreakdown` as a horizontal segmented bar on desktop that stacks cleanly on mobile,

# paired with one-click copy per decoded segment. ### Practical Edge Cases to Bake Into Your

# Specs 1. \*\*Input normalization:\*\* Users pasting from MCA filings, PDFs, or Excel often include

# non-breaking spaces, trailing newlines, or lowercase letters. 2. \*\*Partial typing feedback:\*\*

# Debounce or gate "Invalid" error banners until the user pauses or blurs, while showing live

# character-count progress (`X / 21` or `X / 7`). 3. \*\*Auditability for legal/CA workflows:\*\* Include a

# UTC/IST timestamp, normalized input, rule-level pass/fail codes, and CSV export in

# `BatchPasteModal` / `ResultsTable`.

# 12/31/26, 8:36 AM CIN LLPIN App Architecture

# https://gemini.google.com/app/19ac6e7822d9e3c5?hl=en-IN 1/10

# User prompt: This structure is a bit over-engineered for a focused, fast take-home MVP. Let's

# simplify it to plain JavaScript (.js / .jsx) instead of TypeScript, and consolidate the files into:

# src/data/mcaCodes.js — All Indian MCA state/ROC codes (make sure both TG/TS for

# Telangana and OR/OD for Odisha are included) and common company ownership codes (PTC,

# PLC, OPC, GOI, SGC, FTC, NPL, ULT, GAP, FLC). src/utils/cinParser.js — Core CIN and LLPIN

# validation with exact segment-by-segment error reporting, LLPIN hyphen normalization

# (AAB9876 → AAB-9876 with a warning note), future year guard (max 2026), and batch

# duplicate detection based on the normalized value. src/components/ — SummaryCards.jsx,

# SegmentBreakdown.jsx, and ResultsTable.jsx. Please implement src/data/mcaCodes.js and

# src/utils/cinParser.js first.

# Response: Makes sense for a focused take-home MVP—keeping it to plain `.js` and

# consolidating the reference tables keeps audits and unit tests straightforward. Below are

# `src/data/mcaCodes.js` and `src/utils/cinParser.js`, including the legacy/current state aliases

# (`TG`/`TS`, `OR`/`OD`, `UR`/`UT`, plus the 2026 ROC split codes) and all ten requested

# ownership codes. ### `src/data/mcaCodes.js` ```javascript export const MCA\_META = { version:

# '2026-mca-mvp', maxIncorporationYear: 2026, minIncorporationYear: 1850, }; export const

# LISTING\_CODES = { L: 'Listed on a recognised stock exchange', U: 'Unlisted company', };

# export const STATE\_ROC\_CODES = { AN: { state: 'Andaman and Nicobar Islands', roc: 'ROC

# Kolkata' }, AP: { state: 'Andhra Pradesh', roc: 'ROC Vijayawada / Visakhapatnam' }, AR: { state:

# 'Arunachal Pradesh', roc: 'ROC Shillong' }, AS: { state: 'Assam', roc: 'ROC Guwahati' }, BR: {

# state: 'Bihar', roc: 'ROC Patna' }, CH: { state: 'Chandigarh', roc: 'ROC Chandigarh' }, CT: { state:

# 'Chhattisgarh', roc: 'ROC Bilaspur' }, DC: { state: 'Delhi', roc: 'ROC Delhi-II (2026 split)', status:

# 'current' }, DD: { state: 'Dadra and Nagar Haveli and Daman and Diu', roc: 'ROC Ahmedabad' },

# DL: { state: 'Delhi', roc: 'ROC Delhi' }, DN: { state: 'Dadra and Nagar Haveli', roc: 'ROC

# Ahmedabad' }, GA: { state: 'Goa', roc: 'ROC Goa, Daman \& Diu' }, GJ: { state: 'Gujarat', roc:

# 'ROC Ahmedabad' }, HP: { state: 'Himachal Pradesh', roc: 'ROC Shimla' }, HR: { state:

# 'Haryana', roc: 'ROC Delhi / Chandigarh' }, JH: { state: 'Jharkhand', roc: 'ROC Ranchi' }, JK: {

# state: 'Jammu and Kashmir', roc: 'ROC Jammu' }, KA: { state: 'Karnataka', roc: 'ROC Bengaluru'

# }, KL: { state: 'Kerala', roc: 'ROC Ernakulam' }, LD: { state: 'Lakshadweep', roc: 'ROC Ernakulam'

# }, LH: { state: 'Ladakh', roc: 'ROC Jammu' }, ME: { state: 'Maharashtra', roc: 'ROC Nagpur (2026

# split)', status: 'current' }, MH: { state: 'Maharashtra', roc: 'ROC Mumbai' }, ML: { state:

# 'Meghalaya', roc: 'ROC Shillong' }, MN: { state: 'Manipur', roc: 'ROC Shillong' }, MP: { state:

# 'Madhya Pradesh', roc: 'ROC Gwalior' }, MR: { state: 'Maharashtra', roc: 'ROC Mumbai-II (2026

# split)', status: 'current' }, MZ: { state: 'Mizoram', roc: 'ROC Shillong' }, NL: { state: 'Nagaland', roc:

# 'ROC Kohima' }, OD: { state: 'Odisha', roc: 'ROC Cuttack', status: 'current', aliasFor: 'OR' }, OR: {

# state: 'Odisha', roc: 'ROC Cuttack (legacy)', status: 'legacy', replacedBy: 'OD' }, PB: { state:

# 'Punjab', roc: 'ROC Chandigarh' }, PN: { state: 'Maharashtra', roc: 'ROC Pune' }, PY: { state:

# 'Puducherry', roc: 'ROC Puducherry' }, RJ: { state: 'Rajasthan', roc: 'ROC Jaipur' }, SK: { state:

# 'Sikkim', roc: 'ROC Gangtok' }, TG: { state: 'Telangana', roc: 'ROC Hyderabad (legacy)', status:

# 'legacy', replacedBy: 'TS' }, TN: { state: 'Tamil Nadu', roc: 'ROC Chennai' }, TR: { state: 'Tripura',

# roc: 'ROC Shillong' }, TS: { state: 'Telangana', roc: 'ROC Hyderabad', status: 'current', aliasFor:

# 'TG' }, TZ: { state: 'Tamil Nadu', roc: 'ROC Coimbatore' }, UP: { state: 'Uttar Pradesh', roc: 'ROC

# Kanpur' }, UR: { state: 'Uttarakhand', roc: 'ROC Uttarakhand (legacy)', status: 'legacy',

# replacedBy: 'UT' }, UT: { state: 'Uttarakhand', roc: 'ROC Uttarakhand', status: 'current', aliasFor:

# 'UR' }, UW: { state: 'Uttar Pradesh', roc: 'ROC Uttar Pradesh-II (2026 split)', status: 'current' },

# WB: { state: 'West Bengal', roc: 'ROC Kolkata' }, WR: { state: 'West Bengal', roc: 'ROC Kolkata-II

# (2026 split)', status: 'current' }, }; export const OWNERSHIP\_CODES = { PTC: 'Private Limited

# Company', PLC: 'Public Limited Company', OPC: 'One Person Company', GOI: 'Government of

# India Company', SGC: 'State Government Company', FTC: 'Foreign Subsidiary (Private)', NPL:

# 'Section 8 / Not-for-Profit Company', ULT: 'Unlimited Liability Company (Private)', GAP:

# 'Guarantee Association Company (Public)', FLC: 'Financial Lease Company (Public)', }; ``` ###

# `src/utils/cinParser.js` ```javascript import { LISTING\_CODES, MCA\_META,

# OWNERSHIP\_CODES, STATE\_ROC\_CODES, } from '../data/mcaCodes.js'; const CIN\_REGEX

# = /^(\[LU])(\\d{5})(\[A-Z]{2})(\\d{4})(\[A-Z]{3})(\\d{6})$/; const LLPIN\_COMPACT\_REGEX = /^(\[A-Z]

# 12/31/26, 8:36 AM CIN LLPIN App Architecture

# https://gemini.google.com/app/19ac6e7822d9e3c5?hl=en-IN 2/10

# {3})-?(\\d{4})$/; /\*\* \* Strips whitespace, non-breaking spaces, and converts to uppercase. \*/

# export function normalizeIdentifier(raw = '') { return String(raw) .replace(/\\u00A0/g, ' ') .trim()

# .toUpperCase() .replace(/\\s+/g, ''); } /\*\* \* Detects whether an input should be evaluated as

# LLPIN or CIN. \*/ export function detectIdentifierType(normalized) { const compact =

# normalized.replace(/-/g, ''); if (/^\[A-Z]{3}\\d{4}$/.test(compact) || normalized.includes('-')) { return

# 'LLPIN'; } return 'CIN'; } function makeSegment(name, positions, rawValue, status, message,

# extra = {}) { return { name, positions, rawValue, status, message, ...extra }; } /\*\* \* Validates and

# parses a 21-character Indian CIN with segment-level errors/warnings. \*/ export function

# parseCin(rawInput) { const raw = String(rawInput ?? ''); const normalized =

# normalizeIdentifier(raw); const errors = \[]; const warnings = \[]; if (!normalized) { return { type:

# 'CIN', raw, normalized: '', isValid: false, errors: \['Identifier is empty.'], warnings: \[], segments: \[], };

# } const match = normalized.match(CIN\_REGEX); const listingRaw = normalized.slice(0, 1);

# const nicRaw = normalized.slice(1, 6); const stateRaw = normalized.slice(6, 8); const yearRaw

# = normalized.slice(8, 12); const ownershipRaw = normalized.slice(12, 15); const regNoRaw =

# normalized.slice(15, 21); if (normalized.length !== 21) { errors.push(`CIN must be 21 characters

# (got ${normalized.length}).`); } const segments = \[ makeSegment('Listing Status', '1', listingRaw,

# 'valid', ''), makeSegment('NIC / Activity Code', '2–6', nicRaw, 'valid', ''), makeSegment('State /

# ROC', '7–8', stateRaw, 'valid', ''), makeSegment('Incorporation Year', '9–12', yearRaw, 'valid', ''),

# makeSegment('Ownership / Class', '13–15', ownershipRaw, 'valid', ''),

# makeSegment('Registration No.', '16–21', regNoRaw, 'valid', ''), ]; // Segment 1: Listing status if

# (!LISTING\_CODES\[listingRaw]) { segments\[0].status = 'error'; segments\[0].message = 'Must be

# L (Listed) or U (Unlisted).'; errors.push(`Invalid listing code "${listingRaw || '∅'}" at position 1.`); }

# else { segments\[0].message = LISTING\_CODES\[listingRaw]; } // Segment 2: NIC code (5 digits)

# if (!/^\\d{5}$/.test(nicRaw)) { segments\[1].status = 'error'; segments\[1].message = 'Expected 5

# numeric digits.'; errors.push(`Invalid NIC code "${nicRaw || '∅'}" at positions 2–6.`); } else {

# segments\[1].message = `NIC ${nicRaw}`; } // Segment 3: State / ROC code const stateMeta =

# STATE\_ROC\_CODES\[stateRaw]; if (!stateMeta) { segments\[2].status = 'error';

# segments\[2].message = 'Unrecognized MCA state/ROC code.'; errors.push(`Unrecognized

# state/ROC code "${stateRaw || '∅'}" at positions 7–8.`); } else { segments\[2].message =

# `${stateMeta.state} (${stateMeta.roc})`; segments\[2].meta = stateMeta; if (stateMeta.status ===

# 'legacy') { const msg = `Legacy state code ${stateRaw} (replaced by ${stateMeta.replacedBy}).`;

# segments\[2].status = 'warning'; segments\[2].message = `${stateMeta.state} — ${msg}`;

# warnings.push(msg); } } // Segment 4: Incorporation year (guard max 2026) const yearNum =

# Number(yearRaw); if (!/^\\d{4}$/.test(yearRaw)) { segments\[3].status = 'error';

# segments\[3].message = 'Expected 4-digit year.'; errors.push(`Invalid incorporation year

# "${yearRaw || '∅'}" at positions 9–12.`); } else if (yearNum > MCA\_META.maxIncorporationYear)

# { segments\[3].status = 'error'; segments\[3].message = `Year ${yearNum} exceeds max

# ${MCA\_META.maxIncorporationYear}.`; errors.push( `Future incorporation year ${yearNum} is

# not allowed (max ${MCA\_META.maxIncorporationYear}).` ); } else if (yearNum <

# MCA\_META.minIncorporationYear) { segments\[3].status = 'warning'; segments\[3].message =

# `Year ${yearNum} is earlier than ${MCA\_META.minIncorporationYear}.`;

# warnings.push(`Unusually early incorporation year ${yearNum}.`); } else { segments\[3].message

# = `Incorporated ${yearNum}`; } // Segment 5: Ownership / class code const ownershipLabel =

# OWNERSHIP\_CODES\[ownershipRaw]; if (!ownershipLabel) { segments\[4].status = 'error';

# segments\[4].message = 'Unrecognized ownership code.'; errors.push(`Unrecognized ownership

# code "${ownershipRaw || '∅'}" at positions 13–15.`); } else { segments\[4].message =

# ownershipLabel; } // Segment 6: Registration serial (6 digits) if (!/^\\d{6}$/.test(regNoRaw)) {

# segments\[5].status = 'error'; segments\[5].message = 'Expected 6 numeric digits.';

# errors.push(`Invalid registration number "${regNoRaw || '∅'}" at positions 16–21.`); } else {

# segments\[5].message = `Serial ${regNoRaw}`; } return { type: 'CIN', raw, normalized, isValid:

# Boolean(match) \&\& errors.length === 0, errors, warnings, segments, }; } /\*\* \* Validates and

# parses a 7-character LLPIN (normalizes AAB9876 -> AAB-9876 with warning). \*/ export function

# parseLlpin(rawInput) { const raw = String(rawInput ?? ''); const normalized =

# normalizeIdentifier(raw); const errors = \[]; const warnings = \[]; if (!normalized) { return { type:

# 'LLPIN', raw, normalized: '', canonical: '', isValid: false, errors: \['LLPIN is empty.'], warnings: \[],

# 12/31/26, 8:36 AM CIN LLPIN App Architecture

# https://gemini.google.com/app/19ac6e7822d9e3c5?hl=en-IN 3/10

# segments: \[], }; } const match = normalized.match(LLPIN\_COMPACT\_REGEX); const

# hasHyphen = normalized.includes('-'); const prefix = match ? match\[1] : normalized.replace(/-/g,

# '').slice(0, 3); const serial = match ? match\[2] : normalized.replace(/-/g, '').slice(3, 7); const

# canonical = match ? `${prefix}-${serial}` : normalized; if (!match) { errors.push('LLPIN must

# match 3 letters + 4 digits (e.g., AAB-9876).'); } if (match \&\& !hasHyphen) {

# warnings.push(`Normalized LLPIN from ${normalized} to ${canonical} (missing hyphen).`); }

# const segments = \[ makeSegment( 'LLP Prefix', '1–3', prefix, /^\[A-Z]{3}$/.test(prefix) ? 'valid' :

# 'error', /^\[A-Z]{3}$/.test(prefix) ? '3-letter LLP series' : 'Expected 3 letters' ), makeSegment(

# 'Serial Number', '4–7', serial, /^\\d{4}$/.test(serial) ? 'valid' : 'error', /^\\d{4}$/.test(serial) ? '4-digit

# ROC serial' : 'Expected 4 digits' ), ]; return { type: 'LLPIN', raw, normalized: canonical, canonical,

# isValid: Boolean(match) \&\& errors.length === 0, errors, warnings, segments, }; } /\*\* \* Auto-

# detects CIN vs LLPIN and parses accordingly. \*/ export function parseIdentifier(rawInput) { const

# normalized = normalizeIdentifier(rawInput); const type = detectIdentifierType(normalized); return

# type === 'LLPIN' ? parseLlpin(rawInput) : parseCin(rawInput); } /\*\* \* Parses a batch of

# CIN/LLPIN strings (array or newline/comma/semicolon delimited text) \* and flags duplicates

# using the normalized identifier value. \*/ export function parseBatchIdentifiers(input) { const items

# = Array.isArray(input) ? input : String(input ?? '') .split(/\[\\r\\n,;]+/) .map((s) => s.trim())

# .filter(Boolean); const seenNormalized = new Map(); return items.map((raw, index) => { const

# parsed = parseIdentifier(raw); const dedupeKey = parsed.normalized || `\_\_EMPTY\_${index}`;

# const firstSeenIndex = seenNormalized.get(dedupeKey); const isDuplicate = firstSeenIndex !==

# undefined; if (!isDuplicate) { seenNormalized.set(dedupeKey, index); } return { row: index + 1,

# ...parsed, isDuplicate, duplicateOfRow: isDuplicate ? firstSeenIndex + 1 : null, }; }); } ```

# User prompt: Good catch on the 2026 ROC split codes and legacy aliases, but there are two

# contract mismatches with the UI layer we already planned: 1. `cinParser.js` exports

# `parseBatchIdentifiers` instead of `parseBatch`, and returns an array instead of `{ items,

# summary }` (with `total`, `valid`, `invalid`, `companies`, `llps`, `duplicates`). 2. `App.jsx` / earlier

# notes expected `entityType` (`"Company"` / `"LLP"`), `incorporationYear`, `stateName`, and

# `companyTypeName` fields alongside `segments` so the table and CSV export stay clean.

# Please update `src/utils/cinParser.js` so it keeps your `STATE\_ROC\_CODES` /

# `OWNERSHIP\_CODES` + legacy alias warnings (`TG`/`TS`, `OR`/`OD`, `UR`/`UT`), exports

# `parseBatch` (plus keeps `parseBatchIdentifiers` as a named alias if needed), and returns `{

# items, summary }` with normalized duplicate detection.

# Response: Here is the updated `src/utils/cinParser.js` aligned with both contracts: - Adds

# `entityType` (`"Company"` / `"LLP"`), `incorporationYear`, `stateName`, and

# `companyTypeName` to every parsed result (alongside `segments`, `errors`, and `warnings`). -

# Exports `parseBatch` returning `{ items, summary }` with `total`, `valid`, `invalid`, `companies`,

# `llps`, and `duplicates` (based on normalized duplicate detection), while keeping

# `parseBatchIdentifiers` as a compatibility alias. ### `src/utils/cinParser.js` ```javascript import {

# LISTING\_CODES, MCA\_META, OWNERSHIP\_CODES, STATE\_ROC\_CODES, } from

# '../data/mcaCodes.js'; const CIN\_REGEX = /^(\[LU])(\\d{5})(\[A-Z]{2})(\\d{4})(\[A-Z]{3})(\\d{6})$/;

# const LLPIN\_COMPACT\_REGEX = /^(\[A-Z]{3})-?(\\d{4})$/; /\*\* \* Strips whitespace, non-breaking

# spaces, and converts to uppercase. \*/ export function normalizeIdentifier(raw = '') { return

# String(raw) .replace(/\\u00A0/g, ' ') .trim() .toUpperCase() .replace(/\\s+/g, ''); } /\*\* \* Detects

# whether an input should be evaluated as LLPIN or CIN. \*/ export function

# detectIdentifierType(normalized) { const compact = normalized.replace(/-/g, ''); if (/^\[A-Z]

# {3}\\d{4}$/.test(compact) || normalized.includes('-')) { return 'LLPIN'; } return 'CIN'; } function

# makeSegment(name, positions, rawValue, status, message, extra = {}) { return { name,

# positions, rawValue, status, message, ...extra }; } /\*\* \* Validates and parses a 21-character

# Indian CIN with segment-level errors/warnings. \*/ export function parseCin(rawInput) { const raw

# = String(rawInput ?? ''); const normalized = normalizeIdentifier(raw); const errors = \[]; const

# warnings = \[]; if (!normalized) { return { type: 'CIN', entityType: 'Company', raw, normalized: '',

# incorporationYear: null, stateName: null, companyTypeName: null, isValid: false, errors:

# 12/31/26, 8:36 AM CIN LLPIN App Architecture

# https://gemini.google.com/app/19ac6e7822d9e3c5?hl=en-IN 4/10

# 

# of 10

# −

# 

# \+t History

