-- VakilforYou Legal Services Platform
-- Migration 003: Initial Website Settings, Categories, Legal Services, and General FAQs
-- Note: Testimonials are intentionally left empty so no unverified or fabricated reviews are published.

-- 1. Website Settings
INSERT INTO public.website_settings (
  site_key,
  brand_name,
  tagline,
  logo_url,
  hero_headline,
  hero_subheading,
  about_title,
  about_content,
  contact_phone,
  contact_email,
  office_address,
  whatsapp_number,
  social_links,
  footer_text,
  default_consultation_fee
)
VALUES (
  'main',
  'VakilforYou',
  'All Problem One Solution',
  '/images/vakilforyou-logo.jpg',
  'Expert Legal Solutions. Just One Step Away.',
  'Connect with experienced legal professionals and get the right guidance for your legal matters.',
  'Trusted Legal Guidance, Built for Modern India',
  'VakilforYou is dedicated to making reliable legal consultation accessible, transparent, and structured. From personal and family matters to corporate compliance, property disputes, and cyber crime guidance, we connect you with experienced advocates with clear consultation pricing.',
  '+91 90000 00000',
  'support@vakilforyou.com',
  'Connaught Place, New Delhi, India',
  '+919000000000',
  '{"facebook":"","instagram":"","linkedin":"","twitter":"","youtube":""}'::jsonb,
  'VakilforYou — All Problem One Solution. Connecting clients with experienced legal professionals across India.',
  999
)
ON CONFLICT (site_key) DO NOTHING;

-- 2. Initial 12 Service Categories
INSERT INTO public.service_categories (name, slug, description, icon_name, display_order, is_active)
VALUES
  ('Criminal Law', 'criminal-law', 'Bail applications, FIR quashing, criminal trial defense, and police station representation.', 'ShieldAlert', 1, true),
  ('Civil Law', 'civil-law', 'Civil suits, injunctions, recovery matters, contract disputes, and legal remedies.', 'Scale', 2, true),
  ('Family Law', 'family-law', 'Child custody, maintenance, domestic disputes, adoption, and succession advisory.', 'Users', 3, true),
  ('Divorce Cases', 'divorce-cases', 'Mutual consent divorce, contested divorce proceedings, alimony, and settlement agreements.', 'HeartHandshake', 4, true),
  ('Property Disputes', 'property-disputes', 'Title verification, partition suits, landlord-tenant issues, RERA, and encroachment matters.', 'Building2', 5, true),
  ('Corporate Law', 'corporate-law', 'Business structuring, shareholder agreements, commercial contracts, and board compliance.', 'Briefcase', 6, true),
  ('Cyber Crime', 'cyber-crime', 'Online financial fraud, identity theft, cyber defamation, and IT Act legal recourse.', 'Laptop', 7, true),
  ('Consumer Complaints', 'consumer-complaints', 'Consumer court filings for defective goods, service deficiency, and builder or insurance disputes.', 'ShoppingBag', 8, true),
  ('Labour Law', 'labour-law', 'Wrongful termination, unpaid salary recovery, employment contracts, and workplace compliance.', 'HardHat', 9, true),
  ('Cheque Bounce', 'cheque-bounce', 'Section 138 NI Act demand notices, complaint filing, and defense representation.', 'FileCheck2', 10, true),
  ('Documentation', 'documentation', 'Drafting and vetting of agreements, wills, affidavits, gift deeds, and power of attorney.', 'FileText', 11, true),
  ('Legal Notices', 'legal-notices', 'Professionally drafted advocate legal notices and formal replies for timely dispute resolution.', 'MailWarning', 12, true)
ON CONFLICT (slug) DO NOTHING;

-- 3. Initial 12 Services mapped to Categories
INSERT INTO public.services (
  category_id, title, slug, short_description, description,
  common_issues, how_we_help, consultation_fee, original_fee,
  duration_minutes, is_featured, is_active, display_order,
  seo_title, seo_description
)
SELECT
  c.id,
  v.title,
  v.slug,
  v.short_description,
  v.description,
  v.common_issues,
  v.how_we_help,
  v.consultation_fee,
  v.original_fee,
  30,
  true,
  true,
  v.display_order,
  v.title || ' Consultation | VakilforYou',
  v.short_description
FROM (
  VALUES
    (
      'criminal-law',
      'Criminal Law',
      'criminal-law',
      'Strategic legal advice and representation for bail, FIR matters, and criminal defense across courts.',
      'Navigating criminal proceedings requires urgent, informed, and confidential legal guidance. VakilforYou connects you with experienced criminal law advocates who evaluate case facts, explain applicable legal provisions, and outline clear next steps for bail, quashing, or defense.',
      '["Anticipatory & Regular Bail Applications","FIR Registration & Quashing Guidance","Police Notice & Investigation Support","Criminal Trial & Appeal Strategy","Economic Offences & Fraud Defense"]'::jsonb,
      '["Confidential case evaluation with an experienced criminal advocate","Review of FIR, summons, or chargesheet documents","Clear roadmap on bail, court jurisdiction, and protective remedies","Guidance on evidence preservation and procedural timelines"]'::jsonb,
      1499,
      1999,
      1
    ),
    (
      'civil-law',
      'Civil Law',
      'civil-law',
      'Comprehensive legal solutions for civil suits, injunctions, monetary recovery, and contractual disputes.',
      'Civil disputes affect personal peace and financial stability. Whether you are seeking specific performance, a court injunction, or defending a civil suit, our legal professionals help you assess remedies and build a structured litigation or settlement plan.',
      '["Money Recovery & Summary Suits","Permanent & Temporary Injunctions","Breach of Contract Claims","Defamation & Tort Remedies","Execution & Civil Appeals"]'::jsonb,
      '["Assessment of legal standing, limitation periods, and jurisdiction","Review of contracts, correspondence, and documentary proof","Advice on pre-litigation legal notices and mediation options","Structured guidance for District and High Court proceedings"]'::jsonb,
      999,
      1499,
      2
    ),
    (
      'family-law',
      'Family Law',
      'family-law',
      'Sensitive, practical legal counsel for custody, maintenance, inheritance, and domestic matters.',
      'Family disputes require both legal precision and empathetic handling. Consult experienced family law advocates to understand your rights and obligations regarding custody, guardianship, maintenance, and family settlements.',
      '["Child Custody & Visitation Rights","Maintenance & Alimony Claims","Domestic Violence Act Remedies","Succession, Wills & Probate","Restitution of Conjugal Rights"]'::jsonb,
      '["Private one-on-one consultation in your preferred language","Practical evaluation of mediation vs. family court remedies","Guidance on safeguarding parental and financial rights","Clear documentation checklist for filing or responding"]'::jsonb,
      999,
      1499,
      3
    ),
    (
      'divorce-cases',
      'Divorce Cases',
      'divorce-cases',
      'Dedicated legal guidance for mutual consent divorce, contested petitions, and structured settlements.',
      'Whether opting for an amicable mutual consent divorce or navigating a contested separation, clear legal advice prevents costly delays. Speak with an advocate to understand timelines, jurisdiction, alimony, and custody terms.',
      '["Mutual Consent Divorce Filing","Contested Divorce Petitions","Alimony & Streedhan Settlement","NRI Divorce & Cross-Border Validity","Cooling-off Period Waiver Guidance"]'::jsonb,
      '["Step-by-step explanation of mutual vs. contested divorce procedures","Review of settlement terms for assets, maintenance, and custody","Preparation checklist for petitions and supporting affidavits","Confidential guidance focused on protecting your interests"]'::jsonb,
      1199,
      1599,
      4
    ),
    (
      'property-disputes',
      'Property Disputes',
      'property-disputes',
      'Expert guidance on title disputes, partition suits, RERA complaints, and landlord-tenant matters.',
      'Real estate and ancestral property disputes often involve complex title chains and overlapping statutory rules. Get clarity on ownership rights, possession remedies, builder delays, and tenancy enforcement from property law specialists.',
      '["Ancestral Property & Partition Suits","Title Verification & Sale Deed Disputes","Illegal Possession & Eviction","RERA Builder Delay & Refund Claims","Landlord-Tenant Lease Conflicts"]'::jsonb,
      '["Preliminary legal review of title deeds, mutation, and agreements","Identification of civil, revenue, or RERA remedies","Guidance on stay orders and status-quo injunctions","Clear advice on documentation before buying or contesting property"]'::jsonb,
      1299,
      1799,
      5
    ),
    (
      'corporate-law',
      'Corporate Law',
      'corporate-law',
      'Legal advisory for startups, MSMEs, commercial agreements, compliance, and corporate disputes.',
      'Businesses need proactive legal counsel to manage risk and scale confidently. Connect with corporate law advocates for guidance on commercial contracts, founder disputes, regulatory compliance, and vendor recovery.',
      '["Shareholder & Co-Founder Agreements","Commercial Contract Review & Risk","NCLT & Corporate Governance Matters","Vendor Payment & MSME Recovery","Startup Structuring & Advisory"]'::jsonb,
      '["Actionable business-first legal analysis of contracts and disputes","Risk identification across commercial, IP, and employment terms","Guidance on arbitration, mediation, and commercial courts","Ongoing legal roadmap tailored to your business stage"]'::jsonb,
      1499,
      1999,
      6
    ),
    (
      'cyber-crime',
      'Cyber Crime',
      'cyber-crime',
      'Timely legal support for online fraud, account compromise, cyber harassment, and digital evidence.',
      'Digital offences move quickly and demand immediate legal action. Our cyber law consultations help victims and businesses take structured action under the Information Technology Act and criminal law—from cyber cell complaints to bank lien matters.',
      '["UPI, Banking & Investment Fraud","Frozen Bank Account & Cyber Lien Removal","Online Harassment, Blackmail & Stalking","Identity Theft & Social Media Impersonation","Corporate Data Breach & IT Act Compliance"]'::jsonb,
      '["Urgent guidance on Cyber Crime Portal & police complaint drafting","Legal roadmap for bank account unfreezing and court NOCs","Advice on preserving admissible electronic evidence (Section 63 BSA)","Representation strategy before Cyber Cells and Magistrates"]'::jsonb,
      1299,
      1799,
      7
    ),
    (
      'consumer-complaints',
      'Consumer Complaints',
      'consumer-complaints',
      'Assert your rights against defective products, unfair trade practices, and service deficiencies.',
      'Under the Consumer Protection Act, consumers have strong remedies against unfair practices by companies, insurers, airlines, hospitals, and builders. Consult an advocate to evaluate compensation claims and District/State Commission filings.',
      '["Defective Goods & Warranty Refusals","Insurance Claim Rejections","E-Commerce & Travel Refund Disputes","Real Estate Deficiency of Service","Medical & Service Negligence Claims"]'::jsonb,
      '["Evaluation of consumer commission pecuniary and territorial jurisdiction","Drafting strategy for formal grievance and consumer notice","Guidance on compensation, interest, and litigation cost claims","End-to-end overview of E-Jagriti / Consumer Commission filing"]'::jsonb,
      799,
      1199,
      8
    ),
    (
      'labour-law',
      'Labour Law',
      'labour-law',
      'Advisory for wrongful termination, unpaid dues, gratuity, POSH compliance, and employment terms.',
      'Employment disputes impact livelihoods and organizational compliance alike. Consult labour and employment law practitioners for guidance on severance, non-compete enforceability, unpaid wages, and workplace enquiries.',
      '["Wrongful Termination & Layoff Disputes","Unpaid Salary, Bonus & Full-and-Final Dues","Gratuity & PF Recovery Claims","Employment Agreement & Bond Review","Workplace Harassment & POSH Advisory"]'::jsonb,
      '["Review of offer letters, termination notices, and HR policies","Assessment of remedies before Labour Commissioner or Civil Court","Guidance on drafting formal demand notices for dues","Clear advice on confidentiality and non-compete clauses"]'::jsonb,
      999,
      1399,
      9
    ),
    (
      'cheque-bounce',
      'Cheque Bounce',
      'cheque-bounce',
      'Time-sensitive Section 138 NI Act consultation for dishonoured cheques, notices, and defense.',
      'Section 138 of the Negotiable Instruments Act imposes strict statutory deadlines—30 days for issuing a demand notice and 15 days for payment before filing a complaint. Speak with an advocate promptly to protect your recovery or defense.',
      '["Section 138 Statutory Demand Notices","Dishonoured Business or Loan Cheques","Criminal Complaint Filing Before Magistrate","Defense Against False Cheque Bounce Cases","Out-of-Court Compounding & Settlement"]'::jsonb,
      '["Verification of statutory limitation dates from cheque return memo","Guidance on mandatory contents of a Section 138 legal notice","Strategy for fast-track recovery or strong legal defense","Clarity on court jurisdiction and supporting invoice/loan proof"]'::jsonb,
      899,
      1299,
      10
    ),
    (
      'documentation',
      'Documentation',
      'documentation',
      'Precision drafting and legal vetting of agreements, wills, gift deeds, affidavits, and POAs.',
      'Well-drafted legal documents prevent future disputes and protect enforceability. Consult a legal drafting specialist to review existing agreements or prepare customized deeds, contracts, and declarations.',
      '["Rent, Leave & License, and Sale Agreements","Wills, Gift Deeds & Relinquishment Deeds","Partnership, NDA & Service Contracts","Power of Attorney & Legal Affidavits","Memorandum of Understanding (MoU)"]'::jsonb,
      '["Clause-by-clause review to spot hidden liabilities or ambiguities","Guidance on stamp duty, notarization, and registration rules","Custom drafting scope tailored to your transaction","Protection of exit clauses, indemnity, and dispute terms"]'::jsonb,
      799,
      1199,
      11
    ),
    (
      'legal-notices',
      'Legal Notices',
      'legal-notices',
      'Effective legal notices and formal replies drafted by advocates to resolve disputes early.',
      'A well-structured advocate notice often resolves disputes without prolonged court litigation while establishing a formal legal record. Consult a lawyer to prepare an assertive notice or respond strategically to a notice you have received.',
      '["Payment Default & Recovery Notices","Breach of Contract & Lease Notices","Defamation & Cease-and-Desist Notices","Employer-Employee Dispute Notices","Strategic Reply to Received Legal Notices"]'::jsonb,
      '["Review of facts and supporting evidence before drafting","Clear framing of legal grounds, demands, and notice period","Advice on mode of service and record preservation","Guidance on next steps if the recipient fails to comply"]'::jsonb,
      699,
      999,
      12
    )
) AS v(
  cat_slug, title, slug, short_description, description,
  common_issues, how_we_help, consultation_fee, original_fee, display_order
)
JOIN public.service_categories c ON c.slug = v.cat_slug
ON CONFLICT (slug) DO NOTHING;

-- 4. General Homepage FAQs (service_id IS NULL)
INSERT INTO public.faqs (service_id, question, answer, display_order, is_active)
SELECT NULL, v.question, v.answer, v.display_order, true
FROM (
  VALUES
    (
      'How does booking a consultation on VakilforYou work?',
      'Choose your legal service or category, share brief details about your matter, select an available lawyer if preferred, and complete the consultation fee securely via Razorpay. Once verified, you receive a unique booking ID and confirmation.',
      1
    ),
    (
      'Is my personal information and legal problem kept confidential?',
      'Yes. All consultation details and personal contact information are treated with strict confidentiality and are never exposed publicly. Access is restricted to authorized personnel and the assigned legal professional.',
      2
    ),
    (
      'What does the consultation fee cover?',
      'The consultation fee covers a dedicated one-on-one session with an experienced legal professional to review your situation, explain relevant laws, and advise on practical next steps. Formal drafting or court representation, if needed, is discussed separately with full transparency.',
      3
    ),
    (
      'Do I need to create an account before booking a lawyer?',
      'No. You can book a consultation directly without mandatory account registration. Optionally, you may sign in to view your past booking history.',
      4
    ),
    (
      'What payment methods are accepted on VakilforYou?',
      'Payments are processed securely through Razorpay, supporting UPI, Debit & Credit Cards, Net Banking, and supported wallets. A booking is confirmed only after server-side payment verification.',
      5
    )
) AS v(question, answer, display_order)
WHERE NOT EXISTS (
  SELECT 1 FROM public.faqs WHERE service_id IS NULL AND question = v.question
);
