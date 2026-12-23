export type LanguageCode =
  | "en"
  | "ta"
  | "hi"
  | "te"
  | "ml"
  | "kn"
  | "bn"
  | "mr";

export interface LanguageOption {
  code: LanguageCode;
  englishName: string;
  nativeName: string;
  regionHint: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: "en", englishName: "English", nativeName: "English", regionHint: "Default • Pan-India" },
  { code: "ta", englishName: "Tamil", nativeName: "தமிழ்", regionHint: "Tamil Nadu & Puducherry" },
  { code: "hi", englishName: "Hindi", nativeName: "हिन्दी", regionHint: "North & Central India" },
  { code: "te", englishName: "Telugu", nativeName: "తెలుగు", regionHint: "Andhra Pradesh & Telangana" },
  { code: "ml", englishName: "Malayalam", nativeName: "മലയാളം", regionHint: "Kerala & Lakshadweep" },
  { code: "kn", englishName: "Kannada", nativeName: "ಕನ್ನಡ", regionHint: "Karnataka" },
  { code: "bn", englishName: "Bengali", nativeName: "বাংলা", regionHint: "West Bengal & Tripura" },
  { code: "mr", englishName: "Marathi", nativeName: "मराठी", regionHint: "Maharashtra & Goa" },
];

export interface TranslationDictionary {
  nav: {
    home: string;
    about: string;
    services: string;
    howWeWork: string;
    legalGuide: string;
    associates: string;
    register: string;
    contact: string;
    talkToLawyer: string;
    callNow: string;
    whatsapp: string;
    login: string;
    myAccount: string;
    language: string;
    appointments: string;
    lookingForAdvocate: string;
    advocateRegistration: string;
    juniorAdvocate: string;
    lawStudent: string;
    freeLegalAid: string;
    legalNotice: string;
    legalOpinion: string;
    workFromHome: string;
    importantLinks: string;
  };
  hero: {
    badge: string;
    mainHeading: string;
    subHeading: string;
    searchPlaceholder: string;
    findLawyerBtn: string;
    talkToLawyerBtn: string;
    bookAppointmentBtn: string;
    freeAidLink: string;
    popularLabel: string;
  };
  sections: {
    aboutBadge: string;
    aboutTitle: string;
    howWeHelpBadge: string;
    howWeHelpTitle: string;
    servicesBadge: string;
    servicesTitle: string;
    lookingAdvocateBadge: string;
    lookingAdvocateTitle: string;
    lookingAdvocateDesc: string;
    registerAdvocateBadge: string;
    registerAdvocateTitle: string;
    registerAdvocateDesc: string;
    juniorAdvocateBadge: string;
    juniorAdvocateTitle: string;
    juniorAdvocateDesc: string;
    lawStudentBadge: string;
    lawStudentTitle: string;
    lawStudentDesc: string;
    associatesBadge: string;
    associatesTitle: string;
    associatesDesc: string;
    specializeBadge: string;
    specializeTitle: string;
    freeLegalAidBadge: string;
    freeLegalAidTitle: string;
    freeLegalAidDesc: string;
    legalNoticeBadge: string;
    legalNoticeTitle: string;
    legalNoticeDesc: string;
    legalOpinionBadge: string;
    legalOpinionTitle: string;
    legalOpinionDesc: string;
    wfhBadge: string;
    wfhTitle: string;
    wfhDesc: string;
    importantLinksBadge: string;
    importantLinksTitle: string;
    importantLinksDesc: string;
    faqBadge: string;
    faqTitle: string;
    contactBadge: string;
    contactTitle: string;
  };
  common: {
    submit: string;
    submitting: string;
    next: string;
    back: string;
    viewAll: string;
    learnMore: string;
    confidentialNotice: string;
    requiredField: string;
    successTitle: string;
    referenceId: string;
    officeAddressLabel: string;
    phoneLabel: string;
    emailLabel: string;
    chooseLanguageTitle: string;
    chooseLanguageSubtitle: string;
    continueBtn: string;
  };
  forms: {
    fullName: string;
    age: string;
    gender: string;
    mobile: string;
    email: string;
    district: string;
    taluk: string;
    policeStation: string;
    nearbyCourt: string;
    nearbyLandmark: string;
    problemType: string;
    problemDescription: string;
    opponentDistrict: string;
    opponentTaluk: string;
    uploadDocs: string;
    uploadPhotos: string;
    voiceMessage: string;
    selectDate: string;
    selectSlot: string;
    confirmAppointment: string;
  };
}

const EN: TranslationDictionary = {
  nav: {
    home: "Home",
    about: "About Us",
    services: "Legal Services",
    howWeWork: "How We Work",
    legalGuide: "Legal Guide",
    associates: "Our Associates",
    register: "Register",
    contact: "Contact",
    talkToLawyer: "Talk to a Lawyer",
    callNow: "Call Now",
    whatsapp: "WhatsApp",
    login: "Login",
    myAccount: "My Account",
    language: "Language",
    appointments: "Book Appointment",
    lookingForAdvocate: "Looking for an Advocate",
    advocateRegistration: "Advocate Registration",
    juniorAdvocate: "Junior Advocate",
    lawStudent: "Law Student",
    freeLegalAid: "Free Legal Aid",
    legalNotice: "Legal Notice",
    legalOpinion: "Legal Opinion",
    workFromHome: "Work From Home",
    importantLinks: "Important Links",
  },
  hero: {
    badge: "Your Trusted Legal Companion Across India",
    mainHeading: "ALL PROBLEMS, ONE SOLUTION – VAKIL FOR YOU",
    subHeading: "Your Unpaid Personal Assistant for All Your Difficult Times.",
    searchPlaceholder: "Search your legal issue (e.g. Property, FIR, Divorce, Bail, Cheque)...",
    findLawyerBtn: "Find Legal Help",
    talkToLawyerBtn: "Talk to a Lawyer",
    bookAppointmentBtn: "Book Calendar Appointment",
    freeAidLink: "Need Free Legal Aid?",
    popularLabel: "Common Searches:",
  },
  sections: {
    aboutBadge: "About Vakil For You",
    aboutTitle: "Who We Are & Why We Stand With You",
    howWeHelpBadge: "How We Help You",
    howWeHelpTitle: "Structured Guidance From First Call To Resolution",
    servicesBadge: "Legal Services",
    servicesTitle: "Comprehensive Practice Areas & Legal Support",
    lookingAdvocateBadge: "Client Legal Enquiry",
    lookingAdvocateTitle: "Looking for an Advocate?",
    lookingAdvocateDesc:
      "Share your district, nearby police station, court jurisdiction, documents, and voice note confidentially so our team can assist you properly.",
    registerAdvocateBadge: "Advocate Empanelment",
    registerAdvocateTitle: "Register as an Advocate",
    registerAdvocateDesc:
      "Join VakilforYou's empanelled network of legal professionals and optionally volunteer for Free Legal Aid matters.",
    juniorAdvocateBadge: "Junior Advocate Portal",
    juniorAdvocateTitle: "Junior Advocate Resources & Formats",
    juniorAdvocateDesc:
      "Access Vakalat formats, Original Suit drafts, Criminal & Bail petitions, case judgments, and register for chamber mentorship.",
    lawStudentBadge: "Law Student Program",
    lawStudentTitle: "Law Student Internships & Enrolment Assistance",
    lawStudentDesc:
      "Apply for Advocate Office Internships, Judge Chamber Internships, and Bar Council enrolment guidance.",
    associatesBadge: "Our Associates",
    associatesTitle: "Verified Advocates & Legal Associates",
    associatesDesc:
      "Meet empanelled and verified legal professionals committed to ethical guidance and practical representation.",
    specializeBadge: "Areas We Specialize In",
    specializeTitle: "From Trial Courts to High Court & Supreme Court",
    freeLegalAidBadge: "Pro Bono & Welfare Support",
    freeLegalAidTitle: "Free Legal Aid Assistance",
    freeLegalAidDesc:
      "Eligible citizens facing financial hardship can submit a confidential legal aid request with supporting income proof.",
    legalNoticeBadge: "Legal Notice Assistance",
    legalNoticeTitle: "Draft & Dispatch Formal Legal Notices",
    legalNoticeDesc:
      "Submit your dispute details and opposite party particulars. Sponsored free notice assistance may be considered for eligible applicants.",
    legalOpinionBadge: "Property Verification",
    legalOpinionTitle: "Property Legal Opinion",
    legalOpinionDesc:
      "Submit Document Number, Survey Number, Patta Number, EC Number, and property papers for structured legal scrutiny.",
    wfhBadge: "Career & Remote Roles",
    wfhTitle: "Work From Home Opportunities",
    wfhDesc:
      "Explore telecalling, legal coordination, and remote office assistance roles with VakilforYou.",
    importantLinksBadge: "Official Citizen Directory",
    importantLinksTitle: "Important Government, Police & Court Links",
    importantLinksDesc:
      "Quick access to verified Police portals, Revenue officials, District/High/Supreme Courts, Case Status, RTI, and Law Admissions.",
    faqBadge: "Frequently Asked Questions",
    faqTitle: "Clear Answers Before You Reach Out",
    contactBadge: "Contact Us",
    contactTitle: "Reach VakilforYou Directly",
  },
  common: {
    submit: "Submit Application",
    submitting: "Submitting...",
    next: "Continue",
    back: "Back",
    viewAll: "View All",
    learnMore: "Explore Section",
    confidentialNotice:
      "Strict Confidentiality: All personal details, documents, photographs, and voice recordings are stored privately and accessed only by authorized legal administrators.",
    requiredField: "Required",
    successTitle: "Submitted Successfully",
    referenceId: "Reference ID",
    officeAddressLabel: "Office Address",
    phoneLabel: "Call / WhatsApp",
    emailLabel: "Email",
    chooseLanguageTitle: "Choose Your Preferred Language",
    chooseLanguageSubtitle:
      "Select a language to customize navigation, legal service guides, and forms across VakilforYou.",
    continueBtn: "Continue to VakilforYou",
  },
  forms: {
    fullName: "Full Name",
    age: "Age",
    gender: "Gender",
    mobile: "Mobile Number",
    email: "Email Address",
    district: "District",
    taluk: "Taluk",
    policeStation: "Police Station",
    nearbyCourt: "Nearby Court",
    nearbyLandmark: "Nearby Landmark",
    problemType: "Legal Problem Type",
    problemDescription: "Detailed Problem Description",
    opponentDistrict: "Opponent District",
    opponentTaluk: "Opponent Taluk",
    uploadDocs: "Upload Case Documents (PDF / Image)",
    uploadPhotos: "Upload Photographs",
    voiceMessage: "Record or Upload Voice Message",
    selectDate: "Select Available Date",
    selectSlot: "Select Available Time Slot",
    confirmAppointment: "Confirm Appointment",
  },
};

const TA: TranslationDictionary = {
  ...EN,
  nav: {
    ...EN.nav,
    home: "முகப்பு",
    about: "எங்களை பற்றி",
    services: "சட்ட சேவைகள்",
    howWeWork: "செயல்முறை",
    legalGuide: "சட்ட வழிகாட்டி",
    associates: "எங்கள் வழக்கறிஞர்கள்",
    register: "பதிவு செய்ய",
    contact: "தொடர்புக்கு",
    talkToLawyer: "வழக்கறிஞருடன் பேச",
    callNow: "அழைக்க",
    whatsapp: "வாட்ஸ்அப்",
    login: "உள்நுழைக",
    myAccount: "என் கணக்கு",
    language: "மொழி",
    appointments: "நேரம் ஒதுக்க",
    lookingForAdvocate: "வழக்கறிஞர் தேடுகிறீர்களா",
    advocateRegistration: "வழக்கறிஞர் பதிவு",
    juniorAdvocate: "இளநிலை வழக்கறிஞர்",
    lawStudent: "சட்ட மாணவர்",
    freeLegalAid: "இலவச சட்ட உதவி",
    legalNotice: "சட்ட அறிவிப்பு (Notice)",
    legalOpinion: "சட்ட கருத்து (Opinion)",
    workFromHome: "வீட்டிலிருந்தே வேலை",
    importantLinks: "முக்கிய இணைப்புகள்",
  },
  hero: {
    ...EN.hero,
    badge: "உங்கள் நம்பிக்கைக்குரிய சட்டத் துணைவன்",
    mainHeading: "ALL PROBLEMS, ONE SOLUTION – VAKIL FOR YOU",
    subHeading: "Your Unpaid Personal Assistant for All Your Difficult Times.",
    searchPlaceholder: "உங்கள் சட்டப் பிரச்சனையைத் தேடுங்கள் (சொத்து, FIR, விவாகரத்து, பிணை)...",
    findLawyerBtn: "சட்ட உதவி தேடுக",
    talkToLawyerBtn: "வழக்கறிஞருடன் பேச",
    bookAppointmentBtn: "நேரம் முன்பதிவு செய்க",
    freeAidLink: "இலவச சட்ட உதவி தேவையா?",
    popularLabel: "முக்கிய தேடல்கள்:",
  },
  common: {
    ...EN.common,
    submit: "சமர்ப்பிக்கவும்",
    submitting: "சமர்ப்பிக்கப்படுகிறது...",
    next: "தொடரவும்",
    back: "பின்செல்ல",
    viewAll: "அனைத்தையும் காண்க",
    chooseLanguageTitle: "உங்கள் விருப்ப மொழியைத் தேர்ந்தெடுக்கவும்",
    chooseLanguageSubtitle: "வக்கீல் ஃபார் யூ இணையதளத்தை உங்கள் மொழியில் பயன்படுத்த மொழியைத் தேர்வுசெய்யவும்.",
    continueBtn: "தொடரவும்",
  },
};

const HI: TranslationDictionary = {
  ...EN,
  nav: {
    ...EN.nav,
    home: "होम",
    about: "हमारे बारे में",
    services: "कानूनी सेवाएं",
    howWeWork: "कार्यप्रणाली",
    legalGuide: "कानूनी मार्गदर्शिका",
    associates: "हमारे सहयोगी अधिवक्ता",
    register: "पंजीकरण",
    contact: "संपर्क करें",
    talkToLawyer: "वकील से बात करें",
    callNow: "कॉल करें",
    whatsapp: "व्हाट्सएप",
    login: "लॉगिन",
    myAccount: "मेरा खाता",
    language: "भाषा",
    appointments: "अपॉइंटमेंट बुक करें",
    lookingForAdvocate: "वकील की तलाश",
    advocateRegistration: "अधिवक्ता पंजीकरण",
    juniorAdvocate: "जूनियर एडवोकेट",
    lawStudent: "लॉ स्टूडेंट",
    freeLegalAid: "निःशुल्क कानूनी सहायता",
    legalNotice: "कानूनी नोटिस",
    legalOpinion: "प्रॉपर्टी लीगल ओपिनियन",
    workFromHome: "वर्क फ्रॉम होम",
    importantLinks: "महत्वपूर्ण लिंक",
  },
  hero: {
    ...EN.hero,
    badge: "भारत भर में आपका विश्वसनीय कानूनी साथी",
    mainHeading: "ALL PROBLEMS, ONE SOLUTION – VAKIL FOR YOU",
    subHeading: "Your Unpaid Personal Assistant for All Your Difficult Times.",
    searchPlaceholder: "अपनी कानूनी समस्या खोजें (संपत्ति, FIR, तलाक, जमानत, चेक बाउंस)...",
    findLawyerBtn: "कानूनी मदद खोजें",
    talkToLawyerBtn: "वकील से बात करें",
    bookAppointmentBtn: "कैलेंडर अपॉइंटमेंट बुक करें",
    freeAidLink: "क्या आपको निःशुल्क कानूनी सहायता चाहिए?",
    popularLabel: "प्रमुख खोजें:",
  },
  common: {
    ...EN.common,
    submit: "आवेदन जमा करें",
    submitting: "जमा किया जा रहा है...",
    next: "आगे बढ़ें",
    back: "पीछे",
    viewAll: "सभी देखें",
    chooseLanguageTitle: "अपनी पसंदीदा भाषा चुनें",
    chooseLanguageSubtitle: "VakilforYou पर नेविगेशन और फॉर्म अपनी भाषा में देखने के लिए चुनें।",
    continueBtn: "आगे बढ़ें",
  },
};

const TE: TranslationDictionary = {
  ...EN,
  nav: {
    ...EN.nav,
    home: "హోమ్",
    about: "మా గురించి",
    services: "న్యాయ సేవలు",
    howWeWork: "పనితీరు",
    legalGuide: "న్యాయ మార్గదర్శి",
    associates: "మా అసోసియేట్స్",
    register: "నమోదు",
    contact: "సంప్రదించండి",
    talkToLawyer: "న్యాయవాదితో మాట్లాడండి",
    callNow: "కాల్ చేయండి",
    whatsapp: "వాట్సాప్",
    login: "లాగిన్",
    language: "భాష",
    appointments: "అపాయింట్‌మెంట్ బుక్",
    freeLegalAid: "ఉచిత న్యాయ సహాయం",
  },
  hero: {
    ...EN.hero,
    findLawyerBtn: "న్యాయ సహాయం కనుగొనండి",
    talkToLawyerBtn: "న్యాయవాదితో మాట్లాడండి",
    bookAppointmentBtn: "అపాయింట్‌మెంట్ బుక్ చేయండి",
  },
  common: {
    ...EN.common,
    submit: "దరఖాస్తు సమర్పించండి",
    chooseLanguageTitle: "మీ భాషను ఎంచుకోండి",
    continueBtn: "కొనసాగండి",
  },
};

const ML: TranslationDictionary = {
  ...EN,
  nav: {
    ...EN.nav,
    home: "ഹോം",
    about: "ഞങ്ങളെ കുറിച്ച്",
    services: "നിയമ സേവനങ്ങൾ",
    howWeWork: "പ്രവർത്തന രീതി",
    legalGuide: "നിയമ സഹായി",
    associates: "ഞങ്ങളുടെ അഭിഭാഷകർ",
    register: "രജിസ്റ്റർ",
    contact: "ബന്ധപ്പെടുക",
    talkToLawyer: "അഭിഭാഷകനോട് സംസാരിക്കുക",
    callNow: "വിളിക്കുക",
    whatsapp: "വാട്ട്‌സ്ആപ്പ്",
    login: "ലോഗിൻ",
    language: "ഭാഷ",
    appointments: "അപ്പോയിന്റ്മെന്റ് ബുക്ക്",
    freeLegalAid: "സൗജന്യ നിയമ സഹായം",
  },
  hero: {
    ...EN.hero,
    findLawyerBtn: "നിയമ സഹായം കണ്ടെത്തുക",
    talkToLawyerBtn: "അഭിഭാഷകനോട് സംസാരിക്കുക",
    bookAppointmentBtn: "അപ്പോയിന്റ്മെന്റ് ബുക്ക് ചെയ്യുക",
  },
  common: {
    ...EN.common,
    submit: "സമർപ്പിക്കുക",
    chooseLanguageTitle: "നിങ്ങളുടെ ഭാഷ തിരഞ്ഞെടുക്കുക",
    continueBtn: "തുടരുക",
  },
};

const KN: TranslationDictionary = {
  ...EN,
  nav: {
    ...EN.nav,
    home: "ಮುಖಪುಟ",
    about: "ನಮ್ಮ ಬಗ್ಗೆ",
    services: "ಕಾನೂನು ಸೇವೆಗಳು",
    howWeWork: "ನಮ್ಮ ಕಾರ್ಯವಿಧಾನ",
    legalGuide: "ಕಾನೂನು ಮಾರ್ಗದರ್ಶಿ",
    associates: "ನಮ್ಮ ವಕೀಲರು",
    register: "ನೋಂದಣಿ",
    contact: "ಸಂಪರ್ಕಿಸಿ",
    talkToLawyer: "ವಕೀಲರೊಂದಿಗೆ ಮಾತನಾಡಿ",
    callNow: "ಕರೆ ಮಾಡಿ",
    whatsapp: "ವಾಟ್ಸಾಪ್",
    login: "ಲಾಗಿನ್",
    language: "ಭಾಷೆ",
    appointments: "ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಬುಕ್",
    freeLegalAid: "ಉಚಿತ ಕಾನೂನು ನೆರವು",
  },
  hero: {
    ...EN.hero,
    findLawyerBtn: "ಕಾನೂನು ನೆರವು ಹುಡುಕಿ",
    talkToLawyerBtn: "ವಕೀಲರೊಂದಿಗೆ ಮಾತನಾಡಿ",
    bookAppointmentBtn: "ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಬುಕ್ ಮಾಡಿ",
  },
  common: {
    ...EN.common,
    submit: "ಸಲ್ಲಿಸಿ",
    chooseLanguageTitle: "ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    continueBtn: "ಮುಂದುವರಿಯಿರಿ",
  },
};

const BN: TranslationDictionary = {
  ...EN,
  nav: {
    ...EN.nav,
    home: "হোম",
    about: "আমাদের সম্পর্কে",
    services: "আইনি সেবা",
    howWeWork: "কাজের পদ্ধতি",
    legalGuide: "আইনি গাইড",
    associates: "আমাদের সহযোগী",
    register: "নিবন্ধন",
    contact: "যোগাযোগ",
    talkToLawyer: "আইনজীবীর সাথে কথা বলুন",
    callNow: "কল করুন",
    whatsapp: "হোয়াটসঅ্যাপ",
    login: "লগইন",
    language: "ভাষা",
    appointments: "অ্যাপয়েন্টমেন্ট বুক",
    freeLegalAid: "বিনামূল্যে আইনি সহায়তা",
  },
  hero: {
    ...EN.hero,
    findLawyerBtn: "আইনি সহায়তা খুঁজুন",
    talkToLawyerBtn: "আইনজীবীর সাথে কথা বলুন",
    bookAppointmentBtn: "অ্যাপয়েন্টমেন্ট বুক করুন",
  },
  common: {
    ...EN.common,
    submit: "জমা দিন",
    chooseLanguageTitle: "আপনার পছন্দের ভাষা নির্বাচন করুন",
    continueBtn: "এগিয়ে যান",
  },
};

const MR: TranslationDictionary = {
  ...EN,
  nav: {
    ...EN.nav,
    home: "मुख्यपृष्ठ",
    about: "आमच्याबद्दल",
    services: "कायदेशीर सेवा",
    howWeWork: "कार्यपद्धती",
    legalGuide: "कायदेशीर मार्गदर्शक",
    associates: "आमचे सहकारी वकील",
    register: "नोंदणी",
    contact: "संपर्क",
    talkToLawyer: "वकिलांशी बोला",
    callNow: "कॉल करा",
    whatsapp: "व्हॉट्सअॅप",
    login: "लॉगिन",
    language: "भाषा",
    appointments: "अपॉइंटमेंट बुक करा",
    freeLegalAid: "मोफत कायदेशीर मदत",
  },
  hero: {
    ...EN.hero,
    findLawyerBtn: "कायदेशीर मदत शोधा",
    talkToLawyerBtn: "वकिलांशी बोला",
    bookAppointmentBtn: "अपॉइंटमेंट बुक करा",
  },
  common: {
    ...EN.common,
    submit: "अर्ज सबमिट करा",
    chooseLanguageTitle: "तुमची पसंतीची भाषा निवडा",
    continueBtn: "पुढे जा",
  },
};

export const TRANSLATIONS: Record<LanguageCode, TranslationDictionary> = {
  en: EN,
  ta: TA,
  hi: HI,
  te: TE,
  ml: ML,
  kn: KN,
  bn: BN,
  mr: MR,
};

export function isValidLanguage(value: string | undefined | null): value is LanguageCode {
  return SUPPORTED_LANGUAGES.some((l) => l.code === value);
}
