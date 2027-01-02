import type { Language } from './model'

// The one source for Privacy and Terms. web/build.ts makes the public pages from this file, so publish them again after a change.
// It describes what this version does. Change it, and the date, in the same PR as any analytics, push or purchase.
export const legalUpdated = '2027-01-02'

export const contact = { publisher: 'Infiax', email: 'apps@infiax.com' }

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
        'The meter readings, units, billing days, estimates, actual bills and payments you enter, the names you give your accounts, the account numbers and the name on the bill if you add them, the language you chose, and your reminder day.',
        'They are not copied to Google cloud backup. If you remove BillPro or lose your phone, they are gone.',
      ],
    },
    {
      heading: 'What we collect',
      text: [
        'BillPro has no sign-in and no advertising. It sends usage and crash reports to Google Firebase, which keeps them for us.',
        'Usage reports say which screens were opened, that an estimate was made or a reading was saved and for which utility, and the language you chose. Crash reports say what went wrong in the app and where in its code.',
        'Firebase adds a random number for this installation, the phone model, Android version, app version and approximate location, such as the country. We do not collect the advertising ID.',
        'If you turn on News and rate changes, Firebase also gives this phone a random code, called a token, so it can send you messages, and remembers the language you want them in. Turning it off deletes the code.',
        'Your readings, units, amounts, bill months, account numbers and names are never sent.',
        'To stop, open Settings and turn off Send usage and crash reports. It stops at once.',
      ],
    },
    {
      heading: 'Sharing a bill',
      text: [
        'If you choose to share a bill, BillPro makes a picture of it and gives it only to the app you pick, such as WhatsApp. The picture never has your account number or name. That app’s own privacy policy then applies.',
      ],
    },
    {
      heading: 'Links',
      text: ['Links to the PUCSL and NWSDB websites open in your browser. Those websites have their own privacy policies.'],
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
        'ඔබ ඇතුළත් කරන මීටර කියවීම්, ඒකක, බිල් දින ගණන, ඇස්තමේන්තු, සත්‍ය බිල්පත් සහ ගෙවූ මුදල්, ඔබේ ගිණුම්වලට දෙන නම්, ඔබ එක් කරන්නේ නම් ගිණුම් අංක සහ බිල්පතේ ඇති නම, ඔබ තෝරාගත් භාෂාව සහ මතක් කිරීමේ දිනය.',
        'ඒවා Google cloud උපස්ථයට පිටපත් නොවේ. ඔබ BillPro ඉවත් කළහොත් හෝ දුරකථනය නැති වුවහොත්, ඒවා ද නැති වේ.',
      ],
    },
    {
      heading: 'අප රැස් කරන දේ',
      text: [
        'BillPro වෙත පුරනය වීමක් හෝ දැන්වීම් නැත. එය භාවිත සහ බිඳවැටීම් වාර්තා Google Firebase වෙත යවයි. Firebase ඒවා අප වෙනුවෙන් තබා ගනී.',
        'භාවිත වාර්තාවල ඇත්තේ විවෘත කළ තිර, ඇස්තමේන්තුවක් සෑදූ බව හෝ කියවීමක් සුරැකි බව සහ එය කුමන සේවාවටද යන්න, සහ ඔබ තෝරාගත් භාෂාවයි. බිඳවැටීම් වාර්තාවල ඇත්තේ යෙදුමේ සිදු වූ දෝෂය සහ එහි කේතයේ ස්ථානයයි.',
        'Firebase මෙම ස්ථාපනයට අහඹු අංකයක්, දුරකථන මාදිලිය, Android අනුවාදය, යෙදුම් අනුවාදය සහ රට වැනි ආසන්න ස්ථානය එක් කරයි. අපි දැන්වීම් හැඳුනුම් අංකය රැස් නොකරමු.',
        'ඔබ පුවත් සහ ගාස්තු වෙනස්වීම් සක්‍රිය කළහොත්, ඔබට පණිවිඩ එවීමට Firebase මෙම දුරකථනයට ටෝකනයක් නම් අහඹු කේතයක් ද ලබා දී, ඔබට අවශ්‍ය භාෂාව මතක තබා ගනී. එය අක්‍රිය කළ විට කේතය මැකේ.',
        'ඔබේ කියවීම්, ඒකක, මුදල්, බිල්පත් මාස, ගිණුම් අංක සහ නම් කිසි විටෙක යවන්නේ නැත.',
        'නැවැත්වීමට, සැකසුම් විවෘත කර භාවිත සහ බිඳවැටීම් වාර්තා යැවීම අක්‍රිය කරන්න. එය වහාම නවතී.',
      ],
    },
    {
      heading: 'බිල්පතක් බෙදාගැනීම',
      text: [
        'ඔබ බිල්පතක් බෙදාගැනීමට තෝරාගත්තොත්, BillPro එහි පින්තූරයක් සාදා ඔබ තෝරන යෙදුමට පමණක් ලබා දෙයි. උදාහරණයක් ලෙස WhatsApp. පින්තූරයේ ඔබේ ගිණුම් අංකය හෝ නම කිසි විටෙක නැත. ඉන්පසු එම යෙදුමේ පෞද්ගලිකත්ව ප්‍රතිපත්තිය අදාළ වේ.',
      ],
    },
    {
      heading: 'සබැඳි',
      text: ['PUCSL සහ NWSDB වෙබ් අඩවිවලට යන සබැඳි ඔබේ බ්‍රව්සරයේ විවෘත වේ. එම වෙබ් අඩවිවලට වෙනම පෞද්ගලිකත්ව ප්‍රතිපත්ති ඇත.'],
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
        'நீங்கள் உள்ளிடும் மீட்டர் அளவீடுகள், அலகுகள், கட்டண நாட்கள், மதிப்பீடுகள், உண்மையான கட்டணங்கள், செலுத்திய தொகைகள், உங்கள் கணக்குகளுக்கு நீங்கள் இடும் பெயர்கள், நீங்கள் சேர்த்தால் கணக்கு எண்களும் கட்டணத்தில் உள்ள பெயரும், நீங்கள் தேர்ந்தெடுத்த மொழி, நினைவூட்டல் நாள்.',
        'அவை Google cloud காப்புப்பிரதிக்கு நகலெடுக்கப்படாது. BillPro ஐ நீக்கினாலோ தொலைபேசியை இழந்தாலோ அவையும் போய்விடும்.',
      ],
    },
    {
      heading: 'நாங்கள் சேகரிப்பவை',
      text: [
        'BillPro இல் உள்நுழைவும் விளம்பரமும் இல்லை. இது பயன்பாடு மற்றும் செயலிழப்பு அறிக்கைகளை Google Firebase க்கு அனுப்புகிறது. Firebase அவற்றை எங்களுக்காக வைத்திருக்கும்.',
        'பயன்பாட்டு அறிக்கைகளில் திறந்த திரைகள், மதிப்பீடு செய்யப்பட்டது அல்லது அளவீடு சேமிக்கப்பட்டது என்பதும் அது எந்தச் சேவைக்கு என்பதும், நீங்கள் தேர்ந்தெடுத்த மொழியும் இருக்கும். செயலிழப்பு அறிக்கைகளில் செயலியில் ஏற்பட்ட பிழையும் அதன் குறியீட்டில் உள்ள இடமும் இருக்கும்.',
        'Firebase இந்த நிறுவலுக்கான ஒரு சீரற்ற எண், தொலைபேசி மாதிரி, Android பதிப்பு, செயலிப் பதிப்பு, நாடு போன்ற தோராயமான இருப்பிடம் ஆகியவற்றைச் சேர்க்கும். விளம்பர அடையாள எண்ணை நாங்கள் சேகரிப்பதில்லை.',
        'செய்திகளும் விகித மாற்றங்களும் என்பதை இயக்கினால், உங்களுக்கு அறிவிப்புகளை அனுப்ப Firebase இந்தத் தொலைபேசிக்கு டோக்கன் எனப்படும் ஒரு சீரற்ற குறியீட்டையும் வழங்கி, நீங்கள் விரும்பும் மொழியை நினைவில் வைத்திருக்கும். அதை முடக்கினால் குறியீடு நீக்கப்படும்.',
        'உங்கள் அளவீடுகள், அலகுகள், தொகைகள், கட்டண மாதங்கள், கணக்கு எண்கள், பெயர்கள் ஒருபோதும் அனுப்பப்படாது.',
        'நிறுத்த, அமைப்புகளைத் திறந்து பயன்பாடு மற்றும் செயலிழப்பு அறிக்கைகளை அனுப்புவதை முடக்கவும். உடனே நின்றுவிடும்.',
      ],
    },
    {
      heading: 'கட்டணத்தைப் பகிர்தல்',
      text: [
        'நீங்கள் ஒரு கட்டணத்தைப் பகிரத் தேர்ந்தெடுத்தால், BillPro அதன் படத்தை உருவாக்கி நீங்கள் தேர்ந்தெடுக்கும் செயலிக்கு மட்டும் கொடுக்கும். உதாரணமாக WhatsApp. படத்தில் உங்கள் கணக்கு எண்ணோ பெயரோ ஒருபோதும் இருக்காது. பின்னர் அந்தச் செயலியின் தனியுரிமைக் கொள்கை பொருந்தும்.',
      ],
    },
    {
      heading: 'இணைப்புகள்',
      text: ['PUCSL மற்றும் NWSDB இணையதள இணைப்புகள் உங்கள் உலாவியில் திறக்கும். அந்த இணையதளங்களுக்குத் தனி தனியுரிமைக் கொள்கைகள் உள்ளன.'],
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
