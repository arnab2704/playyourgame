// PROTOTYPE - NOT FOR PRODUCTION
// Question: Do movement, combat and astras feel great together for ten minutes?
// Date: 2026-12-31
// Sanskrit names, and verses from the old books with their meaning and where they stand.
'use strict';

const DEV = {
  'The Dandaka Trial': 'दण्डकारण्यम्', Panchavati: 'पञ्चवटी', 'The Ashram of Agastya': 'अगस्त्याश्रमः', 'The Altar of Agni': 'अग्निवेदी', 'The Steps of Varuna': 'वरुणतीर्थम्', 'The Pillar of Indra': 'इन्द्रस्तम्भः', 'The Peak of Vayu': 'वायुशिखरम्', 'The Well of the Nagas': 'नागकूपः', 'The Bone Hollow': 'अस्थिगह्वरम्', 'The Iron Camp': 'लोहशिबिरम्', 'The Hollow of Shades': 'छायागह्वरम्', Janasthana: 'जनस्थानम्', 'The Drowned Moon': 'निमग्नचन्द्रः',
  Viradha: 'विराधः', Dushana: 'दूषणः', Trishira: 'त्रिशिराः', Khara: 'खरः', Kumbha: 'कुम्भः', Nikumbha: 'निकुम्भः', 'Kumbha and Nikumbha': 'कुम्भनिकुम्भौ',
  Yoddha: 'योद्धा', Rathi: 'रथी', Atirathi: 'अतिरथी', Maharathi: 'महारथी',
};
/** verse, meaning, source */
const VERSES = {
  start: ['प्रविश्य तु महारण्यं दण्डकारण्यमात्मवान् । ददर्श रामो दुर्धर्षस्तापसाश्रममण्डलम् ॥', '', 'Valmiki Ramayana, Aranya Kanda 1.1'],
  gate: ['रामो विग्रहवान् धर्मः साधुः सत्यपराक्रमः ।', '', 'Valmiki Ramayana, Aranya Kanda 37.13'],
  agastya: ['आदित्यहृदयं पुण्यं सर्वशत्रुविनाशनम् ।', 'The holy Heart of the Sun, destroyer of every foe', 'Aditya Hridaya, taught to Rama by Agastya'],
  agni: ['अग्निमीळे पुरोहितं यज्ञस्य देवमृत्विजम् ।', 'I praise Agni, the priest, the god of the offering', 'Rigveda 1.1.1'],
  vayu: ['वायवा याहि दर्शतेमे सोमा अरंकृताः ।', 'Come, Vayu, beautiful one; the soma is made ready', 'Rigveda 1.2.1'],
  varuna: ['इमं मे वरुण श्रुधी हवमद्या च मृळय ।', 'Hear this call of mine, Varuna, and be gracious today', 'Rigveda 1.25.19'],
  indra: ['इन्द्रस्य नु वीर्याणि प्र वोचं यानि चकार प्रथमानि वज्री ।', 'Now I tell the brave deeds of Indra, the first that the thunder-bearer did', 'Rigveda 1.32.1'],
  naga: ['नमो अस्तु सर्पेभ्यो ये के च पृथिवीमनु ।', 'Homage to the serpents, all who move along the earth', 'Yajurveda 13.6'],
  moon: ['कालोऽस्मि लोकक्षयकृत्प्रवृद्धः ।', 'I am Time, grown great, who brings the worlds to their end', 'Bhagavad Gita 11.32'],
};
