import type { Language } from './model'

// The one source for Privacy and Terms. The public web pages must be built from this file too.
// It describes what this version does. Change it, and the date, in the same PR as any analytics, push or purchase.
export const legalUpdated = '2027-01-01'

type Section = { heading: string; text: string[] }

export const privacy: Record<Language, Section[]> = {
  en: [
    {
      heading: 'In short',
      text: ['Your readings and bills stay on your phone unless you share one yourself. BillPro never sends them to us.'],
    },
    {
      heading: 'What is kept on your phone',
      text: [
        'The meter readings, units, billing days, estimates and actual bills you enter, and the language you chose.',
        'They are not copied to Google cloud backup. If you remove BillPro or lose your phone, they are gone.',
      ],
    },
    {
      heading: 'What we collect',
      text: [
        'Nothing. This version has no account, advertising, analytics or crash reports.',
        'If a later version adds any of these, this page will change first and say what is sent and how to turn it off.',
      ],
    },
    {
      heading: 'Sharing a bill',
      text: [
        'If you choose to share a bill, BillPro makes a picture of it and gives it only to the app you pick, such as WhatsApp. That app’s own privacy policy then applies.',
      ],
    },
    {
      heading: 'Links',
      text: ['The link to the PUCSL website opens in your browser. That website has its own privacy policy.'],
    },
    {
      heading: 'Delete your data',
      text: [
        'To delete one bill, open it and choose Delete this bill.',
        'To delete everything, clear the storage of BillPro in your phone’s settings, or uninstall the app.',
      ],
    },
  ],
  si: [
    {
      heading: 'කෙටියෙන්',
      text: ['ඔබම බෙදා නොගන්නේ නම්, ඔබේ කියවීම් සහ බිල්පත් ඔබේ දුරකථනයේම පවතී. BillPro කිසි විටෙක ඒවා අපට යවන්නේ නැත.'],
    },
    {
      heading: 'ඔබේ දුරකථනයේ තබා ගන්නා දේ',
      text: [
        'ඔබ ඇතුළත් කරන මීටර කියවීම්, ඒකක, බිල් දින ගණන, ඇස්තමේන්තු සහ සත්‍ය බිල්පත්, සහ ඔබ තෝරාගත් භාෂාව.',
        'ඒවා Google cloud උපස්ථයට පිටපත් නොවේ. ඔබ BillPro ඉවත් කළහොත් හෝ දුරකථනය නැති වුවහොත්, ඒවා ද නැති වේ.',
      ],
    },
    {
      heading: 'අප රැස් කරන දේ',
      text: [
        'කිසිවක් නැත. මෙම අනුවාදයේ ගිණුම්, දැන්වීම්, භාවිත විශ්ලේෂණ හෝ බිඳවැටීම් වාර්තා නැත.',
        'පසු අනුවාදයකට මේවායින් එකක් එක් කළහොත්, පළමුව මෙම පිටුව වෙනස් කර, යවන දේ සහ එය නවත්වන ආකාරය සඳහන් කරමු.',
      ],
    },
    {
      heading: 'බිල්පතක් බෙදාගැනීම',
      text: [
        'ඔබ බිල්පතක් බෙදාගැනීමට තෝරාගත්තොත්, BillPro එහි පින්තූරයක් සාදා ඔබ තෝරන යෙදුමට පමණක් ලබා දෙයි. උදාහරණයක් ලෙස WhatsApp. ඉන්පසු එම යෙදුමේ පෞද්ගලිකත්ව ප්‍රතිපත්තිය අදාළ වේ.',
      ],
    },
    {
      heading: 'සබැඳි',
      text: ['PUCSL වෙබ් අඩවියට යන සබැඳිය ඔබේ බ්‍රව්සරයේ විවෘත වේ. එම වෙබ් අඩවියට වෙනම පෞද්ගලිකත්ව ප්‍රතිපත්තියක් ඇත.'],
    },
    {
      heading: 'ඔබේ දත්ත මකන්න',
      text: [
        'එක් බිල්පතක් මැකීමට, එය විවෘත කර මකන බොත්තම තෝරන්න.',
        'සියල්ල මැකීමට, දුරකථනයේ සැකසුම් තුළ BillPro හි ගබඩාව හිස් කරන්න, නැතහොත් යෙදුම ඉවත් කරන්න.',
      ],
    },
  ],
  ta: [
    {
      heading: 'சுருக்கமாக',
      text: ['நீங்களே பகிராத வரை, உங்கள் அளவீடுகளும் கட்டணங்களும் உங்கள் தொலைபேசியிலேயே இருக்கும். BillPro அவற்றை எங்களுக்கு ஒருபோதும் அனுப்பாது.'],
    },
    {
      heading: 'உங்கள் தொலைபேசியில் சேமிக்கப்படுபவை',
      text: [
        'நீங்கள் உள்ளிடும் மீட்டர் அளவீடுகள், அலகுகள், கட்டண நாட்கள், மதிப்பீடுகள், உண்மையான கட்டணங்கள், நீங்கள் தேர்ந்தெடுத்த மொழி.',
        'அவை Google cloud காப்புப்பிரதிக்கு நகலெடுக்கப்படாது. BillPro ஐ நீக்கினாலோ தொலைபேசியை இழந்தாலோ அவையும் போய்விடும்.',
      ],
    },
    {
      heading: 'நாங்கள் சேகரிப்பவை',
      text: [
        'எதுவும் இல்லை. இந்தப் பதிப்பில் கணக்கு, விளம்பரம், பயன்பாட்டுப் பகுப்பாய்வு, செயலிழப்பு அறிக்கைகள் எதுவும் இல்லை.',
        'பின்னர் இவற்றில் ஒன்று சேர்க்கப்பட்டால், முதலில் இந்தப் பக்கம் மாறும். என்ன அனுப்பப்படுகிறது, எப்படி நிறுத்துவது என்பதும் இங்கே இருக்கும்.',
      ],
    },
    {
      heading: 'கட்டணத்தைப் பகிர்தல்',
      text: [
        'நீங்கள் ஒரு கட்டணத்தைப் பகிரத் தேர்ந்தெடுத்தால், BillPro அதன் படத்தை உருவாக்கி நீங்கள் தேர்ந்தெடுக்கும் செயலிக்கு மட்டும் கொடுக்கும். உதாரணமாக WhatsApp. பின்னர் அந்தச் செயலியின் தனியுரிமைக் கொள்கை பொருந்தும்.',
      ],
    },
    {
      heading: 'இணைப்புகள்',
      text: ['PUCSL இணையதள இணைப்பு உங்கள் உலாவியில் திறக்கும். அந்த இணையதளத்திற்குத் தனி தனியுரிமைக் கொள்கை உள்ளது.'],
    },
    {
      heading: 'உங்கள் தரவை நீக்குதல்',
      text: [
        'ஒரு கட்டணத்தை நீக்க, அதைத் திறந்து நீக்கும் பொத்தானைத் தேர்ந்தெடுக்கவும்.',
        'அனைத்தையும் நீக்க, தொலைபேசி அமைப்புகளில் BillPro இன் சேமிப்பகத்தை அழிக்கவும் அல்லது செயலியை நீக்கவும்.',
      ],
    },
  ],
}

export const terms: Record<Language, Section[]> = {
  en: [
    {
      heading: 'Results are estimates',
      text: [
        'BillPro works out an estimate from what you enter and the published domestic rates. Your official bill may differ.',
        'Always pay the amount on your official bill. Do not use an estimate as proof of what you owe.',
      ],
    },
    {
      heading: 'Rates can change',
      text: ['The app shows the date its rates took effect. Estimates may be wrong until the app is updated with new rates.'],
    },
    {
      heading: 'No payments',
      text: ['You cannot pay a bill in BillPro. We never ask for your card, bank or utility account details.'],
    },
    {
      heading: 'An independent app',
      text: [
        'BillPro is not affiliated with, endorsed by or representing the Government of Sri Lanka, PUCSL, EDL, CEB, LECO or NWSDB.',
      ],
    },
    {
      heading: 'Price',
      text: [
        'This version is free and has nothing to buy. If a paid version is added later, you will see the price and what it includes before you pay.',
      ],
    },
    {
      heading: 'Your records',
      text: ['Your bills are saved only on your phone, so keep your official bills. We cannot recover bills that are deleted or lost.'],
    },
  ],
  si: [
    {
      heading: 'ප්‍රතිඵල ඇස්තමේන්තු පමණි',
      text: [
        'BillPro ඔබ ඇතුළත් කරන දත්ත සහ ප්‍රකාශිත ගෘහස්ථ ගාස්තු මත ඇස්තමේන්තුවක් ගණනය කරයි. ඔබේ නිල බිල්පත වෙනස් විය හැක.',
        'සෑම විටම නිල බිල්පතේ මුදල ගෙවන්න. ඔබ ගෙවිය යුතු මුදලට සාක්ෂියක් ලෙස ඇස්තමේන්තුව භාවිත නොකරන්න.',
      ],
    },
    {
      heading: 'ගාස්තු වෙනස් විය හැක',
      text: ['ගාස්තු බලාත්මක වූ දිනය යෙදුම පෙන්වයි. නව ගාස්තු සමඟ යෙදුම යාවත්කාලීන වන තුරු ඇස්තමේන්තු වැරදි විය හැක.'],
    },
    {
      heading: 'ගෙවීම් නැත',
      text: ['BillPro තුළ බිල්පත් ගෙවිය නොහැක. අපි කිසි විටෙක ඔබේ කාඩ්පත්, බැංකු හෝ සේවා ගිණුම් විස්තර ඉල්ලන්නේ නැත.'],
    },
    {
      heading: 'ස්වාධීන යෙදුමක්',
      text: [
        'BillPro ශ්‍රී ලංකා රජයට, PUCSL, EDL, CEB, LECO හෝ NWSDB ආයතනවලට සම්බන්ධ නැත, ඔවුන්ගේ අනුමැතිය ලබා නැත, ඔවුන් නියෝජනය කරන්නේ ද නැත.',
      ],
    },
    {
      heading: 'මිල',
      text: [
        'මෙම අනුවාදය නොමිලේ වන අතර මිලදී ගැනීමට කිසිවක් නැත. පසුව ගෙවන අනුවාදයක් එක් කළහොත්, ගෙවීමට පෙර මිල සහ එයට ඇතුළත් දේ ඔබට පෙනේ.',
      ],
    },
    {
      heading: 'ඔබේ වාර්තා',
      text: ['ඔබේ බිල්පත් සුරැකෙන්නේ ඔබේ දුරකථනයේ පමණි. එබැවින් නිල බිල්පත් තබා ගන්න. මැකූ හෝ නැති වූ බිල්පත් අපට ආපසු ලබා දිය නොහැක.'],
    },
  ],
  ta: [
    {
      heading: 'முடிவுகள் மதிப்பீடுகள் மட்டுமே',
      text: [
        'நீங்கள் உள்ளிடுவதையும் வெளியிடப்பட்ட வீட்டுக் கட்டண விகிதங்களையும் கொண்டு BillPro மதிப்பிடுகிறது. உங்கள் அதிகாரப்பூர்வ கட்டணம் மாறுபடலாம்.',
        'எப்போதும் அதிகாரப்பூர்வ கட்டணப் பட்டியலில் உள்ள தொகையைச் செலுத்துங்கள். மதிப்பீட்டை ஆதாரமாகப் பயன்படுத்த வேண்டாம்.',
      ],
    },
    {
      heading: 'விகிதங்கள் மாறலாம்',
      text: ['விகிதங்கள் நடைமுறைக்கு வந்த தேதியைச் செயலி காட்டுகிறது. புதிய விகிதங்களுடன் செயலி புதுப்பிக்கப்படும் வரை மதிப்பீடுகள் தவறாக இருக்கலாம்.'],
    },
    {
      heading: 'பணம் செலுத்த முடியாது',
      text: ['BillPro இல் கட்டணம் செலுத்த முடியாது. உங்கள் அட்டை, வங்கி அல்லது சேவைக் கணக்கு விவரங்களை நாங்கள் ஒருபோதும் கேட்கமாட்டோம்.'],
    },
    {
      heading: 'சுயாதீன செயலி',
      text: [
        'BillPro இலங்கை அரசாங்கம், PUCSL, EDL, CEB, LECO அல்லது NWSDB உடன் இணைக்கப்படவில்லை, அவர்களால் அங்கீகரிக்கப்படவில்லை, அவர்களைப் பிரதிநிதித்துவப்படுத்தவும் இல்லை.',
      ],
    },
    {
      heading: 'விலை',
      text: [
        'இந்தப் பதிப்பு இலவசம், வாங்க எதுவும் இல்லை. பின்னர் கட்டணப் பதிப்பு சேர்க்கப்பட்டால், பணம் செலுத்தும் முன் விலையும் அதில் உள்ளவையும் காட்டப்படும்.',
      ],
    },
    {
      heading: 'உங்கள் பதிவுகள்',
      text: ['உங்கள் கட்டணங்கள் உங்கள் தொலைபேசியில் மட்டுமே சேமிக்கப்படும். எனவே அதிகாரப்பூர்வ பட்டியல்களை வைத்திருங்கள். நீக்கப்பட்ட அல்லது இழந்த கட்டணங்களை எங்களால் மீட்க முடியாது.'],
    },
  ],
}
