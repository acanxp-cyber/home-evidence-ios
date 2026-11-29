import { zhCN } from './ui-zh';
export interface LanguageOption { code:string; english:string; native:string; origins:string; rtl?:boolean; }
export const languages:LanguageOption[]=[
  {code:'en',english:'English',native:'English',origins:'United States / Canada'},
  {code:'es',english:'Spanish',native:'Español',origins:'Mexico, Cuba, El Salvador, Dominican Republic, Guatemala, Colombia, Honduras, Venezuela'},
  {code:'zh-CN',english:'Chinese (Simplified)',native:'简体中文',origins:'China'},
  {code:'zh-TW',english:'Chinese (Traditional)',native:'繁體中文',origins:'Taiwan / Hong Kong'},
  {code:'vi',english:'Vietnamese',native:'Tiếng Việt',origins:'Vietnam'},
  {code:'tl',english:'Tagalog / Filipino',native:'Tagalog',origins:'Philippines'},
  {code:'ko',english:'Korean',native:'한국어',origins:'South Korea'},
  {code:'de',english:'German',native:'Deutsch',origins:'Germany'},
  {code:'fr',english:'French',native:'Français',origins:'Canada / France / Haiti'},
  {code:'ht',english:'Haitian Creole',native:'Kreyòl ayisyen',origins:'Haiti'},
  {code:'pt',english:'Portuguese',native:'Português',origins:'Brazil'},
  {code:'ru',english:'Russian',native:'Русский',origins:'Russia / former Soviet countries'},
  {code:'hi',english:'Hindi',native:'हिन्दी',origins:'India'},
  {code:'ar',english:'Arabic',native:'العربية',origins:'Egypt / Iraq / other Arabic-speaking origins',rtl:true},
  {code:'ur',english:'Urdu',native:'اردو',origins:'Pakistan',rtl:true},
  {code:'bn',english:'Bengali',native:'বাংলা',origins:'Bangladesh'},
  {code:'gu',english:'Gujarati',native:'ગુજરાતી',origins:'India'},
  {code:'pa',english:'Punjabi',native:'ਪੰਜਾਬੀ',origins:'India / Pakistan'},
  {code:'te',english:'Telugu',native:'తెలుగు',origins:'India'},
  {code:'ta',english:'Tamil',native:'தமிழ்',origins:'India / Sri Lanka'},
  {code:'ja',english:'Japanese',native:'日本語',origins:'Japan'},
  {code:'it',english:'Italian',native:'Italiano',origins:'Italy'},
  {code:'pl',english:'Polish',native:'Polski',origins:'Poland'},
  {code:'uk',english:'Ukrainian',native:'Українська',origins:'Ukraine'},
  {code:'fa',english:'Persian / Farsi',native:'فارسی',origins:'Iran / Afghanistan',rtl:true},
  {code:'am',english:'Amharic',native:'አማርኛ',origins:'Ethiopia'},
  {code:'ne',english:'Nepali',native:'नेपाली',origins:'Nepal'},
  {code:'so',english:'Somali',native:'Soomaali',origins:'Somalia'},
  {code:'th',english:'Thai',native:'ไทย',origins:'Thailand'},
  {code:'my',english:'Burmese',native:'မြန်မာ',origins:'Myanmar'}
];
type Key='overview'|'portfolio'|'evidence'|'compare'|'case'|'documents'|'archive';
const en:Record<Key,string>={overview:'Overview',portfolio:'Property portfolio',evidence:'Evidence',compare:'Compare',case:'Deposit case',documents:'Documents',archive:'Home archive'};
const packs:Record<string,Record<Key,string>>={
  en,
  es:{overview:'Resumen',portfolio:'Propiedades',evidence:'Evidencia',compare:'Comparar',case:'Caso de depósito',documents:'Documentos',archive:'Archivo'},
  'zh-CN':{overview:'总览',portfolio:'房产组合',evidence:'证据记录',compare:'前后对比',case:'押金案件',documents:'文书资料',archive:'房屋档案'},
  'zh-TW':{overview:'總覽',portfolio:'房產組合',evidence:'證據記錄',compare:'前後對比',case:'押金案件',documents:'文件資料',archive:'房屋檔案'},
  vi:{overview:'Tổng quan',portfolio:'Danh mục nhà',evidence:'Bằng chứng',compare:'So sánh',case:'Tranh chấp tiền cọc',documents:'Tài liệu',archive:'Hồ sơ nhà'},
  tl:{overview:'Pangkalahatan',portfolio:'Mga ari-arian',evidence:'Ebidensya',compare:'Paghahambing',case:'Kaso ng deposito',documents:'Mga dokumento',archive:'Arkibo'},
  ko:{overview:'개요',portfolio:'부동산 포트폴리오',evidence:'증거',compare:'비교',case:'보증금 사건',documents:'문서',archive:'주택 기록'},
  de:{overview:'Übersicht',portfolio:'Immobilien',evidence:'Nachweise',compare:'Vergleich',case:'Kautionsfall',documents:'Dokumente',archive:'Hausarchiv'},
  fr:{overview:'Vue d’ensemble',portfolio:'Propriétés',evidence:'Preuves',compare:'Comparer',case:'Dossier de dépôt',documents:'Documents',archive:'Archives'},
  ht:{overview:'Apèsi',portfolio:'Pwopriyete',evidence:'Prèv',compare:'Konpare',case:'Dosye depo',documents:'Dokiman',archive:'Achiv kay'},
  pt:{overview:'Visão geral',portfolio:'Imóveis',evidence:'Evidências',compare:'Comparar',case:'Caso de caução',documents:'Documentos',archive:'Arquivo'},
  ru:{overview:'Обзор',portfolio:'Недвижимость',evidence:'Доказательства',compare:'Сравнение',case:'Депозит',documents:'Документы',archive:'Архив'},
  hi:{overview:'सारांश',portfolio:'संपत्तियां',evidence:'साक्ष्य',compare:'तुलना',case:'जमानत मामला',documents:'दस्तावेज़',archive:'होम अभिलेख'},
  ar:{overview:'نظرة عامة',portfolio:'العقارات',evidence:'الأدلة',compare:'مقارنة',case:'قضية الوديعة',documents:'المستندات',archive:'الأرشيف'},
  ur:{overview:'جائزہ',portfolio:'پراپرٹیز',evidence:'شواہد',compare:'موازنہ',case:'ڈپازٹ کیس',documents:'دستاویزات',archive:'ہوم آرکائیو'},
  bn:{overview:'সারসংক্ষেপ',portfolio:'সম্পত্তি',evidence:'প্রমাণ',compare:'তুলনা',case:'ডিপোজিট মামলা',documents:'নথি',archive:'হোম আর্কাইভ'},
  gu:{overview:'સારાંશ',portfolio:'મિલકતો',evidence:'પુરાવા',compare:'સરખામણી',case:'ડિપોઝિટ કેસ',documents:'દસ્તાવેજો',archive:'હોમ આર્કાઇવ'},
  pa:{overview:'ਸਾਰ',portfolio:'ਜਾਇਦਾਦ',evidence:'ਸਬੂਤ',compare:'ਤੁਲਨਾ',case:'ਡਿਪਾਜ਼ਿਟ ਕੇਸ',documents:'ਦਸਤਾਵੇਜ਼',archive:'ਹੋਮ ਆਰਕਾਈਵ'},
  te:{overview:'సారాంశం',portfolio:'ఆస్తులు',evidence:'ఆధారాలు',compare:'పోలిక',case:'డిపాజిట్ కేసు',documents:'పత్రాలు',archive:'హోమ్ ఆర్కైవ్'},
  ta:{overview:'சுருக்கம்',portfolio:'சொத்துகள்',evidence:'ஆதாரங்கள்',compare:'ஒப்பீடு',case:'டெபாசிட் வழக்கு',documents:'ஆவணங்கள்',archive:'வீட்டு காப்பகம்'},
  ja:{overview:'概要',portfolio:'物件ポートフォリオ',evidence:'証拠',compare:'比較',case:'デポジット案件',documents:'書類',archive:'住宅アーカイブ'},
  it:{overview:'Panoramica',portfolio:'Proprietà',evidence:'Prove',compare:'Confronta',case:'Caso deposito',documents:'Documenti',archive:'Archivio'},
  pl:{overview:'Przegląd',portfolio:'Nieruchomości',evidence:'Dowody',compare:'Porównanie',case:'Sprawa kaucji',documents:'Dokumenty',archive:'Archiwum'},
  uk:{overview:'Огляд',portfolio:'Нерухомість',evidence:'Докази',compare:'Порівняння',case:'Справа застави',documents:'Документи',archive:'Архів'},
  fa:{overview:'نمای کلی',portfolio:'املاک',evidence:'مدارک',compare:'مقایسه',case:'پرونده سپرده',documents:'اسناد',archive:'آرشیو خانه'},
  am:{overview:'ማጠቃለያ',portfolio:'ንብረቶች',evidence:'ማስረጃዎች',compare:'ማወዳደር',case:'የተቀማጭ ጉዳይ',documents:'ሰነዶች',archive:'የቤት መዝገብ'},
  ne:{overview:'सारांश',portfolio:'सम्पत्ति',evidence:'प्रमाण',compare:'तुलना',case:'धरौटी मुद्दा',documents:'कागजात',archive:'गृह अभिलेख'},
  so:{overview:'Guudmar',portfolio:'Hantida',evidence:'Caddeyn',compare:'Isbarbardhig',case:'Kiiska deebaajiga',documents:'Dukumenti',archive:'Kaydka guriga'},
  th:{overview:'ภาพรวม',portfolio:'พอร์ตอสังหาฯ',evidence:'หลักฐาน',compare:'เปรียบเทียบ',case:'คดีเงินมัดจำ',documents:'เอกสาร',archive:'คลังบ้าน'},
  my:{overview:'ခြုံငုံသုံးသပ်ချက်',portfolio:'အိမ်ခြံမြေစာရင်း',evidence:'သက်သေခံ',compare:'နှိုင်းယှဉ်ရန်',case:'အမုငြိမ်းအမှု',documents:'စာရွက်စာတမ်း',archive:'အိမ်မှတ်တမ်း'}
};
export const translate=(language:string,key:Key)=>packs[language]?.[key]||en[key];
export const isRtl=(language:string)=>!!languages.find(l=>l.code===language)?.rtl;
const AUTO_CACHE_KEY='home-evidence-ui-translations-v1';
let autoCache:Record<string,string>={};
try{autoCache=JSON.parse(localStorage.getItem(AUTO_CACHE_KEY)||'{}');}catch{autoCache={};}
export async function prefetchUITranslations(language:string,texts:string[]){
  if(language==='en'||language==='zh-CN')return false;
  const pending=[...new Set(texts)].filter(text=>text&&text.length<450&&!autoCache[`${language}:${text}`]&&/[A-Za-z]/.test(text));let changed=false;
  const chunks:string[][]=[];let chunk:string[]=[],length=0;
  for(const text of pending){if(length+text.length>350&&chunk.length){chunks.push(chunk);chunk=[];length=0;}chunk.push(text);length+=text.length+1;}if(chunk.length)chunks.push(chunk);
  for(const lines of chunks){try{const query=encodeURIComponent(lines.join('\n'));const response=await fetch(`https://api.mymemory.translated.net/get?q=${query}&langpair=en%7C${encodeURIComponent(language)}`);if(!response.ok)continue;const data=await response.json();const translated=String(data?.responseData?.translatedText||'').split(/\r?\n/);if(translated.length===lines.length){lines.forEach((text,i)=>{if(translated[i]?.trim()){autoCache[`${language}:${text}`]=translated[i].trim();changed=true;}});}}catch{/* Offline fallback remains English. */}}
  if(changed)try{localStorage.setItem(AUTO_CACHE_KEY,JSON.stringify(autoCache));}catch{/* Cache quota does not block the UI. */}
  return changed;
}
export const translateText=(language:string,text:string)=>{
  if(language==='en')return text;
  if(language==='zh-CN'){
    if(zhCN[text])return zhCN[text];
    return text.replace(/^Bedroom (\d+)$/,'卧室 $1').replace(/^Bathroom (\d+)$/,'卫生间 $1').replace(/^Bedroom (\d+) · overview$/,'卧室 $1 · 全景').replace(/^Bedroom (\d+) · walls & existing marks$/,'卧室 $1 · 墙面与既有痕迹').replace(/^Bedroom (\d+) · windows & screens$/,'卧室 $1 · 窗户与纱窗').replace(/^Bathroom (\d+) · fixtures & drainage$/,'卫生间 $1 · 固定装置与排水');
  }
  return autoCache[`${language}:${text}`]||text;
};
