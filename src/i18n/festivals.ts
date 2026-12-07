import { nameScript } from './names';
const rows=`ఉగాది|Ugadi|उगादि
వసంత నవరాత్రుల ప్రారంభం|Vasanta Navaratri begins|वसन्त नवरात्रि आरम्भ
శ్రీరామ నవమి|Sri Rama Navami|श्रीराम नवमी
హనుమజ్జయంతి (ఉత్తర భారత)|Hanuman Jayanti (North India)|हनुमान् जयन्ती (उत्तर भारत)
అక్షయ తృతీయ|Akshaya Tritiya|अक्षय तृतीया
నృసింహ జయంతి|Narasimha Jayanti|नृसिंह जयन्ती
బుద్ధ పౌర్ణమి|Buddha Purnima|बुद्ध पूर्णिमा
హనుమజ్జయంతి (తెలుగు)|Hanuman Jayanti (Telugu)|हनुमान् जयन्ती (तेलुगु)
జగన్నాథ రథయాత్ర|Jagannath Ratha Yatra|जगन्नाथ रथयात्रा
గురు పౌర్ణమి|Guru Purnima|गुरु पूर्णिमा
నాగ పంచమి|Naga Panchami|नाग पञ्चमी
రక్షాబంధన్|Raksha Bandhan|रक्षाबन्धन
శ్రీకృష్ణ జన్మాష్టమి|Sri Krishna Janmashtami|श्रीकृष्ण जन्माष्टमी
హరితాళిక వ్రతం|Hartalika Vrata|हरितालिका व्रत
వినాయక చవితి|Vinayaka Chaturthi|विनायक चतुर्थी
రాధాష్టమి|Radhashtami|राधाष्टमी
అనంత పద్మనాభ వ్రతం|Ananta Padmanabha Vrata|अनन्त पद्मनाभ व्रत
మహాలయ అమావాస్య|Mahalaya Amavasya|महालय अमावस्या
శరన్నవరాత్రుల ప్రారంభం|Sharad Navaratri begins|शरद् नवरात्रि आरम्भ
దుర్గాష్టమి|Durgashtami|दुर्गाष्टमी
మహానవమి|Maha Navami|महानवमी
విజయదశమి|Vijayadashami|विजयदशमी
శరత్ పౌర్ణమి|Sharad Purnima|शरद् पूर्णिमा
కర్వా చౌత్|Karwa Chauth|करवा चौथ
ధన త్రయోదశి|Dhana Trayodashi|धन त्रयोदशी
నరక చతుర్దశి|Naraka Chaturdashi|नरक चतुर्दशी
దీపావళి|Deepavali|दीपावली
బలి పాడ్యమి / గోవర్ధన పూజ|Bali Pratipada / Govardhan Puja|बलि प्रतिपदा / गोवर्धन पूजा
భగినీ హస్త భోజనం|Bhagini Hasta Bhojanam|भगिनी हस्त भोजन
నాగుల చవితి|Nagula Chavithi|नागुल चविति
ఛఠ్ పూజ|Chhath Puja|छठ पूजा
తులసీ వివాహం|Tulasi Vivaha|तुलसी विवाह
కార్తీక మాస పౌర్ణమి|Kartika Masam Purnima|कार्तिक मासम् पूर्णिमा
గీతా జయంతి|Gita Jayanti|गीता जयन्ती
దత్తాత్రేయ జయంతి|Dattatreya Jayanti|दत्तात्रेय जयन्ती
వసంత పంచమి|Vasanta Panchami|वसन्त पञ्चमी
రథ సప్తమి|Ratha Saptami|रथ सप्तमी
మహాశివరాత్రి|Maha Shivaratri|महाशिवरात्रि
హోలికా దహనం|Holika Dahana|होलिका दहन
వైకుంఠ ఏకాదశి|Vaikuntha Ekadashi|वैकुण्ठ एकादशी
మకర సంక్రాంతి|Makara Sankranti|मकर संक्रान्ति
వరలక్ష్మీ వ్రతం|Varalakshmi Vrata|वरलक्ष्मी व्रत
హోలీ|Holi|होली
కామద|Kamada|कामदा
మోహినీ|Mohini|मोहिनी
నిర్జల|Nirjala|निर्जला
శయనీ|Shayani|शयनी
పుత్రదా|Putrada|पुत्रदा
పరివర్తినీ|Parivartini|परिवर्तिनी
పాపాంకుశ|Papankusha|पापाङ्कुशा
ప్రబోధినీ|Prabodhini|प्रबोधिनी
మోక్షద|Mokshada|मोक्षदा
ఆమలకీ|Amalaki|आमलकी
వరూథినీ|Varuthini|वरूथिनी
అపరా|Apara|अपरा
యోగినీ|Yogini|योगिनी
కామికా|Kamika|कामिका
అజా|Aja|अजा
ఇందిరా|Indira|इन्दिरा
రమా|Rama|रमा
ఉత్పన్న|Utpanna|उत्पन्ना
సఫలా|Saphala|सफला
షట్తిలా|Shattila|षट्तिला
విజయా|Vijaya|विजया
పాపమోచనీ|Papamochani|पापमोचनी
పద్మినీ|Padmini|पद्मिनी
పరమా|Parama|परमा`.split('\n').map(row=>row.split('|'));
export function festivalTerms(language:string):Record<string,string>{return Object.fromEntries(rows.map(([key,roman,deva])=>[key,language==='en'?roman:nameScript(deva,language)]));}
