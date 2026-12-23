-- VakilforYou Legal Services Platform
-- Migration 008: Idempotently ensure Constitutional Law and Company Law Matters exist in service_categories

INSERT INTO public.service_categories (
  name, slug, description, icon_name, category_type,
  common_issues, how_we_help, seo_title, seo_description,
  display_order, is_active
)
VALUES
  (
    'Constitutional Law',
    'constitutional-law',
    'Legal consultation for fundamental rights, Article 226 & 32 writ petitions, public law remedies, and judicial review.',
    'Gavel',
    'practice',
    '["Violation of fundamental rights","High Court Article 226 writ petitions","Supreme Court Article 32 remedies","Arbitrary state or regulatory action"]'::jsonb,
    '["Evaluation of writ maintainability and jurisdiction","Drafting chronological constitutional grounds","Guidance on urgent interim stay applications"]'::jsonb,
    'Constitutional Law & Writ Lawyers | VakilforYou',
    'Consult constitutional law advocates on VakilforYou for writ petitions, fundamental rights enforcement, and public law remedies.',
    19,
    true
  ),
  (
    'Company Law Matters',
    'company-law-matters',
    'Companies Act compliance, board & shareholder disputes, ROC filings, director liabilities, and NCLT advisory.',
    'Briefcase',
    'practice',
    '["ROC notices and statutory compliance","Director appointment, removal, and liability","Shareholder oppression and mismanagement","Private Limited & LLP governance"]'::jsonb,
    '["Audit of Companies Act filings and board resolutions","Drafting replies to ROC and statutory authorities","Strategic counsel for NCLT and corporate disputes"]'::jsonb,
    'Company Law Matters & ROC Lawyers | VakilforYou',
    'Get legal consultation on VakilforYou for Companies Act compliance, ROC notices, director disputes, and NCLT matters.',
    20,
    true
  )
ON CONFLICT (slug) DO NOTHING;
