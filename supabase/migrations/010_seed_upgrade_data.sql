-- ============================================================================
-- VakilforYou Idempotent Seed Migration (010)
-- Seeds default appointment time slots, missing legal service categories
-- specified in the upgrade requirements, legal resource categories metadata,
-- and verified official Indian / Tamil Nadu government & court links.
-- Never overwrites existing user/admin changes or inserts fake advocates/reviews.
-- ============================================================================

-- 1. Default Appointment Slots (if empty)
INSERT INTO public.appointment_slots (slot_label, start_time, end_time, display_order, is_active)
SELECT v.slot_label, v.start_time, v.end_time, v.display_order, true
FROM (
  VALUES
    ('10:00 AM – 10:30 AM', '10:00', '10:30', 1),
    ('10:30 AM – 11:00 AM', '10:30', '11:00', 2),
    ('11:00 AM – 11:30 AM', '11:00', '11:30', 3),
    ('11:30 AM – 12:00 PM', '11:30', '12:00', 4),
    ('12:00 PM – 12:30 PM', '12:00', '12:30', 5),
    ('02:30 PM – 03:00 PM', '14:30', '15:00', 6),
    ('03:30 PM – 04:00 PM', '15:30', '16:00', 7),
    ('04:30 PM – 05:00 PM', '16:30', '17:00', 8),
    ('05:30 PM – 06:00 PM', '17:30', '18:00', 9)
) AS v(slot_label, start_time, end_time, display_order)
WHERE NOT EXISTS (
  SELECT 1 FROM public.appointment_slots s WHERE s.slot_label = v.slot_label
);

-- 2. Ensure all 23 Legal Services categories from the client upgrade spec exist
INSERT INTO public.service_categories (
  name, slug, description, icon_name, category_type, common_issues, how_we_help, display_order, is_active
)
VALUES
  ('Service Matters', 'service-matters', 'Employment disputes, departmental inquiries, promotions, pensions, and service tribunal matters for government and public-sector personnel.', 'Briefcase', 'practice', '["Departmental proceedings", "Wrongful suspension", "Pension delay", "Transfer disputes", "CAT petitions"]'::jsonb, '["Dedicated guidance for Administrative Tribunal petitions, service representations, and writ remedies."]'::jsonb, 35, true),
  ('Contempt Cases', 'contempt-cases', 'Civil and criminal contempt petitions for non-compliance with court orders, injunctions, and judicial undertakings.', 'Gavel', 'practice', '["Disobedience of court decrees", "Breach of undertakings", "Statutory non-compliance"]'::jsonb, '["Drafting and pursuing contempt petitions and replies before Trial, High, and Supreme Courts."]'::jsonb, 36, true),
  ('FIR Quashing', 'fir-quashing', 'High Court petitions under Section 528 BNSS / Section 482 CrPC to quash false, malicious, or settled FIRs.', 'ShieldAlert', 'practice', '["False criminal complaints", "Matrimonial FIRs", "Civil disputes given criminal colour", "Compromise quashing"]'::jsonb, '["Legal evaluation of FIR merits, drafting High Court quashing petitions, and interim stay representation."]'::jsonb, 37, true),
  ('Charge Sheet Matters', 'charge-sheet-matters', 'Defence strategy, discharge applications, and quashing against police charge sheets and cognizance orders.', 'FileSearch', 'practice', '["Discharge petitions", "Defective investigation challenge", "Bail after charge sheet", "Trial defence"]'::jsonb, '["Scrutinising charge-sheet papers, statements, and preparing discharge or trial strategy."]'::jsonb, 38, true),
  ('Appeals', 'appeals', 'Civil and criminal appeals, revisions, and review petitions before District Courts, High Courts, and Appellate Tribunals.', 'Scale', 'practice', '["First appeals", "Second appeals", "Criminal conviction appeals", "Acquittal challenges", "Delay condonation"]'::jsonb, '["Comprehensive record review, memorandum of appeal drafting, and appellate advocacy."]'::jsonb, 39, true),
  ('Tribunal Matters', 'tribunal-matters', 'Representation before specialized tribunals including DRT, CAT, Consumer Commissions, RERA, and NGT.', 'Landmark', 'practice', '["DRT recovery disputes", "RERA complaints", "CAT service claims", "Statutory tribunal appeals"]'::jsonb, '["Structured petition drafting and representation tailored to tribunal procedures."]'::jsonb, 40, true),
  ('ROC Compliance', 'roc-compliance', 'Registrar of Companies filings, DIN/director compliance, annual returns, compounding, and strike-off revival.', 'Building2', 'practice', '["Late ROC filings", "Director disqualification", "MGT-7/AOC-4 compliance", "Company strike-off revival"]'::jsonb, '["End-to-end corporate legal and ROC compliance advice with statutory filing support."]'::jsonb, 41, true),
  ('GST Registration', 'gst-registration', 'GST registration, show-cause notice replies, input tax credit disputes, cancellation revocation, and GST appeals.', 'Receipt', 'practice', '["New GST registration", "GST notice replies", "Cancelled GSTIN restoration", "Demand appeals"]'::jsonb, '["Prompt handling of GST registrations, legal replies to tax notices, and appellate filings."]'::jsonb, 42, true),
  ('Private Limited Company Registration', 'private-limited-company-registration', 'Incorporation of Private Limited companies, MOA/AOA drafting, shareholder agreements, and startup structuring.', 'Building', 'practice', '["Name approval", "SPICe+ incorporation", "MOA/AOA customization", "Founders agreement"]'::jsonb, '["Legal structuring and documentation for incorporating and scaling your Private Limited entity."]'::jsonb, 43, true),
  ('Patent Filing', 'patent-filing', 'Patentability assessment, provisional and complete patent specifications, prosecution replies, and IP protection.', 'Lightbulb', 'practice', '["Invention disclosure review", "Provisional filing", "FER responses", "Patent opposition"]'::jsonb, '["Coordinating technical-legal patent documentation, prior-art clarity, and IP protection strategy."]'::jsonb, 44, true),
  ('Sale Deed Registration', 'sale-deed-registration', 'Drafting, title scrutiny, EC/Patta verification, stamp duty review, and registration support for property sale deeds.', 'FileCheck2', 'practice', '["Sale agreement drafting", "Title & EC check", "Patta verification", "Sub-Registrar registration prep"]'::jsonb, '["Complete pre-registration document verification and customized Sale Deed drafting."]'::jsonb, 45, true)
ON CONFLICT (slug) DO NOTHING;

-- Create starter published services for newly added categories where none exist yet
INSERT INTO public.services (
  category_id, title, slug, short_description, description, common_issues, how_we_help, consultation_fee, duration_minutes, is_featured, is_active, display_order
)
SELECT
  c.id,
  c.name || ' Consultation',
  c.slug || '-consultation',
  COALESCE(c.description, 'Expert legal consultation for ' || c.name),
  COALESCE(c.description, 'Connect with VakilforYou for practical guidance on ' || c.name || '.'),
  to_jsonb(ARRAY['Document review and case evaluation', 'Procedural guidance and jurisdiction advice', 'Notice or petition strategy']),
  to_jsonb(ARRAY['Initial case review with relevant legal perspective', 'Guidance on required documents and next steps']),
  99,
  30,
  false,
  true,
  c.display_order
FROM public.service_categories c
WHERE NOT EXISTS (
  SELECT 1 FROM public.services s WHERE s.category_id = c.id
);

-- 3. Seed Verified Official Public Important Links across all 18 required categories
INSERT INTO public.important_links (category, title, url, description, display_order, is_active)
SELECT v.category, v.title, v.url, v.description, v.display_order, true
FROM (
  VALUES
    ('Police Station Contacts', 'Tamil Nadu Police Citizen Portal', 'https://eservices.tnpolice.gov.in/', 'Official Tamil Nadu Police online services, station locator, and FIR/complaint status.', 1),
    ('District Collector', 'Tamil Nadu District Administration Directory', 'https://www.tn.gov.in/district_view', 'Official portal linking all District Collectorates across Tamil Nadu.', 2),
    ('Deputy Collector', 'Revenue Administration & Disaster Management (TN)', 'https://cra.tn.gov.in/', 'Commissioner of Revenue Administration portal for Deputy Collector & revenue divisions.', 3),
    ('RDO', 'Tamil Nadu e-District Revenue Services (RDO)', 'https://edistricts.tn.gov.in/', 'Revenue Divisional Officer and e-District citizen certificates portal.', 4),
    ('Tahsildar', 'Tamil Nadu Land Records & Patta / Chitta (eservices)', 'https://eservices.tn.gov.in/eservicesnew/home.html', 'Official Tahsildar land records, Patta, Chitta, FMB, and A-Register verification.', 5),
    ('VAO', 'Tamil Nadu Village Administrative Officer (VAO) Services', 'https://www.tnesevai.tn.gov.in/', 'Citizen portal for village-level revenue certificates and VAO verifications.', 6),
    ('Municipal Corporation', 'Greater Chennai Corporation Official Portal', 'https://www.chennaicorporation.gov.in/', 'Property tax, birth/death certificates, building approvals, and civic grievances.', 7),
    ('Town Panchayat', 'Directorate of Town Panchayats (Tamil Nadu)', 'https://www.townpanchayat.in/', 'Official Tamil Nadu Town Panchayats administration and citizen services.', 8),
    ('Village Panchayat', 'Rural Development & Panchayat Raj Department', 'https://tnrd.tn.gov.in/', 'Official portal for Village Panchayats, local governance, and welfare schemes.', 9),
    ('District Courts', 'eCourts India — District Courts Directory', 'https://districts.ecourts.gov.in/', 'Official national portal for District Court benches, cause lists, and notices.', 10),
    ('High Court', 'Madras High Court Official Website', 'https://www.mhc.tn.gov.in/', 'Official portal of the High Court of Judicature at Madras and Madurai Bench.', 11),
    ('Supreme Court', 'Supreme Court of India Official Portal', 'https://www.sci.gov.in/', 'Case status, daily orders, cause lists, and Constitution Bench updates.', 12),
    ('Case Status', 'eCourts Services — Case Status Search', 'https://services.ecourts.gov.in/ecourtindia_v6/', 'Search District & Taluka court case status by CNR number, party name, or FIR number.', 13),
    ('Judgment Download', 'e-SCR Supreme Court Reports & Judgments', 'https://judgments.ecourts.gov.in/', 'Free official search and download portal for Indian court judgments and orders.', 14),
    ('LLB and LLM Admissions', 'Tamil Nadu Dr. Ambedkar Law University (TNDALU)', 'https://www.tndalu.ac.in/', 'Official portal for 3-Year LL.B., 5-Year integrated law, and LL.M. admissions in Tamil Nadu.', 15),
    ('LLB and LLM Admissions', 'CLAT Consortium Official Portal', 'https://consortiumofnlus.ac.in/', 'Common Law Admission Test (UG & PG) notifications and admissions portal.', 15),
    ('Court Video Conferencing', 'eCourts Virtual Courts & VC Rules Portal', 'https://vcourts.gov.in/', 'Official Virtual Courts portal and online traffic/petty challan adjudication.', 16),
    ('RTI', 'RTI Online — Central Government Portal', 'https://rtionline.gov.in/', 'Official portal to file Right to Information applications and first appeals online.', 17),
    ('Government Orders', 'Tamil Nadu Government Orders & Acts Archive', 'https://www.tn.gov.in/go_view', 'Official Government Orders (G.O.s) published by departments of Tamil Nadu.', 18),
    ('Government Orders', 'India Code — Digital Repository of All Central & State Acts', 'https://www.indiacode.nic.in/', 'Official Ministry of Law & Justice repository of up-to-date Indian statutes.', 18)
) AS v(category, title, url, description, display_order)
WHERE NOT EXISTS (
  SELECT 1 FROM public.important_links l WHERE l.title = v.title AND l.url = v.url
);
