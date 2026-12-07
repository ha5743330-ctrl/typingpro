-- TypingPro database setup
-- Supabase dashboard -> SQL Editor -> New query -> paste this whole file -> Run.
-- Everything is created inside a separate schema "typingpro".
-- It does NOT touch the public schema or any other app in this project.
-- Safe to run more than once.

create schema if not exists typingpro;

create table if not exists typingpro.users (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  email         text not null unique,
  password_hash text not null,
  role          text not null default 'user' check (role in ('user', 'admin')),
  created_at    timestamptz not null default now()
);

create table if not exists typingpro.passages (
  id         uuid primary key default gen_random_uuid(),
  title      text not null,
  body       text not null,
  level      text not null check (level in ('vocab', 'official')),
  active     boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists typingpro.results (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references typingpro.users(id) on delete cascade,
  net_wpm     double precision not null,
  gross_wpm   double precision not null,
  accuracy    double precision not null,
  wrong_words integer not null,
  chars       integer not null,
  duration    integer not null,
  level       text not null,
  strict      boolean not null default false,
  created_at  timestamptz not null default now()
);
create index if not exists results_user_idx on typingpro.results (user_id, created_at desc);
create index if not exists results_board_idx on typingpro.results (duration, net_wpm desc);

create table if not exists typingpro.messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  email      text not null,
  body       text not null,
  read       boolean not null default false,
  created_at timestamptz not null default now()
);

-- Only the app server (using the database password) may use these tables,
-- never the public Supabase API keys.
revoke all on schema typingpro from anon, authenticated;
revoke all on all tables in schema typingpro from anon, authenticated;

-- Sample passages (added only if the table is empty)
insert into typingpro.passages (title, level, body)
select * from (values
  ('Invoice', 'official', 'Invoice No. INV-2026/0457 dated 14-03-2026 was issued to M/s Al-Rehman Traders, Plot #27, Sector I-9/3, Islamabad. The total payable amount is Rs. 1,48,736.50 (inclusive of 17% GST), due on or before 31st March; a late payment carries a surcharge of 2.5% per month.'),
  ('Applicant form', 'official', 'Applicant: Muhammad Usman Qureshi; Father''s Name: Abdul Ghafoor; CNIC: 37405-8823146-9; Date of Birth: 07/11/1998; Domicile: Rawalpindi (Punjab). Qualification: B.Com (Hons), CGPA 3.42/4.00, Roll No. 0923-BCS-117. Contact: 0312-5567092, e-mail: m.usman_q98@mail.pk.'),
  ('Stock register', 'official', 'Stock register, Warehouse-B: 1,250 cartons of A4 paper (80gsm) @ Rs. 2,340 each; 86 toner cartridges [HP-26A/CF226A]; 412 files (blue, legal size); 19 UPS units (1.2 KVA). Opening balance on 01-07-2026 was 3,947 items; closing balance is ''to be verified'' by the Store Officer.'),
  ('Exam notice', 'official', 'Ref: AIOU/Exam/DE-6(2)/2026-27. Candidates must report at 08:45 a.m. sharp; no entry after 09:15. Bring your original CNIC, admit card & two passport-size photographs (35mm x 45mm). Mobile phones, smart-watches and calculators are NOT allowed inside the hall; violators shall be disqualified under Rule 14(b).'),
  ('Utility summary', 'official', 'Monthly utility summary (Oct-2026): electricity 1,872 units = Rs. 64,215; gas 312 hm3 = Rs. 18,407; water/sewerage = Rs. 2,150; internet (50 Mbps fiber) = Rs. 4,999. Grand total: Rs. 89,771, which is a 12.6% increase over September''s Rs. 79,712.'),
  ('Shipment', 'official', 'Shipment ID PK-ISB-77820-X left Karachi Port on 22/09/2026 at 23:40 hrs via truck LES-4471. Consignee: Hashmi & Sons (Pvt.) Ltd., 3rd Floor, Blue Area, Islamabad-44000. Weight: 4,385.75 kg; declared value: USD 18,940.00; insurance policy #MAR/2026/55019.'),
  ('Leave application', 'official', 'Leave application of Ms. Ayesha Siddiqa (Emp. ID: HO-2291), Assistant (BPS-14), for 3 days'' earned leave w.e.f. 18-12-2026 to 20-12-2026; balance before availing: 27 days, after: 24 days. Recommended by: Section Officer (Admin-II); approved/not approved: ____.'),
  ('Sales report', 'official', 'Q4 sales report: the North region achieved 104.3% of target (Rs. 7.82 million); South 96.8% (Rs. 6.11 million); Central only 88.4%. Top SKUs: GLX-500 (2,914 units), PRO-X12 (1,707 units), MINI_3 (988 units). Returns stood at 3.7%, down from 5.2% in Q3.'),
  ('Meeting minutes', 'official', 'Minutes of meeting held on Tuesday, 03-11-2026, in Committee Room No. 2: (i) the budget of Rs. 2.75 crore for FY 2026-27 was approved; (ii) procurement of 45 desktop PCs (Core i5, 16GB RAM, 512GB SSD) was deferred; (iii) the next meeting is scheduled for 01-12-2026 at 11:30 a.m.'),
  ('Bank statement', 'official', 'Account statement for Mr. Kashif Mehmood Abbasi, Branch Code 0471, Murree Road, Rawalpindi: opening balance Rs. 3,62,908.00 Cr; cheque #10045872 cleared Rs. 45,500.00 Dr; online transfer IBFT/88231 Rs. 12,750.25 Cr; closing balance Rs. 3,30,158.25 Cr as on 30/11/2026.'),
  ('Vehicle log', 'official', 'Vehicle log: Toyota Corolla GLi (Reg. No. RIM-8836), meter reading at start 1,42,617 km, at end 1,42,933 km; distance covered 316 km; fuel issued 28.5 litres @ Rs. 266.40/litre = Rs. 7,592.40. Purpose: official visit to Abbottabad & Mansehra (route: N-35).'),
  ('Student record', 'official', 'Student record #ST-55091: Name Hira Batool, Class XII (Pre-Engineering), Section ''C''; marks obtained: English 71/100, Urdu 84/100, Physics 62/85, Chemistry 58/85, Mathematics 91/100; total 366/470 (77.87%), Grade A. Remarks: "Promoted; fee concession 50% continued."'),
  ('Legal clause', 'vocab', 'Notwithstanding the aforementioned stipulations, the adjudicating authority unequivocally reiterated that the respondent''s perfunctory acquiescence could not be construed as an irrevocable relinquishment of his entitlements under the indemnification clause.'),
  ('Pharmacology', 'vocab', 'The pharmacokinetic idiosyncrasies of the antihypertensive formulation necessitated meticulous titration; concomitant administration of thiazide diuretics occasionally precipitated hypokalaemia, bradycardia and orthostatic hypotension in septuagenarian patients.'),
  ('Bureaucracy', 'vocab', 'Bureaucratic obfuscation, compounded by an anachronistic procurement apparatus, engendered pervasive inefficiencies; consequently, the parliamentary oversight committee recommended a comprehensive rationalisation of the superfluous intermediary echelons.'),
  ('Archaeology', 'vocab', 'Archaeological excavations in the Indus Valley unearthed quintessential paraphernalia: terracotta figurines, steatite seals with undeciphered pictographs, and meticulously fabricated carnelian beads, corroborating hypotheses about Mesopotamian commercial interconnectedness.'),
  ('Thermodynamics', 'vocab', 'The thermodynamic irreversibility of the adiabatic process was demonstrated empirically; entropy augmentation within the heterogeneous system substantiated the theoretical extrapolations postulated by the physicist''s rudimentary yet ingenious calculations.'),
  ('Business', 'vocab', 'Her magnanimous philanthropy notwithstanding, the entrepreneur''s ostentatious extravagance and capricious managerial idiosyncrasies alienated conscientious subordinates, precipitating an inexorable haemorrhage of experienced, indispensable personnel.'),
  ('Biology', 'vocab', 'Photosynthetic chlorophyll molecules sequester electromagnetic radiation, catalysing the endothermic conversion of atmospheric carbon dioxide into glucose; this physiological phenomenon underpins virtually every terrestrial ecosystem''s trophic hierarchy.'),
  ('Lexicography', 'vocab', 'The lexicographer''s encyclopaedic compendium elucidated etymological derivations of onomatopoeic, polysyllabic and archaic vocabulary, scrupulously differentiating homophones, heteronyms and colloquialisms that perennially bewilder conscientious stenographers.'),
  ('Accounts', 'vocab', 'Hypothecation of immovable property, subrogation of insurer''s rights and amortisation schedules were scrutinised by the chartered accountant, who discerned discrepancies in the consolidated depreciation, contingent liabilities and accrued remuneration.'),
  ('Medical symposium', 'vocab', 'Gastroenterologists, ophthalmologists and otorhinolaryngologists convened at the symposium to deliberate upon multidisciplinary diagnostic protocols, prophylactic immunisation, and the epidemiological ramifications of antimicrobial resistance.'),
  ('Crime report', 'vocab', 'The surreptitious reconnaissance, conducted in inclement, tempestuous weather, culminated in the apprehension of the clandestine syndicate''s ringleader, whose recalcitrant, belligerent demeanour exacerbated an already precarious, volatile predicament.'),
  ('Infrastructure', 'vocab', 'Unprecedented infrastructural rehabilitation, encompassing telecommunication, hydroelectricity and decentralisation initiatives, was enthusiastically inaugurated; nevertheless, sceptics questioned the sustainability, accountability and fiscal prudence of the undertaking.')
) as v(title, level, body)
where not exists (select 1 from typingpro.passages);
