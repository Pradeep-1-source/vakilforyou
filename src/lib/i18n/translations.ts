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
    loginAsClient: string;
    loginAsAdvocate: string;
    loginAsJuniorAdvocate: string;
    loginAsLawStudent: string;
    dashboard: string;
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
    legalSection: string;
    privacyPolicy: string;
    termsAndConditions: string;
    refundPolicy: string;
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
    servicesSubtitle: string;
    servicesSearchPlaceholder: string;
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
    sendEnquiryBtn: string;
  };
  footer: {
    platformPortals: string;
    assistanceServices: string;
    contactDetails: string;
    policiesAndLanguage: string;
    aboutBrand: string;
    findALawyer: string;
    onlineAppointment: string;
    talkToLawyer: string;
    ourAssociates: string;
    loginCreateAccount: string;
    joinAdvocate: string;
    juniorPortal: string;
    lawStudentPortal: string;
    freeLegalAid: string;
    legalNotice: string;
    legalOpinion: string;
    workFromHome: string;
    importantLinks: string;
    languageSelection: string;
    privacyPolicy: string;
    termsAndConditions: string;
    refundPolicy: string;
    rightsReserved: string;
  };
  auth: {
    welcomeBack: string;
    signInSubtitle: string;
    emailAddress: string;
    password: string;
    forgotPassword: string;
    signInBtn: string;
    createAccountBtn: string;
    resetPasswordTitle: string;
    sendResetLink: string;
    needInstantConsultation: string;
  };
  disclaimer: {
    agreeContinue: string;
    closeNotice: string;
  };
}

const EN: TranslationDictionary = {
  nav: {
    home: "Home",
    about: "About Us",
    services: "Legal Services",
    howWeWork: "How We Work",
    legalGuide: "Site Blueprint",
    associates: "Our Associates",
    register: "Register",
    contact: "Contact",
    talkToLawyer: "Talk to a Lawyer",
    callNow: "Call Now",
    whatsapp: "WhatsApp",
    login: "Login",
    loginAsClient: "Login as Client",
    loginAsAdvocate: "Login as Advocate",
    loginAsJuniorAdvocate: "Login as Junior Advocate",
    loginAsLawStudent: "Login as Law Student",
    dashboard: "Dashboard",
    myAccount: "My Account",
    language: "Language",
    appointments: "Book Appointment",
    lookingForAdvocate: "Find a Lawyer",
    advocateRegistration: "Advocate Registration",
    juniorAdvocate: "Junior Advocate",
    lawStudent: "Law Student",
    freeLegalAid: "Free Legal Aid",
    legalNotice: "Legal Notice",
    legalOpinion: "Legal Opinion",
    workFromHome: "Work From Home",
    importantLinks: "Important Links",
    legalSection: "Legal",
    privacyPolicy: "Privacy Policy",
    termsAndConditions: "Terms & Conditions",
    refundPolicy: "Refund Policy",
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
    servicesBadge: "Comprehensive Legal Coverage",
    servicesTitle: "Popular Legal Services",
    servicesSubtitle:
      "Choose a legal category below to explore common legal problems, available lawyers, and consultation options.",
    servicesSearchPlaceholder: "Search legal services...",
    lookingAdvocateBadge: "Client Legal Enquiry",
    lookingAdvocateTitle: "Find a Lawyer",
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
    sendEnquiryBtn: "Send Legal Enquiry",
  },
  footer: {
    platformPortals: "Platform Portals",
    assistanceServices: "Assistance & Services",
    contactDetails: "Contact Details",
    policiesAndLanguage: "Policies & Language",
    aboutBrand: "About Vakil For You",
    findALawyer: "Find a Lawyer",
    onlineAppointment: "Online Appointment Booking",
    talkToLawyer: "Talk to a Lawyer",
    ourAssociates: "Our Associates",
    loginCreateAccount: "Login / Create Account",
    joinAdvocate: "Join as an Advocate",
    juniorPortal: "Junior Advocate Portal",
    lawStudentPortal: "Law Student Internships",
    freeLegalAid: "Free Legal Aid",
    legalNotice: "Legal Notice Assistance",
    legalOpinion: "Property Legal Opinion",
    workFromHome: "Work From Home",
    importantLinks: "Important Links",
    languageSelection: "Language Selection",
    privacyPolicy: "Privacy Policy",
    termsAndConditions: "Terms and Conditions",
    refundPolicy: "Refund Policy",
    rightsReserved: "All rights reserved.",
  },
  auth: {
    welcomeBack: "Welcome Back",
    signInSubtitle: "Sign in to access your VakilforYou dashboard",
    emailAddress: "Email Address",
    password: "Password",
    forgotPassword: "Forgot Password?",
    signInBtn: "Sign In",
    createAccountBtn: "Create Account",
    resetPasswordTitle: "Reset Password",
    sendResetLink: "Send Reset Link",
    needInstantConsultation: "Need instant consultation?",
  },
  disclaimer: {
    agreeContinue: "Agree & Continue",
    closeNotice: "Official Disclaimer",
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
    legalGuide: "தள வழிகாட்டி (Site Blueprint)",
    associates: "எங்கள் வழக்கறிஞர்கள்",
    register: "பதிவு செய்ய",
    contact: "தொடர்புக்கு",
    talkToLawyer: "வழக்கறிஞருடன் பேச",
    callNow: "அழைக்க",
    whatsapp: "வாட்ஸ்அப்",
    login: "உள்நுழைக",
    loginAsClient: "வாடிக்கையாளராக உள்நுழைக",
    loginAsAdvocate: "வழக்கறிஞராக உள்நுழைக",
    loginAsJuniorAdvocate: "இளநிலை வழக்கறிஞராக உள்நுழைக",
    loginAsLawStudent: "சட்ட மாணவராக உள்நுழைக",
    dashboard: "டாஷ்போர்டு",
    myAccount: "என் கணக்கு",
    language: "மொழி",
    appointments: "நேரம் ஒதுக்க",
    lookingForAdvocate: "வழக்கறிஞரைத் தேடுங்கள்",
    advocateRegistration: "வழக்கறிஞர் பதிவு",
    juniorAdvocate: "இளநிலை வழக்கறிஞர்",
    lawStudent: "சட்ட மாணவர்",
    freeLegalAid: "இலவச சட்ட உதவி",
    legalNotice: "சட்ட அறிவிப்பு (Notice)",
    legalOpinion: "சட்ட கருத்து (Opinion)",
    workFromHome: "வீட்டிலிருந்தே வேலை",
    importantLinks: "முக்கிய இணைப்புகள்",
    legalSection: "சட்டம் & கொள்கை",
    privacyPolicy: "தனியுரிமைக் கொள்கை",
    termsAndConditions: "விதிமுறைகள் & நிபந்தனைகள்",
    refundPolicy: "பணம் திரும்பப் பெறும் கொள்கை",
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
  sections: {
    ...EN.sections,
    aboutBadge: "வக்கீல் ஃபார் யூ பற்றி",
    aboutTitle: "நாங்கள் யார் & உங்களுடன் ஏன் நிற்கிறோம்",
    howWeHelpBadge: "நாங்கள் எவ்வாறு உதவுகிறோம்",
    howWeHelpTitle: "முதல் அழைப்பிலிருந்து தீர்வு வரை வழிகாட்டுதல்",
    servicesBadge: "முழுமையான சட்ட சேவைகள்",
    servicesTitle: "பிரபலமான சட்ட சேவைகள்",
    servicesSubtitle: "பொதுவான சட்டப் பிரச்சனைகள் மற்றும் ஆலோசனைகளைப் பெற கீழே உள்ள பிரிவைத் தேர்ந்தெடுக்கவும்.",
    servicesSearchPlaceholder: "சட்ட சேவைகளைத் தேடுங்கள்...",
    lookingAdvocateTitle: "வழக்கறிஞரைத் தேடுங்கள்",
    registerAdvocateTitle: "வழக்கறிஞராகப் பதிவு செய்யுங்கள்",
    associatesTitle: "அங்கீகரிக்கப்பட்ட வழக்கறிஞர்கள்",
    freeLegalAidTitle: "இலவச சட்ட உதவி",
    legalNoticeTitle: "சட்ட அறிவிப்பு உதவி",
    legalOpinionTitle: "சொத்து சட்டக் கருத்து",
    faqTitle: "அடிக்கடி கேட்கப்படும் கேள்விகள்",
    contactTitle: "நேரடியாகத் தொடர்பு கொள்ளுங்கள்",
  },
  common: {
    ...EN.common,
    submit: "சமர்ப்பிக்கவும்",
    submitting: "சமர்ப்பிக்கப்படுகிறது...",
    next: "தொடரவும்",
    back: "பின்செல்ல",
    viewAll: "அனைத்தையும் காண்க",
    learnMore: "மேலும் அறிக",
    chooseLanguageTitle: "உங்கள் விருப்ப மொழியைத் தேர்ந்தெடுக்கவும்",
    chooseLanguageSubtitle: "வக்கீல் ஃபார் யூ இணையதளத்தை உங்கள் மொழியில் பயன்படுத்த மொழியைத் தேர்வுசெய்யவும்.",
    continueBtn: "தொடரவும்",
  },
  forms: {
    ...EN.forms,
    fullName: "முழு பெயர்",
    mobile: "மொபைல் எண்",
    email: "மின்னஞ்சல்",
    problemType: "சட்டப் பிரச்சனை வகை",
    problemDescription: "பிரச்சனை விவரம்",
    uploadDocs: "ஆவணங்களைப் பதிவேற்றவும் (PDF / படம்)",
    voiceMessage: "குரல் செய்தியைப் பதிவு செய்யவும்",
    sendEnquiryBtn: "விசாரணை அனுப்பவும்",
  },
  footer: {
    ...EN.footer,
    platformPortals: "தளப் பிரிவுகள்",
    assistanceServices: "உதவி & சேவைகள்",
    contactDetails: "தொடர்பு விவரங்கள்",
    policiesAndLanguage: "கொள்கைகள் & மொழி",
    aboutBrand: "வக்கீல் ஃபார் யூ பற்றி",
    findALawyer: "வழக்கறிஞரைத் தேடுங்கள்",
    onlineAppointment: "ஆன்லைன் நேரம் முன்பதிவு",
    talkToLawyer: "வழக்கறிஞருடன் பேச",
    ourAssociates: "எங்கள் கூட்டாளர்கள்",
    loginCreateAccount: "உள்நுழைக / கணக்கு உருவாக்க",
    freeLegalAid: "இலவச சட்ட உதவி",
    importantLinks: "முக்கிய இணைப்புகள்",
    languageSelection: "மொழி தேர்வு",
    privacyPolicy: "தனியுரிமைக் கொள்கை",
    termsAndConditions: "விதிமுறைகள்",
    refundPolicy: "பணம் திரும்பப் பெறும் கொள்கை",
    rightsReserved: "அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.",
  },
  auth: {
    ...EN.auth,
    welcomeBack: "மீண்டும் வருக",
    emailAddress: "மின்னஞ்சல் முகவரி",
    password: "கடவுச்சொல்",
    forgotPassword: "கடவுச்சொல் மறந்துவிட்டதா?",
    signInBtn: "உள்நுழைக",
    createAccountBtn: "கணக்கு உருவாக்க",
  },
  disclaimer: {
    agreeContinue: "ஒப்புக்கொண்டு தொடரவும்",
    closeNotice: "அதிகாரப்பூர்வ அறிவிப்பு",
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
    legalGuide: "साइट ब्लूप्रिंट",
    associates: "हमारे सहयोगी अधिवक्ता",
    register: "पंजीकरण",
    contact: "संपर्क करें",
    talkToLawyer: "वकील से बात करें",
    callNow: "कॉल करें",
    whatsapp: "व्हाट्सएप",
    login: "लॉगिन",
    loginAsClient: "क्लाइंट के रूप में लॉगिन",
    loginAsAdvocate: "अधिवक्ता के रूप में लॉगिन",
    loginAsJuniorAdvocate: "जूनियर एडवोकेट लॉगिन",
    loginAsLawStudent: "लॉ स्टूडेंट लॉगिन",
    dashboard: "डैशबोर्ड",
    myAccount: "मेरा खाता",
    language: "भाषा",
    appointments: "अपॉइंटमेंट बुक करें",
    lookingForAdvocate: "वकील खोजें",
    advocateRegistration: "अधिवक्ता पंजीकरण",
    juniorAdvocate: "जूनियर एडवोकेट",
    lawStudent: "लॉ स्टूडेंट",
    freeLegalAid: "निःशुल्क कानूनी सहायता",
    legalNotice: "कानूनी नोटिस",
    legalOpinion: "प्रॉपर्टी लीगल ओपिनियन",
    workFromHome: "वर्क फ्रॉम होम",
    importantLinks: "महत्वपूर्ण लिंक",
    legalSection: "कानूनी व नीतियाँ",
    privacyPolicy: "गोपनीयता नीति",
    termsAndConditions: "नियम और शर्तें",
    refundPolicy: "रिफंड नीति",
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
  sections: {
    ...EN.sections,
    aboutBadge: "Vakil For You के बारे में",
    aboutTitle: "हम कौन हैं और आपके साथ क्यों खड़े हैं",
    howWeHelpBadge: "हम कैसे मदद करते हैं",
    howWeHelpTitle: "पहली कॉल से समाधान तक व्यवस्थित मार्गदर्शन",
    servicesBadge: "संपूर्ण कानूनी सेवाएं",
    servicesTitle: "लोकप्रिय कानूनी सेवाएं",
    servicesSubtitle: "सामान्य कानूनी समस्याओं और परामर्श विकल्पों के लिए नीचे अपनी श्रेणी चुनें।",
    servicesSearchPlaceholder: "कानूनी सेवाएं खोजें...",
    lookingAdvocateTitle: "वकील खोजें",
    registerAdvocateTitle: "अधिवक्ता के रूप में पंजीकरण करें",
    associatesTitle: "सत्यापित अधिवक्ता और सहयोगी",
    freeLegalAidTitle: "निःशुल्क कानूनी सहायता",
    legalNoticeTitle: "कानूनी नोटिस सहायता",
    legalOpinionTitle: "संपत्ति कानूनी राय (Legal Opinion)",
    faqTitle: "अक्सर पूछे जाने वाले प्रश्न",
    contactTitle: "सीधे संपर्क करें",
  },
  common: {
    ...EN.common,
    submit: "आवेदन जमा करें",
    submitting: "जमा किया जा रहा है...",
    next: "आगे बढ़ें",
    back: "पीछे",
    viewAll: "सभी देखें",
    learnMore: "विवरण देखें",
    chooseLanguageTitle: "अपनी पसंदीदा भाषा चुनें",
    chooseLanguageSubtitle: "VakilforYou पर नेविगेशन और फॉर्म अपनी भाषा में देखने के लिए चुनें।",
    continueBtn: "आगे बढ़ें",
  },
  forms: {
    ...EN.forms,
    fullName: "पूरा नाम",
    mobile: "मोबाइल नंबर",
    email: "ईमेल पता",
    problemType: "कानूनी समस्या का प्रकार",
    problemDescription: "समस्या का विवरण",
    uploadDocs: "दस्तावेज़ अपलोड करें (PDF / छवि)",
    voiceMessage: "वॉइस संदेश रिकॉर्ड या अपलोड करें",
    sendEnquiryBtn: "पूछताछ भेजें",
  },
  footer: {
    ...EN.footer,
    platformPortals: "प्लेटफॉर्म पोर्टल",
    assistanceServices: "सहायता और सेवाएं",
    contactDetails: "संपर्क विवरण",
    policiesAndLanguage: "नीतियाँ और भाषा",
    aboutBrand: "Vakil For You के बारे में",
    findALawyer: "वकील खोजें",
    onlineAppointment: "ऑनलाइन अपॉइंटमेंट बुकिंग",
    talkToLawyer: "वकील से बात करें",
    ourAssociates: "हमारे सहयोगी",
    loginCreateAccount: "लॉगिन / खाता बनाएं",
    freeLegalAid: "निःशुल्क कानूनी सहायता",
    importantLinks: "महत्वपूर्ण लिंक",
    languageSelection: "भाषा चयन",
    privacyPolicy: "गोपनीयता नीति",
    termsAndConditions: "नियम और शर्तें",
    refundPolicy: "रिफंड नीति",
    rightsReserved: "सर्वाधिकार सुरक्षित।",
  },
  auth: {
    ...EN.auth,
    welcomeBack: "वापसी पर स्वागत है",
    emailAddress: "ईमेल पता",
    password: "पासवर्ड",
    forgotPassword: "पासवर्ड भूल गए?",
    signInBtn: "साइन इन करें",
    createAccountBtn: "नया खाता बनाएं",
  },
  disclaimer: {
    agreeContinue: "सहमत हों और आगे बढ़ें",
    closeNotice: "आधिकारिक अस्वीकरण",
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
    legalGuide: "సైట్ బ్లూప్రింట్",
    associates: "మా అసోసియేట్స్",
    register: "నమోదు",
    contact: "సంప్రదించండి",
    talkToLawyer: "న్యాయవాదితో మాట్లాడండి",
    callNow: "కాల్ చేయండి",
    whatsapp: "వాట్సాప్",
    login: "లాగిన్",
    loginAsClient: "క్లయింట్ లాగిన్",
    loginAsAdvocate: "న్యాయవాది లాగిన్",
    loginAsJuniorAdvocate: "జూనియర్ అడ్వొకేట్ లాగిన్",
    loginAsLawStudent: "లా స్టూడెంట్ లాగిన్",
    dashboard: "డాష్‌బోర్డ్",
    language: "భాష",
    appointments: "అపాయింట్‌మెంట్ బుక్",
    lookingForAdvocate: "న్యాయవాదిని కనుగొనండి",
    freeLegalAid: "ఉచిత న్యాయ సహాయం",
    importantLinks: "ముఖ్యమైన లింకులు",
    legalSection: "చట్టపరమైన అంశాలు",
    privacyPolicy: "గోప్యతా విధానం",
    termsAndConditions: "నిబంధనలు & షరతులు",
    refundPolicy: "రిఫండ్ విధానం",
  },
  hero: {
    ...EN.hero,
    badge: "భారతదేశం అంతటా మీ విశ్వసనీయ న్యాయ సహాయకుడు",
    findLawyerBtn: "న్యాయ సహాయం కనుగొనండి",
    talkToLawyerBtn: "న్యాయవాదితో మాట్లాడండి",
    bookAppointmentBtn: "అపాయింట్‌మెంట్ బుక్ చేయండి",
  },
  sections: {
    ...EN.sections,
    servicesTitle: "ప్రజాదరణ పొందిన న్యాయ సేవలు",
    lookingAdvocateTitle: "న్యాయవాదిని కనుగొనండి",
    faqTitle: "తరచుగా అడిగే ప్రశ్నలు",
    contactTitle: "మమ్మల్ని సంప్రదించండి",
  },
  common: {
    ...EN.common,
    submit: "దరఖాస్తు సమర్పించండి",
    chooseLanguageTitle: "మీ భాషను ఎంచుకోండి",
    continueBtn: "కొనసాగండి",
  },
  footer: {
    ...EN.footer,
    platformPortals: "ప్లాట్‌ఫారమ్ పోర్టల్స్",
    assistanceServices: "సహాయం & సేవలు",
    contactDetails: "సంప్రదింపు వివరాలు",
    findALawyer: "న్యాయవాదిని కనుగొనండి",
    privacyPolicy: "గోప్యతా విధానం",
    termsAndConditions: "నిబంధనలు",
    refundPolicy: "రిఫండ్ విధానం",
  },
  disclaimer: {
    agreeContinue: "అంగీకరించి కొనసాగండి",
    closeNotice: "అధికారిక ప్రకటన",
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
    legalGuide: "സൈറ്റ് ബ്ലൂപ്രിന്റ്",
    associates: "ഞങ്ങളുടെ അഭിഭാഷകർ",
    register: "രജിസ്റ്റർ",
    contact: "ബന്ധപ്പെടുക",
    talkToLawyer: "അഭിഭാഷകനോട് സംസാരിക്കുക",
    callNow: "വിളിക്കുക",
    whatsapp: "വാട്ട്‌സ്ആപ്പ്",
    login: "ലോഗിൻ",
    loginAsClient: "ക്ലയന്റ് ലോഗിൻ",
    loginAsAdvocate: "അഡ്വക്കേറ്റ് ലോഗിൻ",
    loginAsJuniorAdvocate: "ജൂനിയർ അഡ്വക്കേറ്റ് ലോഗിൻ",
    loginAsLawStudent: "ലോ സ്റ്റുഡന്റ് ലോഗിൻ",
    dashboard: "ഡാഷ്ബോർഡ്",
    language: "ഭാഷ",
    appointments: "അപ്പോയിന്റ്മെന്റ് ബുക്ക്",
    lookingForAdvocate: "അഭിഭാഷകനെ കണ്ടെത്തുക",
    freeLegalAid: "സൗജന്യ നിയമ സഹായം",
    importantLinks: "പ്രധാന ലിങ്കുകൾ",
    legalSection: "നിയമ വിഭാഗം",
  },
  hero: {
    ...EN.hero,
    findLawyerBtn: "നിയമ സഹായം കണ്ടെത്തുക",
    talkToLawyerBtn: "അഭിഭാഷകനോട് സംസാരിക്കുക",
    bookAppointmentBtn: "അപ്പോയിന്റ്മെന്റ് ബുക്ക് ചെയ്യുക",
  },
  sections: {
    ...EN.sections,
    servicesTitle: "ജനപ്രിയ നിയമ സേവനങ്ങൾ",
    lookingAdvocateTitle: "അഭിഭാഷകനെ കണ്ടെത്തുക",
    faqTitle: "പതിവുചോദ്യങ്ങൾ",
    contactTitle: "ഞങ്ങളെ ബന്ധപ്പെടുക",
  },
  common: {
    ...EN.common,
    submit: "സമർപ്പിക്കുക",
    chooseLanguageTitle: "നിങ്ങളുടെ ഭാഷ തിരഞ്ഞെടുക്കുക",
    continueBtn: "തുടരുക",
  },
  disclaimer: {
    agreeContinue: "സമ്മതിച്ച് തുടരുക",
    closeNotice: "ഔദ്യോഗിക അറിയിപ്പ്",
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
    legalGuide: "ಸೈಟ್ ಬ್ಲೂಪ್ರಿಂಟ್",
    associates: "ನಮ್ಮ ವಕೀಲರು",
    register: "ನೋಂದಣಿ",
    contact: "ಸಂಪರ್ಕಿಸಿ",
    talkToLawyer: "ವಕೀಲರೊಂದಿಗೆ ಮಾತನಾಡಿ",
    callNow: "ಕರೆ ಮಾಡಿ",
    whatsapp: "ವಾಟ್ಸಾಪ್",
    login: "ಲಾಗಿನ್",
    loginAsClient: "ಕ್ಲೈಂಟ್ ಲಾಗಿನ್",
    loginAsAdvocate: "ವಕೀಲರ ಲಾಗಿನ್",
    loginAsJuniorAdvocate: "ಜೂನಿಯರ್ ವಕೀಲರ ಲಾಗಿನ್",
    loginAsLawStudent: "ಕಾನೂನು ವಿದ್ಯಾರ್ಥಿ ಲಾಗಿನ್",
    dashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
    language: "ಭಾಷೆ",
    appointments: "ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಬುಕ್",
    lookingForAdvocate: "ವಕೀಲರನ್ನು ಹುಡುಕಿ",
    freeLegalAid: "ಉಚಿತ ಕಾನೂನು ನೆರವು",
    importantLinks: "ಪ್ರಮುಖ ಲಿಂಕ್‌ಗಳು",
    legalSection: "ಕಾನೂನು ಮಾಹಿತಿ",
  },
  hero: {
    ...EN.hero,
    findLawyerBtn: "ಕಾನೂನು ನೆರವು ಹುಡುಕಿ",
    talkToLawyerBtn: "ವಕೀಲರೊಂದಿಗೆ ಮಾತನಾಡಿ",
    bookAppointmentBtn: "ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಬುಕ್ ಮಾಡಿ",
  },
  sections: {
    ...EN.sections,
    servicesTitle: "ಜನಪ್ರಿಯ ಕಾನೂನು ಸೇವೆಗಳು",
    lookingAdvocateTitle: "ವಕೀಲರನ್ನು ಹುಡುಕಿ",
    faqTitle: "ಸಾಮಾನ್ಯ ಪ್ರಶ್ನೆಗಳು",
    contactTitle: "ನಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಿ",
  },
  common: {
    ...EN.common,
    submit: "ಸಲ್ಲಿಸಿ",
    chooseLanguageTitle: "ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    continueBtn: "ಮುಂದುವರಿಯಿರಿ",
  },
  disclaimer: {
    agreeContinue: "ಒಪ್ಪಿ ಮುಂದುವರಿಯಿರಿ",
    closeNotice: "ಅಧಿಕೃತ ಹಕ್ಕು ನಿರಾಕರಣೆ",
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
    legalGuide: "সাইট ব্লুপ্রিন্ট",
    associates: "আমাদের সহযোগী",
    register: "নিবন্ধন",
    contact: "যোগাযোগ",
    talkToLawyer: "আইনজীবীর সাথে কথা বলুন",
    callNow: "কল করুন",
    whatsapp: "হোয়াটসঅ্যাপ",
    login: "লগইন",
    loginAsClient: "ক্লায়েন্ট লগইন",
    loginAsAdvocate: "আইনজীবী লগইন",
    loginAsJuniorAdvocate: "জুনিয়র আইনজীবী লগইন",
    loginAsLawStudent: "আইন শিক্ষার্থী লগইন",
    dashboard: "ড্যাশবোর্ড",
    language: "ভাষা",
    appointments: "অ্যাপয়েন্টমেন্ট বুক",
    lookingForAdvocate: "আইনজীবী খুঁজুন",
    freeLegalAid: "বিনামূল্যে আইনি সহায়তা",
    importantLinks: "গুরুত্বপূর্ণ লিংক",
    legalSection: "আইন ও নীতিমালা",
  },
  hero: {
    ...EN.hero,
    findLawyerBtn: "আইনি সহায়তা খুঁজুন",
    talkToLawyerBtn: "আইনজীবীর সাথে কথা বলুন",
    bookAppointmentBtn: "অ্যাপয়েন্টমেন্ট বুক করুন",
  },
  sections: {
    ...EN.sections,
    servicesTitle: "জনপ্রিয় আইনি সেবা",
    lookingAdvocateTitle: "আইনজীবী খুঁজুন",
    faqTitle: "সচরাচর জিজ্ঞাসিত প্রশ্ন",
    contactTitle: "সরাসরি যোগাযোগ করুন",
  },
  common: {
    ...EN.common,
    submit: "জমা দিন",
    chooseLanguageTitle: "আপনার পছন্দের ভাষা নির্বাচন করুন",
    continueBtn: "এগিয়ে যান",
  },
  disclaimer: {
    agreeContinue: "সম্মত হয়ে এগিয়ে যান",
    closeNotice: "অফিশিয়াল ডিসক্লেমার",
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
    legalGuide: "साइट ब्लूप्रिंट",
    associates: "आमचे सहकारी वकील",
    register: "नोंदणी",
    contact: "संपर्क",
    talkToLawyer: "वकिलांशी बोला",
    callNow: "कॉल करा",
    whatsapp: "व्हॉट्सअॅप",
    login: "लॉगिन",
    loginAsClient: "क्लायंट लॉगिन",
    loginAsAdvocate: "वकील लॉगिन",
    loginAsJuniorAdvocate: "ज्युनिअर वकील लॉगिन",
    loginAsLawStudent: "विधी विद्यार्थी लॉगिन",
    dashboard: "डॅशबोर्ड",
    language: "भाषा",
    appointments: "अपॉइंटमेंट बुक करा",
    lookingForAdvocate: "वकील शोधा",
    freeLegalAid: "मोफत कायदेशीर मदत",
    importantLinks: "महत्वाच्या लिंक्स",
    legalSection: "कायदेशीर धोरणे",
  },
  hero: {
    ...EN.hero,
    findLawyerBtn: "कायदेशीर मदत शोधा",
    talkToLawyerBtn: "वकिलांशी बोला",
    bookAppointmentBtn: "अपॉइंटमेंट बुक करा",
  },
  sections: {
    ...EN.sections,
    servicesTitle: "लोकप्रिय कायदेशीर सेवा",
    lookingAdvocateTitle: "वकील शोधा",
    faqTitle: "नेहमी विचारले जाणारे प्रश्न",
    contactTitle: "थेट संपर्क साधा",
  },
  common: {
    ...EN.common,
    submit: "अर्ज सबमिट करा",
    chooseLanguageTitle: "तुमची पसंतीची भाषा निवडा",
    continueBtn: "पुढे जा",
  },
  disclaimer: {
    agreeContinue: "मान्य करून पुढे जा",
    closeNotice: "अधिकृत अस्वीकरण",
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
