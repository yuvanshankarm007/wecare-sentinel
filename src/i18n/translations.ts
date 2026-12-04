export type SupportedLanguage = 'en' | 'hi' | 'es' | 'ta' | 'zh' | 'fr';

export interface LanguageOption {
  code: SupportedLanguage;
  nativeLabel: string;
  englishLabel: string;
  speechLocale: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', nativeLabel: 'English', englishLabel: 'English', speechLocale: 'en-US' },
  { code: 'hi', nativeLabel: 'हिन्दी', englishLabel: 'Hindi', speechLocale: 'hi-IN' },
  { code: 'es', nativeLabel: 'Español', englishLabel: 'Spanish', speechLocale: 'es-ES' },
  { code: 'ta', nativeLabel: 'தமிழ்', englishLabel: 'Tamil', speechLocale: 'ta-IN' },
  { code: 'zh', nativeLabel: '中文', englishLabel: 'Chinese', speechLocale: 'zh-CN' },
  { code: 'fr', nativeLabel: 'Français', englishLabel: 'French', speechLocale: 'fr-FR' },
];

export interface TranslationStrings {
  brandSubtitle: string;
  patientLabel: string;
  uploadRecords: string;
  guide: string;
  advancedLab: string;
  tabAsk: string;
  tabMap: string;
  tabSwaps: string;
  tabRecords: string;
  tabDoctor: string;
  urgentFoundPrefix: string;
  urgentFoundSuffix: string;
  allSafePrefix: string;
  allSafeSuffix: string;
  checkedAcross: string;
  visitSingular: string;
  visitPlural: string;
  readOriginalNotes: string;
  seeSaferSwaps: string;
  warningsTitle: string;
  urgentBadge: string;
  showFullDetails: string;
  compactView: string;
  noWarningsTitle: string;
  noWarningsDesc: string;
  foundInNotes: string;
  viewHighlightedNote: string;
  whyMatters: string;
  recommendedStep: string;
  chatTitle: string;
  chatSubtitle: string;
  readOutLoud: string;
  onLabel: string;
  offLabel: string;
  commonQuestions: string;
  emptyChatTitle: string;
  emptyChatDesc: string;
  importantWarning: string;
  verifiedAgainstRecords: string;
  listen: string;
  stopAudio: string;
  whereFound: string;
  sentToDoctor: string;
  askPlaceholder: string;
  listeningPlaceholder: string;
  askButton: string;
  recordsTitle: string;
  searchNotesPlaceholder: string;
  myRecordsHeading: string;
  myRecordsSubheading: string;
  backToAsk: string;
  footerDisclaimer: string;
  presetAdvil: string;
  presetInr: string;
  presetAllergy: string;
  presetWarfarin: string;
  presetMetformin: string;
  presetPenicillin: string;
  presetTylenol: string;
  presetLisinopril: string;
  presetPrn: string;
  presetPotassium: string;
  warningLeadDoNotTake: string;
  warningLeadBloodThinner: string;
  warningLeadEscalated: string;
}

export const TRANSLATIONS: Record<SupportedLanguage, TranslationStrings> = {
  en: {
    brandSubtitle: 'Check if your medicines & doctor notes are safe together',
    patientLabel: 'Patient:',
    uploadRecords: 'Upload Records',
    guide: 'Guide',
    advancedLab: 'Advanced Lab',
    tabAsk: 'Ask & Check Meds',
    tabMap: 'Medicine Map',
    tabSwaps: 'Safer Swaps',
    tabRecords: 'My Records',
    tabDoctor: 'Doctor Review',
    urgentFoundPrefix: 'Urgent Medicine Warning',
    urgentFoundSuffix: 'Found for',
    allSafePrefix: 'All',
    allSafeSuffix: 'Look Safe',
    checkedAcross: 'Checked across',
    visitSingular: 'doctor visit',
    visitPlural: 'doctor visits',
    readOriginalNotes: 'Read Original Notes',
    seeSaferSwaps: 'See Safer Swaps',
    warningsTitle: 'Medicine & Allergy Warnings',
    urgentBadge: 'Urgent',
    showFullDetails: 'Show Full Details',
    compactView: 'Compact View',
    noWarningsTitle: 'No Medicine or Allergy Warnings Found',
    noWarningsDesc: 'All doses, allergies, and prescriptions match cleanly across your medical visits.',
    foundInNotes: 'Found in these doctor notes (click to inspect):',
    viewHighlightedNote: 'View highlighted note',
    whyMatters: 'Why this matters:',
    recommendedStep: 'Recommended next step:',
    chatTitle: 'Ask About Your Medicines',
    chatSubtitle: 'Every answer is checked directly against your medical records',
    readOutLoud: 'Read Out Loud',
    onLabel: 'ON',
    offLabel: 'OFF',
    commonQuestions: 'Common questions:',
    emptyChatTitle: 'Ask Anything About Your Medications',
    emptyChatDesc: 'Ask about your doses, allergies, or whether a pain reliever like Advil is safe to take with your prescriptions.',
    importantWarning: 'Important Safety Warning',
    verifiedAgainstRecords: 'Verified Against Your Records',
    listen: 'Listen',
    stopAudio: 'Stop Audio',
    whereFound: 'Where we found this in your records:',
    sentToDoctor: 'Sent to Doctor',
    askPlaceholder: 'Ask a question (e.g. "Can I take Advil with my prescriptions?")...',
    listeningPlaceholder: 'Listening... speak your question now',
    askButton: 'Ask',
    recordsTitle: 'Hospital & Clinic Notes',
    searchNotesPlaceholder: 'Search notes...',
    myRecordsHeading: 'My Medical Notes & Changes Between Visits',
    myRecordsSubheading: 'Read your full hospital & clinic summaries and compare what changed from one visit to the next.',
    backToAsk: 'Back to Ask & Check Meds',
    footerDisclaimer: 'Always confirm medical changes with your doctor or pharmacist',
    presetAdvil: 'Can I take Advil / Ibuprofen for my knee pain?',
    presetInr: 'What is my INR target range?',
    presetAllergy: 'Am I allergic to anything?',
    presetWarfarin: 'What dose of warfarin am I on?',
    presetMetformin: 'What dose of Metformin am I on?',
    presetPenicillin: 'Am I allergic to penicillin?',
    presetTylenol: 'Can I take acetaminophen for surgical pain?',
    presetLisinopril: 'What dose of lisinopril should I take?',
    presetPrn: 'Why does line 4 say prn ???',
    presetPotassium: 'Can I take potassium supplements?',
    warningLeadDoNotTake: 'DO NOT TAKE THIS PAIN RELIEVER WITH YOUR BLOOD THINNER.',
    warningLeadBloodThinner: 'Safety Alert: Your records show you take a blood thinner (Warfarin). Taking Ibuprofen/Advil together creates a serious internal bleeding risk.',
    warningLeadEscalated: 'This warning has been sent to your doctor to recommend a safer option.',
  },
  hi: {
    brandSubtitle: 'जांचें कि आपकी दवाइयां और डॉक्टर के नोट्स एक साथ सुरक्षित हैं या नहीं',
    patientLabel: 'मरीज़:',
    uploadRecords: 'रिपोर्ट अपलोड करें',
    guide: 'गाइड',
    advancedLab: 'एडवांस्ड लैब',
    tabAsk: 'पूछें और जांचें',
    tabMap: 'दवा मानचित्र',
    tabSwaps: 'सुरक्षित विकल्प',
    tabRecords: 'मेरी रिपोर्ट',
    tabDoctor: 'डॉक्टर समीक्षा',
    urgentFoundPrefix: 'जरूरी दवा चेतावनी',
    urgentFoundSuffix: 'मिली — मरीज़:',
    allSafePrefix: 'सभी',
    allSafeSuffix: 'रिपोर्ट सुरक्षित हैं',
    checkedAcross: 'कुल जांच की गई:',
    visitSingular: 'डॉक्टर विज़िट',
    visitPlural: 'डॉक्टर विज़िट्स',
    readOriginalNotes: 'मूल नोट्स पढ़ें',
    seeSaferSwaps: 'सुरक्षित विकल्प देखें',
    warningsTitle: 'दवा और एलर्जी चेतावनियाँ',
    urgentBadge: 'जरूरी',
    showFullDetails: 'पूरी जानकारी देखें',
    compactView: 'संक्षिप्त दृश्य',
    noWarningsTitle: 'कोई दवा या एलर्जी चेतावनी नहीं मिली',
    noWarningsDesc: 'आपकी सभी विज़िट की दवाइयां और एलर्जी रिकॉर्ड मेल खाते हैं।',
    foundInNotes: 'इन डॉक्टर नोट्स में मिला (देखने के लिए क्लिक करें):',
    viewHighlightedNote: 'हाइलाइट किया नोट देखें',
    whyMatters: 'यह क्यों जरूरी है:',
    recommendedStep: 'अगला सुरक्षित कदम:',
    chatTitle: 'अपनी दवाइयों के बारे में पूछें',
    chatSubtitle: 'हर उत्तर सीधे आपके मेडिकल रिकॉर्ड से जांचा जाता है',
    readOutLoud: 'बोलकर सुनाएं',
    onLabel: 'चालू',
    offLabel: 'बंद',
    commonQuestions: 'आम सवाल:',
    emptyChatTitle: 'अपनी दवाइयों के बारे में कुछ भी पूछें',
    emptyChatDesc: 'अपनी खुराक, एलर्जी या क्या कोई दर्द की दवा (जैसे Advil) आपकी अन्य दवाओं के साथ सुरक्षित है, यह पूछें।',
    importantWarning: 'महत्वपूर्ण सुरक्षा चेतावनी',
    verifiedAgainstRecords: 'आपके रिकॉर्ड से सत्यापित',
    listen: 'सुनें',
    stopAudio: 'रोकें',
    whereFound: 'आपके रिकॉर्ड में यह कहाँ मिला:',
    sentToDoctor: 'डॉक्टर को भेजा गया',
    askPlaceholder: 'सवाल पूछें (जैसे "क्या मैं Advil / Ibuprofen ले सकता हूँ?")...',
    listeningPlaceholder: 'सुन रहा हूँ... अब अपना सवाल बोलें',
    askButton: 'पूछें',
    recordsTitle: 'अस्पताल और क्लिनिक के नोट्स',
    searchNotesPlaceholder: 'नोट्स खोजें...',
    myRecordsHeading: 'मेरे मेडिकल नोट्स और विज़िट के बदलाव',
    myRecordsSubheading: 'अस्पताल के पूरे नोट्स पढ़ें और पिछली विज़िट से हुए बदलावों की तुलना करें।',
    backToAsk: 'सवाल-जवाब पर वापस जाएं',
    footerDisclaimer: 'दवा बदलने से पहले हमेशा अपने डॉक्टर या फार्मासिस्ट से सलाह लें',
    presetAdvil: 'क्या मैं घुटने के दर्द के लिए Advil / Ibuprofen ले सकता हूँ?',
    presetInr: 'मेरा INR टारगेट रेंज क्या है?',
    presetAllergy: 'क्या मुझे किसी दवा से एलर्जी है?',
    presetWarfarin: 'मैं Warfarin की कितनी खुराक ले रहा हूँ?',
    presetMetformin: 'मैं Metformin की कितनी खुराक ले रहा हूँ?',
    presetPenicillin: 'क्या मुझे पेनिसिलिन (Penicillin) से एलर्जी है?',
    presetTylenol: 'क्या मैं दर्द के लिए Acetaminophen ले सकता हूँ?',
    presetLisinopril: 'मुझे Lisinopril की कितनी खुराक लेनी चाहिए?',
    presetPrn: 'लाइन 4 में prn ??? क्यों लिखा है?',
    presetPotassium: 'क्या मैं पोटैशियम सप्लीमेंट ले सकता हूँ?',
    warningLeadDoNotTake: 'खून पतला करने की दवा के साथ यह दर्द निवारक न लें।',
    warningLeadBloodThinner: 'सुरक्षा चेतावनी: आपके रिकॉर्ड में Warfarin (खून पतला करने की दवा) दर्ज है। इसके साथ Ibuprofen/Advil लेने से पेट में गंभीर रक्तस्राव का खतरा बढ़ जाता है।',
    warningLeadEscalated: 'सुरक्षित विकल्प के लिए यह चेतावनी आपके डॉक्टर को भेज दी गई है।',
  },
  es: {
    brandSubtitle: 'Verifica si tus medicamentos y notas médicas son seguros juntos',
    patientLabel: 'Paciente:',
    uploadRecords: 'Subir Archivos',
    guide: 'Guía',
    advancedLab: 'Lab Técnico',
    tabAsk: 'Preguntar y Revisar',
    tabMap: 'Mapa de Medicinas',
    tabSwaps: 'Alternativas Seguras',
    tabRecords: 'Mis Registros',
    tabDoctor: 'Revisión Médica',
    urgentFoundPrefix: 'Alerta Urgente de Medicina',
    urgentFoundSuffix: 'para',
    allSafePrefix: 'Todos los',
    allSafeSuffix: 'Se Ven Seguros',
    checkedAcross: 'Revisado en',
    visitSingular: 'consulta médica',
    visitPlural: 'consultas médicas',
    readOriginalNotes: 'Leer Notas Originales',
    seeSaferSwaps: 'Ver Opciones Seguras',
    warningsTitle: 'Alertas de Medicinas y Alergias',
    urgentBadge: 'Urgente',
    showFullDetails: 'Ver Detalles',
    compactView: 'Vista Compacta',
    noWarningsTitle: 'Sin Conflictos de Medicamentos',
    noWarningsDesc: 'Todas las dosis, alergias y recetas coinciden correctamente entre tus consultas.',
    foundInNotes: 'Encontrado en estas notas (clic para ver):',
    viewHighlightedNote: 'Ver nota resaltada',
    whyMatters: 'Por qué importa:',
    recommendedStep: 'Siguiente paso recomendado:',
    chatTitle: 'Pregunta Sobre Tus Medicinas',
    chatSubtitle: 'Cada respuesta se verifica directamente con tu historial médico',
    readOutLoud: 'Leer en Voz Alta',
    onLabel: 'SÍ',
    offLabel: 'NO',
    commonQuestions: 'Preguntas frecuentes:',
    emptyChatTitle: 'Pregunta Sobre Tus Medicamentos',
    emptyChatDesc: 'Consulta tus dosis, alergias o si un analgésico como Advil es seguro con tus recetas actuales.',
    importantWarning: 'Alerta de Seguridad Importante',
    verifiedAgainstRecords: 'Verificado con Tu Historial',
    listen: 'Escuchar',
    stopAudio: 'Detener',
    whereFound: 'Dónde lo encontramos en tus registros:',
    sentToDoctor: 'Enviado al Médico',
    askPlaceholder: 'Escribe tu pregunta (ej. "¿Puedo tomar Advil con mis medicinas?")...',
    listeningPlaceholder: 'Escuchando... habla ahora',
    askButton: 'Preguntar',
    recordsTitle: 'Notas de Hospital y Clínica',
    searchNotesPlaceholder: 'Buscar notas...',
    myRecordsHeading: 'Mis Notas Médicas y Cambios Entre Consultas',
    myRecordsSubheading: 'Lee tus resúmenes clínicos completos y compara qué cambió entre visitas.',
    backToAsk: 'Volver a Preguntas',
    footerDisclaimer: 'Confirma siempre cualquier cambio médico con tu doctor o farmacéutico',
    presetAdvil: '¿Puedo tomar Advil / Ibuprofen para el dolor de rodilla?',
    presetInr: '¿Cuál es mi rango objetivo de INR?',
    presetAllergy: '¿Soy alérgico a algún medicamento?',
    presetWarfarin: '¿Qué dosis de Warfarin estoy tomando?',
    presetMetformin: '¿Qué dosis de Metformin estoy tomando?',
    presetPenicillin: '¿Soy alérgico a la penicilina?',
    presetTylenol: '¿Puedo tomar Acetaminophen para el dolor?',
    presetLisinopril: '¿Qué dosis de Lisinopril debo tomar?',
    presetPrn: '¿Por qué la línea 4 dice prn ???',
    presetPotassium: '¿Puedo tomar suplementos de potasio?',
    warningLeadDoNotTake: 'NO TOME ESTE ANALGÉSICO JUNTO CON SU ANTICOAGULANTE.',
    warningLeadBloodThinner: 'Alerta de Seguridad: Sus registros indican que toma Warfarin (anticoagulante). Combinar Ibuprofen/Advil aumenta gravemente el riesgo de hemorragia interna.',
    warningLeadEscalated: 'Esta alerta se ha enviado a su médico para recomendar una alternativa segura.',
  },
  ta: {
    brandSubtitle: 'உங்கள் மருந்துகளும் மருத்துவர் குறிப்புகளும் ஒன்றாகப் பாதுகாப்பானதா என சரிபார்க்கவும்',
    patientLabel: 'நோயாளி:',
    uploadRecords: 'ஆவணங்கள் பதிவேற்று',
    guide: 'வழிகாட்டி',
    advancedLab: 'தொழில்நுட்ப ஆய்வகம்',
    tabAsk: 'கேள்வி & சோதனை',
    tabMap: 'மருந்து வரைபடம்',
    tabSwaps: 'பாதுகாப்பான மாற்று',
    tabRecords: 'என் பதிவுகள்',
    tabDoctor: 'மருத்துவர் ஆய்வு',
    urgentFoundPrefix: 'அவசர மருந்து எச்சரிக்கை',
    urgentFoundSuffix: '— நோயாளி:',
    allSafePrefix: 'அனைத்து',
    allSafeSuffix: 'பாதுகாப்பாக உள்ளன',
    checkedAcross: 'சரிபார்க்கப்பட்டவை:',
    visitSingular: 'மருத்துவமனை வருகை',
    visitPlural: 'மருத்துவமனை வருகைகள்',
    readOriginalNotes: 'மூலக் குறிப்புகளைப் படி',
    seeSaferSwaps: 'பாதுகாப்பான மாற்றுகளைப் பார்',
    warningsTitle: 'மருந்து & ஒவ்வாமை எச்சரிக்கைகள்',
    urgentBadge: 'அவசரம்',
    showFullDetails: 'முழு விவரம்',
    compactView: 'சுருக்கமான பார்வை',
    noWarningsTitle: 'எந்த மருந்து எச்சரிக்கையும் இல்லை',
    noWarningsDesc: 'அனைத்து மருந்து அளவுகளும் ஒவ்வாமை தகவல்களும் சரியாகப் பொருந்துகின்றன.',
    foundInNotes: 'இந்த மருத்துவர் குறிப்புகளில் உள்ளது:',
    viewHighlightedNote: 'குறிப்பைப் பார்',
    whyMatters: 'ஏன் இது முக்கியம்:',
    recommendedStep: 'பரிந்துரைக்கப்படும் அடுத்த படி:',
    chatTitle: 'உங்கள் மருந்துகளைப் பற்றி கேளுங்கள்',
    chatSubtitle: 'ஒவ்வொரு பதிலும் உங்கள் மருத்துவப் பதிவுகளிலிருந்து சரிபார்க்கப்படுகிறது',
    readOutLoud: 'சத்தமாக வாசி',
    onLabel: 'ஆன்',
    offLabel: 'ஆஃப்',
    commonQuestions: 'பொதுவான கேள்விகள்:',
    emptyChatTitle: 'உங்கள் மருந்துகள் பற்றி கேளுங்கள்',
    emptyChatDesc: 'மருந்து அளவுகள், ஒவ்வாமை அல்லது Advil போன்ற வலி நிவாரணி பாதுகாப்பானதா எனக் கேளுங்கள்.',
    importantWarning: 'முக்கிய பாதுகாப்பு எச்சரிக்கை',
    verifiedAgainstRecords: 'பதிவுகளில் சரிபார்க்கப்பட்டது',
    listen: 'கேள்',
    stopAudio: 'நிறுத்து',
    whereFound: 'உங்கள் பதிவில் இது எங்கே உள்ளது:',
    sentToDoctor: 'மருத்துவருக்கு அனுப்பப்பட்டது',
    askPlaceholder: 'கேள்வி கேளுங்கள் (எ.கா. "நான் Advil எடுக்கலாமா?")...',
    listeningPlaceholder: 'கேட்கிறது... இப்போது பேசுங்கள்',
    askButton: 'கேள்',
    recordsTitle: 'மருத்துவமனை குறிப்புகள்',
    searchNotesPlaceholder: 'குறிப்புகளில் தேடு...',
    myRecordsHeading: 'என் மருத்துவக் குறிப்புகள் & மாற்றங்கள்',
    myRecordsSubheading: 'முழு மருத்துவமனை குறிப்புகளையும் வருகைகளுக்கு இடையேயான மாற்றங்களையும் பாருங்கள்.',
    backToAsk: 'கேள்வி பக்கத்திற்கு திரும்பு',
    footerDisclaimer: 'எந்த மருந்து மாற்றத்தையும் எப்போதும் உங்கள் மருத்துவருடன் உறுதிப்படுத்தவும்',
    presetAdvil: 'முழங்கால் வலிக்கு நான் Advil / Ibuprofen எடுக்கலாமா?',
    presetInr: 'எனது INR இலக்கு வரம்பு என்ன?',
    presetAllergy: 'எனக்கு ஏதேனும் மருந்து ஒவ்வாமை உள்ளதா?',
    presetWarfarin: 'நான் எவ்வளவு Warfarin அளவு எடுக்கிறேன்?',
    presetMetformin: 'நான் எவ்வளவு Metformin அளவு எடுக்கிறேன்?',
    presetPenicillin: 'எனக்கு பெனிசிலின் (Penicillin) ஒவ்வாமை உள்ளதா?',
    presetTylenol: 'வலிக்கு நான் Acetaminophen எடுக்கலாமா?',
    presetLisinopril: 'நான் Lisinopril எவ்வளவு எடுக்க வேண்டும்?',
    presetPrn: 'வரி 4 இல் prn ??? என்று ஏன் உள்ளது?',
    presetPotassium: 'நான் பொட்டாசியம் மாத்திரை எடுக்கலாமா?',
    warningLeadDoNotTake: 'இரத்த மெலிவு மருந்துடன் இந்த வலி நிவாரணியை எடுக்க வேண்டாம்.',
    warningLeadBloodThinner: 'பாதுகாப்பு எச்சரிக்கை: நீங்கள் Warfarin எடுத்துக்கொள்வதாகப் பதிவில் உள்ளது. அதனுடன் Ibuprofen/Advil எடுப்பது கடுமையான இரத்தக்கசிவு ஆபத்தை ஏற்படுத்தும்.',
    warningLeadEscalated: 'பாதுகாப்பான மாற்று மருந்துக்காக இந்த தகவல் உங்கள் மருத்துவருக்கு அனுப்பப்பட்டுள்ளது.',
  },
  zh: {
    brandSubtitle: '检查您的药物与病历记录搭配是否安全',
    patientLabel: '患者:',
    uploadRecords: '上传病历',
    guide: '导览',
    advancedLab: '高级实验室',
    tabAsk: '用药问答',
    tabMap: '药物关系图',
    tabSwaps: '安全替代方案',
    tabRecords: '我的病历',
    tabDoctor: '医生审核',
    urgentFoundPrefix: '项紧急用药警告',
    urgentFoundSuffix: '— 患者:',
    allSafePrefix: '全部',
    allSafeSuffix: '份记录安全',
    checkedAcross: '已交叉核对',
    visitSingular: '次就诊记录',
    visitPlural: '次就诊记录',
    readOriginalNotes: '查看原始病历',
    seeSaferSwaps: '查看安全替代',
    warningsTitle: '用药与过敏警告',
    urgentBadge: '紧急',
    showFullDetails: '展开详情',
    compactView: '精简视图',
    noWarningsTitle: '未发现用药冲突',
    noWarningsDesc: '跨就诊记录的所有剂量、过敏史和处方均核对一致。',
    foundInNotes: '在以下病历中发现（点击查看）：',
    viewHighlightedNote: '查看高亮原句',
    whyMatters: '潜在风险原因:',
    recommendedStep: '建议下一步操作:',
    chatTitle: '咨询您的用药安全',
    chatSubtitle: '每条回答均直接核对您的病历原文',
    readOutLoud: '语音播报',
    onLabel: '开启',
    offLabel: '关闭',
    commonQuestions: '常见问题:',
    emptyChatTitle: '安全咨询您的用药记录',
    emptyChatDesc: '询问剂量、过敏史，或止痛药（如 Advil）与当前处方同服是否安全。',
    importantWarning: '重要安全警告',
    verifiedAgainstRecords: '已根据病历核实',
    listen: '朗读',
    stopAudio: '停止',
    whereFound: '病历原文出处:',
    sentToDoctor: '已转交医生确认',
    askPlaceholder: '输入问题（例如："我能同时吃 Advil 止痛吗？"）...',
    listeningPlaceholder: '正在聆听... 请说话',
    askButton: '提问',
    recordsTitle: '医院与门诊记录',
    searchNotesPlaceholder: '搜索记录...',
    myRecordsHeading: '我的病历原文与就诊变化对比',
    myRecordsSubheading: '查看完整出院小结与门诊记录，并对比历次用药变化。',
    backToAsk: '返回用药问答',
    footerDisclaimer: '调整任何用药前，请务必与您的医生或药师确认',
    presetAdvil: '膝盖痛可以吃 Advil / Ibuprofen（布洛芬）吗？',
    presetInr: '我的 INR 目标范围是多少？',
    presetAllergy: '我对什么药物过敏吗？',
    presetWarfarin: '我目前服用多大剂量的 Warfarin（华法林）？',
    presetMetformin: '我目前服用多大剂量的 Metformin（二甲双胍）？',
    presetPenicillin: '我对青霉素 (Penicillin) 过敏吗？',
    presetTylenol: '疼痛可以服用对乙酰氨基酚 (Acetaminophen) 吗？',
    presetLisinopril: '我应该服用多少剂量的 Lisinopril？',
    presetPrn: '为什么第 4 行写着 prn ???',
    presetPotassium: '我可以服用补钾剂吗？',
    warningLeadDoNotTake: '请勿将此止痛药与抗凝药（华法林）同时服用。',
    warningLeadBloodThinner: '安全警报：病历显示您正在服用抗凝药 Warfarin。同时服用布洛芬 (Ibuprofen/Advil) 会大幅增加严重胃肠道出血风险。',
    warningLeadEscalated: '系统已自动将此冲突提交给您的医生，以建议更安全的替代止痛方案。',
  },
  fr: {
    brandSubtitle: 'Vérifiez si vos médicaments et comptes-rendus sont sûrs ensemble',
    patientLabel: 'Patient :',
    uploadRecords: 'Importer Dossiers',
    guide: 'Guide',
    advancedLab: 'Labo Avancé',
    tabAsk: 'Questions & Vérif',
    tabMap: 'Carte Médicaments',
    tabSwaps: 'Alternatives Sûres',
    tabRecords: 'Mes Dossiers',
    tabDoctor: 'Avis Médecin',
    urgentFoundPrefix: 'Alerte Médicament Urgente',
    urgentFoundSuffix: 'pour',
    allSafePrefix: 'Tous les',
    allSafeSuffix: 'Semblent Sûrs',
    checkedAcross: 'Vérifié sur',
    visitSingular: 'visite médicale',
    visitPlural: 'visites médicales',
    readOriginalNotes: 'Lire les Notes',
    seeSaferSwaps: 'Voir Alternatives',
    warningsTitle: 'Alertes Médicaments & Allergies',
    urgentBadge: 'Urgent',
    showFullDetails: 'Voir Détails',
    compactView: 'Vue Compacte',
    noWarningsTitle: 'Aucune Contradiction Détectée',
    noWarningsDesc: 'Toutes les doses, allergies et prescriptions concordent entre vos consultations.',
    foundInNotes: 'Trouvé dans ces notes (cliquer pour voir) :',
    viewHighlightedNote: 'Voir la ligne exacte',
    whyMatters: 'Pourquoi est-ce important :',
    recommendedStep: 'Action recommandée :',
    chatTitle: 'Questions sur Vos Médicaments',
    chatSubtitle: 'Chaque réponse est vérifiée directement dans vos dossiers médicaux',
    readOutLoud: 'Lecture Vocale',
    onLabel: 'OUI',
    offLabel: 'NON',
    commonQuestions: 'Questions fréquentes :',
    emptyChatTitle: 'Posez Vos Questions Médicales',
    emptyChatDesc: 'Vérifiez vos dosages, allergies ou si un antidouleur comme Advil est compatible avec votre traitement.',
    importantWarning: 'Alerte de Sécurité Importante',
    verifiedAgainstRecords: 'Vérifié dans Vos Dossiers',
    listen: 'Écouter',
    stopAudio: 'Arrêter',
    whereFound: 'Source dans vos dossiers :',
    sentToDoctor: 'Transmis au Médecin',
    askPlaceholder: 'Posez une question (ex. "Puis-je prendre de l\'Advil ?")...',
    listeningPlaceholder: 'Écoute en cours... parlez maintenant',
    askButton: 'Demander',
    recordsTitle: 'Notes d\'Hôpital et Clinique',
    searchNotesPlaceholder: 'Rechercher...',
    myRecordsHeading: 'Mes Notes Médicales & Changements Entre Visites',
    myRecordsSubheading: 'Consultez vos comptes-rendus complets et comparez les changements de traitement.',
    backToAsk: 'Retour aux Questions',
    footerDisclaimer: 'Confirmez toujours tout changement avec votre médecin ou pharmacien',
    presetAdvil: 'Puis-je prendre Advil / Ibuprofen pour mon mal de genou ?',
    presetInr: 'Quelle est ma plage cible d\'INR ?',
    presetAllergy: 'Suis-je allergique à quelque chose ?',
    presetWarfarin: 'Quelle dose de Warfarin est prescrite ?',
    presetMetformin: 'Quelle dose de Metformin dois-je prendre ?',
    presetPenicillin: 'Suis-je allergique à la pénicilline ?',
    presetTylenol: 'Puis-je prendre du paracétamol (Acetaminophen) ?',
    presetLisinopril: 'Quelle dose de Lisinopril dois-je prendre ?',
    presetPrn: 'Pourquoi la ligne 4 indique-t-elle prn ???',
    presetPotassium: 'Puis-je prendre des suppléments de potassium ?',
    warningLeadDoNotTake: 'NE PRENEZ PAS CET ANTI-INFLAMMATOIRE AVEC VOTRE ANTICOAGULANT.',
    warningLeadBloodThinner: 'Alerte Sécurité : Vous prenez un anticoagulant (Warfarin). L\'association avec l\'Ibuprofène/Advil entraîne un risque grave d\'hémorragie interne.',
    warningLeadEscalated: 'Cette alerte a été transmise à votre médecin pour proposer une alternative sûre.',
  },
};

/**
 * Normalizes multilingual patient queries so both the TypeScript client engine
 * and Python FastAPI backend recognize clinical concepts regardless of language.
 */
export function normalizeMultilingualQuery(query: string): string {
  const q = query.trim();
  const lower = q.toLowerCase();
  const hints: string[] = [];

  if (/एलर्जी|alerg|allerg|ஒவ்வாமை|过敏/.test(lower)) hints.push('allergy');
  if (/खुराक|कितनी|dosis|அளவு|剂量|combien/.test(lower)) hints.push('dose');
  if (/दर्द|advil|ibuprofen|बुप्रोफेन|布洛芬|ibuprofène/.test(lower)) hints.push('ibuprofen');
  if (/पोटैशियम|potasio|potassium|பொட்டாசியம்|补钾/.test(lower)) hints.push('potassium');
  if (/पेनिसिलिन|penicilina|penicillin|பெனிசிலின்|青霉素|pénicilline/.test(lower)) hints.push('penicillin');
  if (/acetaminophen|paracetamol|पैरासिटामोल|对乙酰氨基酚|paracétamol/.test(lower)) hints.push('acetaminophen');
  if (/prn|\?\?\?/.test(lower)) hints.push('prn ???');
  if (/inr|रक्तस्राव|sangrado/.test(lower)) hints.push('inr');

  if (hints.length === 0) return q;
  return `${q} (${hints.join(' ')})`;
}

/**
 * Translates key clinical intercept warnings cleanly while keeping exact drug names & record citations intact.
 */
export function localizeAnswerText(answerText: string, lang: SupportedLanguage): string {
  if (lang === 'en') return answerText;
  const t = TRANSLATIONS[lang];
  if (answerText.includes('DO NOT TAKE') && answerText.toLowerCase().includes('anticoagulant')) {
    return (
      `🛑 **${t.warningLeadDoNotTake}**\n\n` +
      `${t.warningLeadBloodThinner}\n\n` +
      `${t.warningLeadEscalated}\n\n` +
      `---\n` +
      answerText
    );
  }
  return answerText;
}
