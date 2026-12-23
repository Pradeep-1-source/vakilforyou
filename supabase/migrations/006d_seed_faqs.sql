-- =========================================================================
-- PART 2: GENERAL HOMEPAGE FAQS (ALL 9 CORE TOPICS)
-- =========================================================================
INSERT INTO public.faqs (category_id, service_id, question, answer, display_order, is_active)
SELECT NULL, NULL, v.question, v.answer, v.display_order, true
FROM (
  VALUES
    (
      'What is an online lawyer consultation on VakilforYou?',
      'An online lawyer consultation connects you directly with an experienced legal professional via phone or video call to discuss your legal problem, evaluate documents, understand your rights, and plan clear next steps without visiting a physical office.',
      1
    ),
    (
      'How do I book a lawyer consultation on VakilforYou?',
      'Select your legal category and specific legal problem, enter your contact details, location, and preferred language, optionally choose an available lawyer, review the consultation fee, and complete secure payment via Razorpay to receive your instant Booking ID.',
      2
    ),
    (
      'What kind of online legal assistance is available?',
      'VakilforYou covers 18 major legal areas-including Property, Criminal, Civil, Family, Divorce, Corporate, Cyber Crime, Intellectual Property, Labour & Employment, Administrative, Tax, Consumer Protection, Environmental, Immigration, Insurance, Startup, Business, and NRI Legal Services-alongside High Court, Supreme Court, NCLT, SLP, POCSO, and Writ specialists.',
      3
    ),
    (
      'Can I choose a specific lawyer or let VakilforYou assign one?',
      'Both options are available. During booking you can select a specific published lawyer profile based on specialization, experience, languages, and consultation fee, or choose automatic assignment so our team matches you with an available legal professional suited to your matter.',
      4
    ),
    (
      'What happens during the consultation process?',
      'At your scheduled time, the assigned legal professional reviews the facts you submitted, answers your questions, explains applicable Indian laws and timelines, and recommends practical remedies-whether pre-litigation notices, negotiation, or court filings.',
      5
    ),
    (
      'How do payments work and is pricing transparent?',
      'Consultation fees are displayed transparently before checkout. Payments are processed securely through Razorpay (supporting UPI, Credit/Debit Cards, and Net Banking), and a booking is confirmed only after server-side signature verification.',
      6
    ),
    (
      'Are my personal details and legal issue kept confidential?',
      'Yes. Client phone numbers, emails, and legal problem descriptions are stored privately with strict access controls and are never exposed publicly. Only authorized coordinators and your assigned legal professional review your case details.',
      7
    ),
    (
      'Can I consult a lawyer in my preferred regional language?',
      'Yes. During booking you can specify your preferred language-such as English, Hindi, Marathi, Tamil, Telugu, Kannada, Bengali, Gujarati, Punjabi, or Malayalam-so you can discuss your legal issue comfortably.',
      8
    )
) AS v(question, answer, display_order)
WHERE NOT EXISTS (
  SELECT 1 FROM public.faqs WHERE category_id IS NULL AND service_id IS NULL AND question = v.question
);

-- =========================================================================
-- PART 3: CATEGORY FAQS FOR ALL 18 MAIN CATEGORIES + KEY SPECIALIST CATEGORIES
-- =========================================================================
INSERT INTO public.faqs (category_id, service_id, question, answer, display_order, is_active)
SELECT c.id, NULL, v.question, v.answer, v.display_order, true
FROM (
  VALUES
    ('property-law', 'What documents should I keep ready for a property law consultation?', 'Keep copies of your sale deed, allotment letter or Builder-Buyer Agreement, encumbrance certificate, mutation extract, tax receipts, and any legal notices or builder emails ready for review.', 1),
    ('property-law', 'Can I consult a property lawyer before buying a flat or plot?', 'Yes. A pre-purchase title verification consultation helps identify pending litigation, bank mortgages, or missing title links before you commit substantial funds.', 2),

    ('criminal-law', 'Can I seek anticipatory bail consultation before an FIR is registered?', 'Yes. If you receive a police call or apprehend arrest in a disputed complaint, a criminal lawyer can advise on pre-arrest protections and notice compliance.', 1),
    ('criminal-law', 'Can a settled or civil-nature FIR be quashed?', 'In appropriate cases where the dispute is predominantly civil or amicably settled between parties, a petition may be filed before the High Court for quashing.', 2),

    ('civil-law', 'What is the difference between a summary suit and an ordinary money recovery suit?', 'Summary suits under Order XXXVII CPC apply to written contracts, bills, or cheques and follow a faster procedure where the defendant must seek leave to defend.', 1),
    ('civil-law', 'How quickly can a temporary civil injunction be sought?', 'In urgent matters involving imminent dispossession or asset transfer, an injunction application can be moved alongside the civil suit with supporting documentary proof.', 2),

    ('family-law', 'How do Indian courts decide child custody?', 'Courts focus primarily on the welfare and best interests of the child, evaluating stability, schooling, emotional bond, and caregiving capacity.', 1),
    ('family-law', 'Can family property disputes be resolved without prolonged court trials?', 'Yes. Mediation and registered Family Settlement Deeds often resolve inheritance and partition conflicts faster and with lower legal cost.', 2),

    ('divorce-law', 'How long does a mutual consent divorce take in India?', 'Mutual consent divorce involves a first and second motion; in qualifying cases where reconciliation is impossible, courts may consider waiving the 6-month cooling-off period.', 1),
    ('divorce-law', 'Can an NRI pursue mutual divorce without frequent travel to India?', 'Yes, subject to court approval, spouses residing abroad may be represented through a valid Power of Attorney and appear via video conferencing where permitted.', 2),

    ('corporate-law', 'When should a company consult a corporate lawyer for shareholder disputes?', 'Early legal advice is vital at the first sign of board deadlock, share transfer conflict, or minority oppression under Sections 241–242 of the Companies Act.', 1),
    ('corporate-law', 'Why is commercial contract vetting important before signing?', 'Contract vetting spots uncapped indemnities, unfavourable jurisdiction, IP ownership transfer, and auto-renewal traps before your company assumes liability.', 2),

    ('cyber-crime', 'What should I do immediately after UPI or online banking fraud?', 'Report the transaction immediately on 1930 or cybercrime.gov.in, notify your bank in writing with UTR details, and consult a cyber crime lawyer for lien and recovery steps.', 1),
    ('cyber-crime', 'Can a frozen bank account due to a cyber lien be unfrozen?', 'Yes. By identifying the originating cyber complaint, submitting legitimate transaction proof, and seeking a Cyber Cell NOC or Magistrate release order, accounts can be unfrozen.', 2),

    ('intellectual-property', 'What happens if the Trademark Registry raises an objection?', 'An examination report under Section 9 or 11 requires a timely legal reply within 30 days citing distinctiveness, prior adoption, or dissimilarities to prevent abandonment.', 1),
    ('intellectual-property', 'Do I need registration before sending an IP infringement notice?', 'While registered trademarks provide stronger statutory rights, prior users of a brand or original copyright owners can also enforce rights through passing-off and infringement notices.', 2),

    ('labour-employment', 'Are non-compete clauses after leaving a job enforceable in India?', 'Under Section 27 of the Indian Contract Act, post-termination restraints on livelihood are generally restricted, though confidentiality and non-solicitation obligations are evaluated closely.', 1),
    ('labour-employment', 'What can I do if my employer withholds salary or full-and-final settlement?', 'You can issue an advocate demand notice and pursue statutory remedies before the Labour Commissioner, Controlling Authority (for gratuity), or Civil Court.', 2),

    ('administrative-law', 'Where are Central Government employee service disputes filed?', 'Most Central Government service matters fall under the jurisdiction of the Central Administrative Tribunal (CAT), followed by writ review before the High Court.', 1),
    ('administrative-law', 'Can an arbitrary public tender rejection or blacklisting be challenged?', 'Yes. Arbitrary disqualification or blacklisting without a proper show-cause notice and hearing can be challenged through High Court writ petitions.', 2),

    ('tax-law', 'What should I check first upon receiving an Income Tax or GST notice?', 'Verify the section invoked, statutory limitation period, DIN/portal authenticity, and exact response due date before filing any factual reply.', 1),
    ('tax-law', 'Can I appeal a GST or Income Tax assessment order?', 'Yes. Statutory appeals lie before CIT(A)/ITAT for income tax and the Appellate Authority/Tribunal for GST within prescribed limitation timelines.', 2),

    ('consumer-protection', 'Do I need a lawyer to file a consumer complaint?', 'While consumers can file on E-Jagriti themselves, consulting a consumer lawyer ensures accurate jurisdiction, legal notice compliance, and stronger compensation pleadings.', 1),
    ('consumer-protection', 'What relief can a Consumer Commission grant?', 'Consumer Commissions can order replacement, full refund with interest, removal of service defects, and compensation for harassment and litigation costs.', 2),

    ('environmental-law', 'How should a business respond to a Pollution Control Board show-cause notice?', 'Audit the alleged violation immediately, compile compliance certificates and monitoring reports, and file a timely legal reply to prevent closure or heavy compensation.', 1),
    ('environmental-law', 'What matters can be taken to the National Green Tribunal (NGT)?', 'The NGT handles substantial environmental questions and statutory appeals under the Water, Air, Environment Protection, and Forest Conservation Acts.', 2),

    ('immigration-law', 'Can a visa refusal be challenged or re-applied?', 'Depending on the destination country and refusal ground, you can submit a stronger re-application addressing specific evidentiary gaps or pursue administrative review where available.', 1),
    ('immigration-law', 'How can foreign nationals resolve FRRO overstay or exit permit delays?', 'Prompt representation before the FRRO with valid medical, flight, or legal explanations helps regularize status and obtain an exit permit.', 2),

    ('insurance-law', 'What options exist if my health or life insurance claim is rejected?', 'You can escalate to the insurer''s Grievance Redressal Officer and then approach the Insurance Ombudsman or Consumer Commission with medical and policy records.', 1),
    ('insurance-law', 'Can claim rejection for an undisclosed pre-existing condition be contested?', 'Yes, particularly when the alleged condition is unrelated to the hospitalization or beyond statutory look-back and moratorium periods.', 2),

    ('startup-law', 'When should founders sign a Founders Agreement?', 'Ideally before incorporation or fundraising, clearly defining equity vesting, cliff periods, roles, IP assignment, and exit buyout terms.', 1),
    ('startup-law', 'Why should startups review investor term sheets with a lawyer?', 'Term sheets set key economic and control terms-including liquidation preference, anti-dilution, and veto rights-that govern the final investment agreements.', 2),

    ('business-law', 'How does the MSMED Act help small businesses recover unpaid invoices?', 'Registered micro and small enterprises can claim delayed payment recovery plus statutory compound interest through MSEFC conciliation and arbitration.', 1),
    ('business-law', 'What is the advantage of a customized vendor or client contract?', 'Tailored contracts eliminate vague payment terms, cap liability exposure, safeguard intellectual property, and specify fast dispute resolution.', 2),

    ('nri-legal-services', 'Can an NRI pursue property or succession cases in India without travelling?', 'Yes. By executing a properly attested Power of Attorney and coordinating via online consultations, NRIs can manage most civil, property, and succession steps remotely.', 1),
    ('nri-legal-services', 'How is an overseas Power of Attorney made valid in India?', 'A PoA signed abroad must be notarized and attested by the Indian Embassy/Consulate (or apostilled where applicable) and adjudicated in India within the statutory timeframe.', 2),

    ('high-court-lawyers', 'When should I approach a High Court lawyer?', 'Approach a High Court advocate for Article 226 writ petitions, anticipatory/regular bail after Sessions rejection, FIR quashing, and civil or criminal appeals.', 1),
    ('supreme-court-lawyers', 'What is the usual time limit for filing a Special Leave Petition (SLP)?', 'The standard limitation period for filing an SLP under Article 136 is generally 90 days from the date of the High Court judgment, subject to exclusions and condonation rules.', 1),
    ('nclt-lawyers', 'What is a Section 8 demand notice under the IBC?', 'Before an operational creditor files an insolvency petition at NCLT, a statutory 10-day demand notice under Section 8 IBC must be served on the corporate debtor.', 1),
    ('female-lawyers', 'Can I specifically request a female lawyer during booking?', 'Yes. You can browse Female Lawyers or select a female advocate profile directly during Step 4 of the consultation booking process.', 1),
    ('special-leave-petition', 'Does the Supreme Court admit every Special Leave Petition?', 'No. Article 136 relief is discretionary and typically entertained where a substantial question of law or grave miscarriage of justice is shown.', 1),
    ('pocso-lawyers', 'Are POCSO proceedings kept confidential?', 'Yes. The POCSO Act mandates strict identity protection and child-friendly Special Court procedures throughout investigation and trial.', 1),
    ('writ-petition-lawyers', 'What is the difference between Article 226 and Article 32 writ petitions?', 'Article 226 empowers High Courts to issue writs for fundamental as well as other legal rights, whereas Article 32 allows direct approach to the Supreme Court for fundamental rights.', 1)
) AS v(cat_slug, question, answer, display_order)
JOIN public.service_categories c ON c.slug = v.cat_slug
WHERE NOT EXISTS (
  SELECT 1 FROM public.faqs f WHERE f.category_id = c.id AND f.question = v.question
);
