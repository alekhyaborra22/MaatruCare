export type Language = 'en' | 'hi';

export interface TranslationDictionary {
  // Navigation & General
  appName: string;
  tagline: string;
  portalSubtitle: string;
  statusPage: string;
  dashboard: string;
  signOut: string;
  signIn: string;
  language: string;
  english: string;
  hindi: string;

  // Network Sync States
  networkOnline: string;
  networkOffline: string;
  networkSyncing: string;
  networkSynced: string;
  offlineNotice: string;
  offlineDisclaim: string;

  // Roles
  rolePatient: string;
  roleAsha: string;
  roleCoordinator: string;

  // Patient Dashboard & Handover
  patientPortalTitle: string;
  carePacket: string;
  medicalTimeline: string;
  reportsAndAi: string;
  contactsAndConsent: string;
  referrals: string;
  emergencyHandover: string;
  emergencyDialerTitle: string;
  emergencyDialer108: string;
  emergencyDialer102: string;
  dialerNotice: string;
  generateHandoverQr: string;
  qrTriagePassTitle: string;

  // Trusted Contacts
  trustedContactsTitle: string;
  trustedContactsSubtitle: string;
  addTrustedContact: string;
  contactName: string;
  relationship: string;
  phoneNumber: string;
  permissionsTitle: string;
  permEmergencyAlerts: string;
  permReferralUpdates: string;
  permTransitAssist: string;
  zeroMedicalAccessDisclaimer: string;
  statusRequested: string;
  statusVerified: string;
  statusRevoked: string;
  enterVerificationCode: string;
  verifyPinBtn: string;
  revokeAccessBtn: string;
  revokeWarning: string;

  // ASHA Community Workspace
  ashaWorkspaceTitle: string;
  assignedMothers: string;
  homeVisitCheckin: string;
  pendingFollowUps: string;
  sectorLabel: string;
  recordVisitBtn: string;
  gestationalWeekLabel: string;
  highRiskNotice: string;
  dangerSignsTitle: string;
  bloodPressureLabel: string;
  fetalHeartRateLabel: string;
  fundalHeightLabel: string;
  weightLabel: string;
  visitNotesLabel: string;
  saveVisitBtn: string;

  // Closed Loop Referrals & SLA
  referralId: string;
  currentStage: string;
  triagePriority: string;
  slaStatus: string;
  onTime: string;
  approachingSla: string;
  overdueBreached: string;
  escalatedSupervisor: string;

  // Common UI Actions
  cancel: string;
  submit: string;
  confirm: string;
  loading: string;
  close: string;
  refresh: string;
}

export const translations: Record<Language, TranslationDictionary> = {
  en: {
    // Navigation & General
    appName: 'MaatruCare',
    tagline: 'No pregnant woman should arrive at a hospital as a stranger, and no referral should end at an alert.',
    portalSubtitle: 'Continuity & Privacy in Maternal Healthcare',
    statusPage: 'System Status',
    dashboard: 'Dashboard',
    signOut: 'Sign Out',
    signIn: 'Sign In',
    language: 'Language',
    english: 'English',
    hindi: 'हिंदी (Hindi)',

    // Network Sync States
    networkOnline: 'Online',
    networkOffline: 'Offline Mode',
    networkSyncing: 'Syncing Changes...',
    networkSynced: 'All Synced',
    offlineNotice: 'You are currently offline. Local cache is active.',
    offlineDisclaim: 'Actions will sync automatically when network is restored. No false delivery claims are made.',

    // Roles
    rolePatient: 'Expectant Mother',
    roleAsha: 'Community Health Worker (ASHA/ANM)',
    roleCoordinator: 'Hospital Referral Coordinator',

    // Patient Dashboard & Handover
    patientPortalTitle: 'Maternal Care Packet & Sovereign Consent',
    carePacket: 'Care Packet',
    medicalTimeline: 'Medical Timeline',
    reportsAndAi: 'Reports & AI Extraction',
    contactsAndConsent: 'Trusted Contacts & Consent',
    referrals: 'Active Referrals',
    emergencyHandover: 'Emergency Handover',
    emergencyDialerTitle: 'Emergency Ambulance Assistance',
    emergencyDialer108: 'Call 108 (Disaster / Trauma / Immediate Obstetric Emergency)',
    emergencyDialer102: 'Call 102 (Janani Shishu Suraksha Karyakram Free Transport)',
    dialerNotice: 'Initiates a standard phone call using your device native telephone dialer. Does not send automated SMS or create hospital records.',
    generateHandoverQr: 'Generate Emergency Handover QR Pass',
    qrTriagePassTitle: 'Emergency Admission Triage Pass',

    // Trusted Contacts
    trustedContactsTitle: 'Trusted Family & Community Contacts',
    trustedContactsSubtitle: 'Grant loved ones real-time notification permissions. Under healthcare privacy rules, trusted contacts never receive access to clinical medical files.',
    addTrustedContact: 'Add Trusted Contact',
    contactName: 'Full Name',
    relationship: 'Relationship (e.g., Husband, Mother, Neighbor)',
    phoneNumber: 'Mobile Phone Number',
    permissionsTitle: 'Granular Notification Permissions',
    permEmergencyAlerts: 'Receive emergency transit & admission alerts',
    permReferralUpdates: 'Receive facility referral progress notifications',
    permTransitAssist: 'Designated as emergency transit assistant',
    zeroMedicalAccessDisclaimer: 'Strict Privacy Guardrail: Trusted contacts are limited to operational transit and referral status alerts. Access to clinical history, lab reports, and doctor notes is strictly blocked.',
    statusRequested: 'Pending Verification',
    statusVerified: 'Active & Verified',
    statusRevoked: 'Access Revoked',
    enterVerificationCode: 'Enter 6-digit verification code sent to contact:',
    verifyPinBtn: 'Verify Contact',
    revokeAccessBtn: 'Revoke Access',
    revokeWarning: 'Are you sure? Revoking will immediately terminate all alerts to this contact.',

    // ASHA Community Workspace
    ashaWorkspaceTitle: 'Community ASHA / ANM Field Workspace',
    assignedMothers: 'Assigned Expectant Mothers',
    homeVisitCheckin: 'Record Home Visit Check-in',
    pendingFollowUps: 'Pending Referral Follow-Up Tasks',
    sectorLabel: 'Sector',
    recordVisitBtn: 'Record Visit',
    gestationalWeekLabel: 'Gestational Age',
    highRiskNotice: 'High-Risk Conditions Noted',
    dangerSignsTitle: 'Danger Signs Observed (Select all that apply)',
    bloodPressureLabel: 'Blood Pressure (mmHg)',
    fetalHeartRateLabel: 'Fetal Heart Rate (bpm)',
    fundalHeightLabel: 'Fundal Height (cm)',
    weightLabel: 'Weight (kg)',
    visitNotesLabel: 'Community Health Worker Field Notes',
    saveVisitBtn: 'Save Check-in to Medical Timeline',

    // Closed Loop Referrals & SLA
    referralId: 'Referral ID',
    currentStage: 'Current Stage',
    triagePriority: 'Triage Priority',
    slaStatus: 'SLA Status',
    onTime: 'ON TIME',
    approachingSla: 'APPROACHING SLA',
    overdueBreached: 'OVERDUE & BREACHED',
    escalatedSupervisor: 'ESCALATED TO SUPERVISOR',

    // Common UI Actions
    cancel: 'Cancel',
    submit: 'Submit',
    confirm: 'Confirm',
    loading: 'Loading...',
    close: 'Close',
    refresh: 'Refresh',
  },

  hi: {
    // Navigation & General
    appName: 'मातृकेयर (MaatruCare)',
    tagline: 'कोई भी गर्भवती महिला अस्पताल में अजनबी बनकर न पहुँचे, और कोई भी रेफरल केवल अलर्ट पर समाप्त न हो।',
    portalSubtitle: 'मातृ स्वास्थ्य सेवा में निरंतरता और गोपनीयता',
    statusPage: 'प्रणाली स्थिति',
    dashboard: 'डैशबोर्ड',
    signOut: 'लॉग आउट',
    signIn: 'लॉग इन',
    language: 'भाषा',
    english: 'English',
    hindi: 'हिंदी (Hindi)',

    // Network Sync States
    networkOnline: 'ऑनलाइन',
    networkOffline: 'ऑफ़लाइन मोड',
    networkSyncing: 'सिंक हो रहा है...',
    networkSynced: 'सभी सिंक किए गए',
    offlineNotice: 'आप अभी ऑफ़लाइन हैं। स्थानीय कैश सक्रिय है।',
    offlineDisclaim: 'नेटवर्क वापस आने पर स्वचालित रूप से सिंक होगा। कोई गलत डिलीवरी दावा नहीं किया जाता।',

    // Roles
    rolePatient: 'गर्भवती महिला',
    roleAsha: 'आशा / एएनएम कार्यकर्ता',
    roleCoordinator: 'अस्पताल रेफरल समन्वयक',

    // Patient Dashboard & Handover
    patientPortalTitle: 'मातृ देखभाल पैकेट और संप्रभु सहमति',
    carePacket: 'देखभाल पैकेट',
    medicalTimeline: 'चिकित्सा समयरेखा',
    reportsAndAi: 'रिपोर्ट और एआई निष्कर्षण',
    contactsAndConsent: 'विश्वसनीय संपर्क और सहमति',
    referrals: 'सक्रिय रेफरल',
    emergencyHandover: 'आपातकालीन हैंडओवर',
    emergencyDialerTitle: 'आपातकालीन एम्बुलेंस सहायता',
    emergencyDialer108: '108 पर कॉल करें (आपदा / आघात / तत्काल प्रसूति आपातकाल)',
    emergencyDialer102: '102 पर कॉल करें (जननी शिशु सुरक्षा कार्यक्रम निःशुल्क वाहन)',
    dialerNotice: 'यह आपके फ़ोन के नेटिव डायलर से सामान्य कॉल शुरू करता है। कोई स्वचालित एसएमएस नहीं भेजा जाता।',
    generateHandoverQr: 'आपातकालीन हैंडओवर क्यूआर पास बनाएं',
    qrTriagePassTitle: 'आपातकालीन प्रवेश ट्रायज पास',

    // Trusted Contacts
    trustedContactsTitle: 'विश्वसनीय परिजन एवं समुदाय संपर्क',
    trustedContactsSubtitle: 'अपने प्रियजनों को आपातकालीन सूचना अनुमति दें। स्वास्थ्य गोपनीयता नियमों के तहत इन्हें चिकित्सा फाइलों तक पहुँच नहीं मिलती।',
    addTrustedContact: 'नया विश्वसनीय संपर्क जोड़ें',
    contactName: 'पूरा नाम',
    relationship: 'संबंध (जैसे पति, माता, पड़ोसी)',
    phoneNumber: 'मोबाइल फोन नंबर',
    permissionsTitle: 'विशिष्ट सूचना अनुमतियाँ',
    permEmergencyAlerts: 'आपातकालीन वाहन व अस्पताल प्रवेश अलर्ट प्राप्त करें',
    permReferralUpdates: 'अस्पताल रेफरल प्रगति सूचनाएं प्राप्त करें',
    permTransitAssist: 'आपातकालीन यात्रा सहायक के रूप में नामित',
    zeroMedicalAccessDisclaimer: 'सख्त गोपनीयता नियम: विश्वसनीय संपर्क केवल पारगमन और रेफरल स्थिति सूचनाओं तक सीमित हैं। मेडिकल रिपोर्ट और क्लिनिकल विवरणों तक पहुँच पूरी तरह अवरुद्ध है।',
    statusRequested: 'सत्यापन लंबित',
    statusVerified: 'सत्यापित एवं सक्रिय',
    statusRevoked: 'पहुँच समाप्त',
    enterVerificationCode: 'संपर्क को भेजा गया 6-अंकीय सत्यापन कोड दर्ज करें:',
    verifyPinBtn: 'सत्यापित करें',
    revokeAccessBtn: 'पहुँच समाप्त करें',
    revokeWarning: 'क्या आप सुनिश्चित हैं? समाप्त करने पर इस संपर्क को सभी अलर्ट तुरंत बंद हो जाएंगे।',

    // ASHA Community Workspace
    ashaWorkspaceTitle: 'सामुदायिक आशा / एएनएम कार्यक्षेत्र',
    assignedMothers: 'आवंटित गर्भवती माताएं',
    homeVisitCheckin: 'गृह भेंट चेक-इन दर्ज करें',
    pendingFollowUps: 'लंबित रेफरल फॉलो-अप कार्य',
    sectorLabel: 'सेक्टर',
    recordVisitBtn: 'भेंट दर्ज करें',
    gestationalWeekLabel: 'गर्भकालीन सप्ताह',
    highRiskNotice: 'उच्च जोखिम स्थितियां',
    dangerSignsTitle: 'खतरे के लक्षण (लागू होने वाले सभी चुनें)',
    bloodPressureLabel: 'रक्तचाप (mmHg)',
    fetalHeartRateLabel: 'भ्रूण हृदय गति (bpm)',
    fundalHeightLabel: 'फंडल ऊंचाई (cm)',
    weightLabel: 'वजन (kg)',
    visitNotesLabel: 'आशा कार्यकर्ता फील्ड नोट्स',
    saveVisitBtn: 'चिकित्सा समयरेखा में चेक-इन सहेजें',

    // Closed Loop Referrals & SLA
    referralId: 'रेफरल आईडी',
    currentStage: 'वर्तमान चरण',
    triagePriority: 'ट्रायज प्राथमिकता',
    slaStatus: 'एसएलए स्थिति',
    onTime: 'समय पर',
    approachingSla: 'एसएलए निकट है',
    overdueBreached: 'समय सीमा पार (अतिदेय)',
    escalatedSupervisor: 'पर्यवेक्षक को अग्रेषित',

    // Common UI Actions
    cancel: 'रद्द करें',
    submit: 'जमा करें',
    confirm: 'पुष्टि करें',
    loading: 'लोड हो रहा है...',
    close: 'बंद करें',
    refresh: 'ताज़ा करें',
  },
};
