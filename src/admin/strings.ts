import { createContext, useContext } from 'react';

export type Lang = 'en' | 'hi';

const en = {
  hello: 'Namaste',
  helloSub: 'What would you like to do today?',
  navHome: 'Home', navPhotos: 'Photos', navProducts: 'Products', navDetails: 'Details',
  tilePhotos: 'Website photos', tilePhotosSub: 'Change the big pictures',
  tileProducts: 'My products', tileProductsSub: 'Add, edit or remove clothes',
  tileDetails: 'Shop details', tileDetailsSub: 'Name, phone, address, timings',
  tileView: 'See my website', tileViewSub: 'How customers see it',
  preview: 'Preview my changes', previewSub: 'See it before it goes live',
  publish: 'Publish', publishNow: 'Publish to website',
  waiting1: '1 change waiting', waitingN: '{n} changes waiting',
  nothingWaiting: 'Everything is published ✓',
  discard: 'Undo all changes', discardAsk: 'Go back to what is live on the website? Your waiting changes will be removed.', yes: 'Yes, undo them', no: 'No, keep them',
  sending: 'Sending your changes…', building: 'Updating your website… this takes about a minute.',
  live: 'Done! Your website is updated.', viewLive: 'See website',
  errNet: 'No internet right now. Don’t worry — your changes are safe on this phone. Try again later.',
  errKey: 'The secret key on this phone isn’t working. Ask the person who set this up to give you a new one.',
  errPerm: 'The secret key is not allowed to save changes yet. Ask the person who set this up to open the key on GitHub and set “Contents” to “Read and write” for this website. Your changes are safe on this phone.',
  errGeneric: 'Something went wrong. Your changes are safe on this phone. Please try again.',
  errBuild: 'The website could not be updated. Please try again, or ask for help.',
  retry: 'Try again',
  photosTitle: 'Website photos', photosHint: 'Tap “Change photo” to pick a new picture from your phone.',
  slotHero1: 'Main photo', slotHero1Hint: 'The big picture at the very top. A tall photo of one outfit looks best.',
  slotHero2: 'Second photo', slotHero2Hint: 'The smaller picture beside it.',
  slotHero3: 'Round photo', slotHero3Hint: 'The little round picture. Try a close-up of fabric.',
  slotStory: 'Photo for “Our story”', slotStoryHint: 'A photo of you or the shop.',
  changePhoto: 'Change photo', addPhoto: 'Tap to add a photo', movePhoto: 'Move picture',
  editorTitle: 'Position your photo', editorHint: 'Drag the picture to choose which part shows.', usePhoto: 'Use this photo', cancel: 'Cancel', working: 'Getting your photo ready…',
  productsTitle: 'My products', addPiece: '+ Add a piece', noProducts: 'No products yet. Tap “Add a piece” to start.',
  badgeHidden: 'Hidden', badgeSold: 'Sold', badgeNew: 'New',
  newPiece: 'New piece', editPiece: 'Edit piece',
  fPhoto: 'Photo', fName: 'Name', fNamePh: 'e.g. Red silk saree', fPrice: 'Price (optional)', fPricePh: 'e.g. 4500', fPriceHint: 'Leave empty if you don’t want to show a price.',
  fCategory: 'Type', fNewCat: '+ New type', fNewCatPh: 'Type name', add: 'Add',
  fDetails: 'Details (optional)', fDetailsPh: 'Fabric, colour, sizes, anything customers should know',
  tShow: 'Show on website', tNew: 'Mark as “New”', tSold: 'Sold out',
  save: 'Save', saved: 'Saved', needName: 'Please type a name', needPhoto: 'Please add a photo',
  del: 'Delete this piece', deleted: 'Piece deleted', undo: 'Undo',
  detailsTitle: 'Shop details', dName: 'Shop name', dTagline: 'Short line under the name', dTaglineHi: 'Same line in Hindi', dQuote: 'Favourite line', dStory: 'Your story',
  dWhats: 'WhatsApp number', dWhatsHint: 'Customers will message this number.', dInsta: 'Instagram name', dAddr: 'Shop address', dHours: 'Opening hours', dMap: 'Google Maps link (optional)',
  catsTitle: 'Types of clothes', catsHint: 'These become the filter buttons on your website.', catInUse: 'Some products are in this type — move or delete them first.',
  lockedTitle: 'Enter your PIN', wrongPin: 'That PIN is not right. Try again.',
  lock: 'Lock',
  setupTitle: 'First-time setup', setupStep1: 'Paste the secret key', setupHelp: 'This is a one-time step. The key lets this phone save changes to the website.', setupBtn: 'Check key', checking: 'Checking…',
  setupBad: 'That key doesn’t work. Please check you copied all of it.', setupNoAccess: 'The key works but cannot edit this website. It needs “Contents: Read and write” permission for this repository.',
  setupPin: 'Choose a 4-digit PIN', setupPinSub: 'You will use it each time you open the admin.', setupPin2: 'Type the PIN again', pinMismatch: 'The two PINs are different. Let’s start again.',
  demo: 'Demo mode — changes stay on this device only.',
  langSwitch: 'हिन्दी',
  viewSite: 'Open website',
  forgetKey: 'Remove key from this phone',
};

const hi: typeof en = {
  hello: 'नमस्ते',
  helloSub: 'आज आप क्या करना चाहेंगी?',
  navHome: 'होम', navPhotos: 'फ़ोटो', navProducts: 'कपड़े', navDetails: 'जानकारी',
  tilePhotos: 'वेबसाइट की फ़ोटो', tilePhotosSub: 'बड़ी तस्वीरें बदलें',
  tileProducts: 'मेरे कपड़े', tileProductsSub: 'कपड़े जोड़ें, बदलें या हटाएँ',
  tileDetails: 'दुकान की जानकारी', tileDetailsSub: 'नाम, फ़ोन, पता, समय',
  tileView: 'मेरी वेबसाइट देखें', tileViewSub: 'ग्राहकों को कैसी दिखती है',
  preview: 'बदलाव पहले देखें', previewSub: 'लाइव होने से पहले देखें',
  publish: 'प्रकाशित करें', publishNow: 'वेबसाइट पर डालें',
  waiting1: '1 बदलाव इंतज़ार में', waitingN: '{n} बदलाव इंतज़ार में',
  nothingWaiting: 'सब कुछ प्रकाशित है ✓',
  discard: 'सारे बदलाव वापस लें', discardAsk: 'वेबसाइट पर जो अभी है, उस पर लौटें? इंतज़ार वाले बदलाव हट जाएँगे।', yes: 'हाँ, वापस लें', no: 'नहीं, रहने दें',
  sending: 'आपके बदलाव भेज रहे हैं…', building: 'वेबसाइट अपडेट हो रही है… करीब एक मिनट लगेगा।',
  live: 'हो गया! आपकी वेबसाइट अपडेट हो गई।', viewLive: 'वेबसाइट देखें',
  errNet: 'अभी इंटरनेट नहीं है। चिंता न करें — आपके बदलाव इस फ़ोन में सुरक्षित हैं। बाद में फिर कोशिश करें।',
  errKey: 'इस फ़ोन की गुप्त चाबी काम नहीं कर रही। जिसने यह सेट किया था उनसे नई चाबी माँगें।',
  errPerm: 'इस चाबी को बदलाव सेव करने की अनुमति नहीं है। जिसने यह सेट किया था उनसे कहें कि GitHub पर चाबी खोलकर “Contents” को “Read and write” कर दें। आपके बदलाव फ़ोन में सुरक्षित हैं।',
  errGeneric: 'कुछ गड़बड़ हो गई। आपके बदलाव फ़ोन में सुरक्षित हैं। कृपया फिर कोशिश करें।',
  errBuild: 'वेबसाइट अपडेट नहीं हो पाई। फिर कोशिश करें या मदद माँगें।',
  retry: 'फिर कोशिश करें',
  photosTitle: 'वेबसाइट की फ़ोटो', photosHint: 'अपने फ़ोन से नई तस्वीर चुनने के लिए “फ़ोटो बदलें” दबाएँ।',
  slotHero1: 'मुख्य फ़ोटो', slotHero1Hint: 'सबसे ऊपर की बड़ी तस्वीर। एक पोशाक की लंबी फ़ोटो सबसे अच्छी लगती है।',
  slotHero2: 'दूसरी फ़ोटो', slotHero2Hint: 'उसके पास वाली छोटी तस्वीर।',
  slotHero3: 'गोल फ़ोटो', slotHero3Hint: 'छोटी गोल तस्वीर। कपड़े का क्लोज़-अप अच्छा लगेगा।',
  slotStory: '“हमारी कहानी” की फ़ोटो', slotStoryHint: 'आपकी या दुकान की फ़ोटो।',
  changePhoto: 'फ़ोटो बदलें', addPhoto: 'फ़ोटो जोड़ने के लिए दबाएँ', movePhoto: 'तस्वीर खिसकाएँ',
  editorTitle: 'फ़ोटो सही जगह लगाएँ', editorHint: 'तस्वीर को खिसकाकर चुनें कि कौन-सा हिस्सा दिखे।', usePhoto: 'यही फ़ोटो लगाएँ', cancel: 'रद्द करें', working: 'फ़ोटो तैयार हो रही है…',
  productsTitle: 'मेरे कपड़े', addPiece: '+ नया कपड़ा जोड़ें', noProducts: 'अभी कोई कपड़ा नहीं। “नया कपड़ा जोड़ें” दबाएँ।',
  badgeHidden: 'छिपा हुआ', badgeSold: 'बिक गया', badgeNew: 'नया',
  newPiece: 'नया कपड़ा', editPiece: 'कपड़ा बदलें',
  fPhoto: 'फ़ोटो', fName: 'नाम', fNamePh: 'जैसे: लाल सिल्क साड़ी', fPrice: 'दाम (ज़रूरी नहीं)', fPricePh: 'जैसे: 4500', fPriceHint: 'दाम नहीं दिखाना हो तो खाली छोड़ें।',
  fCategory: 'किस्म', fNewCat: '+ नई किस्म', fNewCatPh: 'किस्म का नाम', add: 'जोड़ें',
  fDetails: 'जानकारी (ज़रूरी नहीं)', fDetailsPh: 'कपड़ा, रंग, साइज़ — जो ग्राहक को जानना चाहिए',
  tShow: 'वेबसाइट पर दिखाएँ', tNew: '“नया” का निशान लगाएँ', tSold: 'बिक गया',
  save: 'सेव करें', saved: 'सेव हो गया', needName: 'कृपया नाम लिखें', needPhoto: 'कृपया फ़ोटो जोड़ें',
  del: 'यह कपड़ा हटाएँ', deleted: 'कपड़ा हटा दिया', undo: 'वापस लाएँ',
  detailsTitle: 'दुकान की जानकारी', dName: 'दुकान का नाम', dTagline: 'नाम के नीचे की छोटी पंक्ति', dTaglineHi: 'वही पंक्ति हिन्दी में', dQuote: 'पसंदीदा पंक्ति', dStory: 'आपकी कहानी',
  dWhats: 'व्हाट्सऐप नंबर', dWhatsHint: 'ग्राहक इसी नंबर पर संदेश करेंगे।', dInsta: 'इंस्टाग्राम नाम', dAddr: 'दुकान का पता', dHours: 'खुलने का समय', dMap: 'गूगल मैप्स लिंक (ज़रूरी नहीं)',
  catsTitle: 'कपड़ों की किस्में', catsHint: 'ये आपकी वेबसाइट पर छाँटने वाले बटन बनते हैं।', catInUse: 'इस किस्म में कपड़े हैं — पहले उन्हें बदलें या हटाएँ।',
  lockedTitle: 'अपना PIN डालें', wrongPin: 'PIN सही नहीं है। फिर कोशिश करें।',
  lock: 'ताला लगाएँ',
  setupTitle: 'पहली बार का सेटअप', setupStep1: 'गुप्त चाबी पेस्ट करें', setupHelp: 'यह सिर्फ़ एक बार करना है। इस चाबी से यह फ़ोन वेबसाइट में बदलाव सेव कर पाएगा।', setupBtn: 'चाबी जाँचें', checking: 'जाँच रहे हैं…',
  setupBad: 'यह चाबी काम नहीं कर रही। देखें कि पूरी कॉपी हुई है।', setupNoAccess: 'चाबी चल रही है पर इस वेबसाइट में बदलाव नहीं कर सकती। उसे “Contents: Read and write” अनुमति चाहिए।',
  setupPin: '4 अंकों का PIN चुनें', setupPinSub: 'हर बार एडमिन खोलने पर यह डालना होगा।', setupPin2: 'PIN फिर से डालें', pinMismatch: 'दोनों PIN अलग हैं। फिर से शुरू करें।',
  demo: 'डेमो मोड — बदलाव सिर्फ़ इसी डिवाइस पर रहेंगे।',
  langSwitch: 'English',
  viewSite: 'वेबसाइट खोलें',
  forgetKey: 'इस फ़ोन से चाबी हटाएँ',
};

export const STRINGS = { en, hi };
export type Key = keyof typeof en;

export const LangCtx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: 'en', setLang: () => {} });

export function useT() {
  const { lang } = useContext(LangCtx);
  return (k: Key, vars?: Record<string, string | number>) => {
    let s: string = STRINGS[lang][k];
    if (vars) for (const [a, b] of Object.entries(vars)) s = s.replace(`{${a}}`, String(b));
    return s;
  };
}
