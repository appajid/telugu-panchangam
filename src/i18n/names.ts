import {months,tithis,nakshatras,yogas,karanas,samvatsaras} from '../engine/names';
import {rashis,ritus} from '../engine/daily-extras';
// These are names of the Telugu system, not a change to a regional calendar.
const groups:[readonly string[],string,string][]=[
 [months,'Chaitra Masam|Vaishakha Masam|Jyeshtha Masam|Ashadha Masam|Shravana Masam|Bhadrapada Masam|Ashwayuja Masam|Kartika Masam|Margashira Masam|Pushya Masam|Magha Masam|Phalguna Masam','चैत्र मासम्|वैशाख मासम्|ज्येष्ठ मासम्|आषाढ मासम्|श्रावण मासम्|भाद्रपद मासम्|आश्वयुज मासम्|कार्तिक मासम्|मार्गशिर मासम्|पुष्य मासम्|माघ मासम्|फाल्गुन मासम्'],
 [tithis,'Pratipada|Dvitiya|Tritiya|Chaturthi|Panchami|Shashthi|Saptami|Ashtami|Navami|Dashami|Ekadashi|Dvadashi|Trayodashi|Chaturdashi|Purnima','प्रतिपदा|द्वितीया|तृतीया|चतुर्थी|पञ्चमी|षष्ठी|सप्तमी|अष्टमी|नवमी|दशमी|एकादशी|द्वादशी|त्रयोदशी|चतुर्दशी|पूर्णिमा'],
 [nakshatras,'Ashwini|Bharani|Krittika|Rohini|Mrigashira|Ardra|Punarvasu|Pushya|Ashlesha|Magha|Purva Phalguni|Uttara Phalguni|Hasta|Chitra|Swati|Vishakha|Anuradha|Jyeshtha|Mula|Purva Ashadha|Uttara Ashadha|Shravana|Dhanishtha|Shatabhisha|Purva Bhadrapada|Uttara Bhadrapada|Revati','अश्विनी|भरणी|कृत्तिका|रोहिणी|मृगशिरा|आर्द्रा|पुनर्वसु|पुष्य|आश्लेषा|मघा|पूर्व फाल्गुनी|उत्तर फाल्गुनी|हस्त|चित्रा|स्वाती|विशाखा|अनुराधा|ज्येष्ठा|मूल|पूर्वाषाढा|उत्तराषाढा|श्रवण|धनिष्ठा|शतभिषा|पूर्व भाद्रपदा|उत्तर भाद्रपदा|रेवती'],
 [yogas,'Vishkambha|Priti|Ayushman|Saubhagya|Shobhana|Atiganda|Sukarma|Dhriti|Shula|Ganda|Vriddhi|Dhruva|Vyaghata|Harshana|Vajra|Siddhi|Vyatipata|Variyan|Parigha|Shiva|Siddha|Sadhya|Shubha|Shukla|Brahma|Indra|Vaidhriti','विष्कम्भ|प्रीति|आयुष्मान्|सौभाग्य|शोभन|अतिगण्ड|सुकर्म|धृति|शूल|गण्ड|वृद्धि|ध्रुव|व्याघात|हर्षण|वज्र|सिद्धि|व्यतीपात|वरीयान्|परिघ|शिव|सिद्ध|साध्य|शुभ|शुक्ल|ब्रह्म|ऐन्द्र|वैधृति'],
 [karanas,'Bava|Balava|Kaulava|Taitila|Garaja|Vanija|Vishti|Shakuni|Chatushpada|Naga|Kimstughna','बव|बालव|कौलव|तैतिल|गरज|वणिज|विष्टि|शकुनि|चतुष्पाद्|नाग|किंस्तुघ्न'],
 [samvatsaras,'Prabhava|Vibhava|Shukla|Pramoduta|Prajotpatti|Angirasa|Shrimukha|Bhava|Yuva|Dhata|Ishvara|Bahudhanya|Pramadi|Vikrama|Vrisha|Chitrabhanu|Svabhanu|Tarana|Parthiva|Vyaya|Sarvajit|Sarvadhari|Virodhi|Vikriti|Khara|Nandana|Vijaya|Jaya|Manmatha|Durmukhi|Hevilambi|Vilambi|Vikari|Sharvari|Plava|Shubhakrit|Shobhakrit|Krodhi|Vishvavasu|Parabhava|Plavanga|Kilaka|Saumya|Sadharana|Virodhikrit|Paridhavi|Pramadicha|Ananda|Rakshasa|Nala|Pingala|Kalayukti|Siddharthi|Raudri|Durmati|Dundubhi|Rudhirodgari|Raktakshi|Krodhana|Akshaya','प्रभव|विभव|शुक्ल|प्रमोदूत|प्रजोत्पत्ति|आङ्गीरस|श्रीमुख|भाव|युवा|धात|ईश्वर|बहुधान्य|प्रमादी|विक्रम|वृष|चित्रभानु|स्वभानु|तारण|पार्थिव|व्यय|सर्वजित्|सर्वधारी|विरोधी|विकृति|खर|नन्दन|विजय|जय|मन्मथ|दुर्मुखी|हेविलम्बि|विलम्बि|विकारी|शार्वरी|प्लव|शुभकृत्|शोभकृत्|क्रोधी|विश्वावसु|पराभव|प्लवङ्ग|कीलक|सौम्य|साधारण|विरोधिकृत्|परीधावी|प्रमादीच|आनन्द|राक्षस|नल|पिङ्गल|कालयुक्ति|सिद्धार्थी|रौद्री|दुर्मति|दुन्दुभि|रुधिरोद्गारी|रक्ताक्षी|क्रोधन|अक्षय'],
 [ritus,'Vasanta Ritu|Grishma Ritu|Varsha Ritu|Sharad Ritu|Hemanta Ritu|Shishira Ritu','वसन्त ऋतु|ग्रीष्म ऋतु|वर्षा ऋतु|शरद् ऋतु|हेमन्त ऋतु|शिशिर ऋतु'],
 [rashis,'Mesha|Vrishabha|Mithuna|Karkataka|Simha|Kanya|Tula|Vrischika|Dhanus|Makara|Kumbha|Mina','मेष|वृषभ|मिथुन|कर्कटक|सिंह|कन्या|तुला|वृश्चिक|धनुस्|मकर|कुम्भ|मीन'],
 [['అమావాస్య','శుక్ల','బహుళ','అధిక','ఉత్తరాయనం','దక్షిణాయనం','శ్వేతవరాహ','వైవస్వత','కలియుగం','కల్పం','మన్వంతరం','కలియుగం ప్రథమ పాదం','ఉద్వేగ','చర','లాభ','అమృత','కాల','శుభ','రోగ','పారణ'],'Amavasya|Shukla|Krishna|Adhika|Uttarayana|Dakshinayana|Shvetavaraha|Vaivasvata|Kali Yuga|Kalpa|Manvantara|Kali Yuga first quarter|Udvega|Chara|Labha|Amrita|Kala|Shubha|Roga|Parana','अमावस्या|शुक्ल|कृष्ण|अधिक|उत्तरायण|दक्षिणायन|श्वेतवराह|वैवस्वत|कलियुग|कल्प|मन्वन्तर|कलियुग प्रथम पाद|उद्वेग|चर|लाभ|अमृत|काल|शुभ|रोग|पारण'],
];
const offsets:Record<string,number>={bn:0x80,gu:0x180,pa:0x100,or:0x200,ta:0x280,kn:0x380,ml:0x400};
const tamil:Record<string,string>={'ख':'க','ग':'க','घ':'க','ङ':'ங','छ':'ச','ज':'ஜ','झ':'ஜ','ठ':'ட','ड':'ட','ढ':'ட','थ':'த','द':'த','ध':'த','फ':'ப','ब':'ப','भ':'ப','श':'ஶ','ष':'ஷ','ऋ':'ரு','ृ':'்ரு','ऐ':'ஐ','औ':'ஔ','ं':'ம்','ः':'ஃ'};
const punjabi:Record<string,string>={'श':'ਸ਼','ष':'ਸ਼','ऋ':'ਰਿ','ृ':'੍ਰਿ','ॄ':'੍ਰੀ','ः':'ਃ'};
export function nameScript(text:string,language:string):string {
 if(language==='hi'||language==='mr')return text;
 const offset=offsets[language];if(offset===undefined)return text;
 return [...text].map(c=>{
  if(language==='ta'&&tamil[c])return tamil[c];if(language==='pa'&&punjabi[c])return punjabi[c];
  if(language==='bn'&&c==='व')return 'ব';
  const n=c.codePointAt(0)!;return n>=0x0900&&n<=0x0963?String.fromCodePoint(n+offset):c;
 }).join('');
}
export function namedTerms(language:string) {
 const terms:Record<string,string>={};
 for(const [source,roman,devanagari] of groups){const values=(language==='en'?roman:devanagari).split('|');if(values.length!==source.length)throw new Error('Panchang name catalog length mismatch');source.forEach((key,i)=>terms[key]=language==='en'?values[i]:nameScript(values[i],language));}
 return terms;
}
