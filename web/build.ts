// Writes the public website to web/dist from the app's own texts, so both always say the same.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { aboutLines, dateName, languageNames, translator } from '../src/i18n.ts'
import { contact, legalUpdated, privacy, terms } from '../src/legal.ts'
import type { Language } from '../src/model.ts'
import { electricityTariffs, waterTariffs } from '../src/tariff.ts'

const languages = Object.keys(languageNames) as Language[]

// Sinhala and Tamil are drafts, like the app's.
const own = {
  en: {
    promise: 'Know your electricity and water bill before it arrives.',
    how: 'Enter your meter reading and BillPro works out an estimate from the published domestic rates in Sri Lanka. It works offline, in English, Sinhala and Tamil.',
    soon: 'Coming soon to Google Play for Android phones.',
    missing: 'This page does not exist.',
  },
  si: {
    promise: 'විදුලි සහ ජල බිල්පත එන්නට පෙර දැනගන්න.',
    how: 'ඔබේ මීටර කියවීම ඇතුළත් කරන්න. ශ්‍රී ලංකාවේ ප්‍රකාශිත ගෘහස්ථ ගාස්තු අනුව BillPro ඇස්තමේන්තුවක් ගණනය කරයි. එය අන්තර්ජාලය නොමැතිව, සිංහල, දෙමළ සහ ඉංග්‍රීසි භාෂාවලින් ක්‍රියා කරයි.',
    soon: 'Android දුරකථන සඳහා Google Play වෙත ළඟදීම.',
    missing: 'මෙම පිටුව නොමැත.',
  },
  ta: {
    promise: 'மின்சார, நீர்க் கட்டணத்தை அது வரும் முன்பே அறியுங்கள்.',
    how: 'உங்கள் மீட்டர் அளவீட்டை உள்ளிடுங்கள். இலங்கையில் வெளியிடப்பட்ட வீட்டுக் கட்டண விகிதங்களைக் கொண்டு BillPro மதிப்பிடும். இது இணையம் இல்லாமலும், தமிழ், சிங்களம், ஆங்கிலத்திலும் இயங்கும்.',
    soon: 'Android தொலைபேசிகளுக்கு Google Play இல் விரைவில்.',
    missing: 'இந்தப் பக்கம் இல்லை.',
  },
}

const escape = (text: string) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)
const p = (text: string, kind = '') => `<p${kind && ` class="${kind}"`}>${escape(text)}</p>`
const section = (heading: string, body: string) => `<section><h2>${escape(heading)}</h2>${body}</section>`

const contactSection = (l: Language) =>
  section(
    translator(l)('contact'),
    p(translator(l)('publishedBy', { name: contact.publisher })) + `<p><a href="mailto:${contact.email}">${contact.email}</a></p>`,
  )

// shortcut: no Play link yet, because the app is not on Google Play. Replace `soon` with the link at launch.
const hero = (l: Language) =>
  `<div class="hero"><img src="/icon.png" alt="" width="72" height="72"><h1>${escape(own[l].promise)}</h1>${p(own[l].how)}${p(own[l].soon, 'soon')}</div>` +
  p(translator(l)('disclosure'), 'note')

const legal = (page: 'privacy' | 'terms') => (l: Language) => {
  const t = translator(l)
  const sections = (page === 'privacy' ? privacy : terms)[l].map((s) => section(s.heading, s.text.map((text) => p(text)).join('')))
  return `<h1>${escape(t(page))}</h1>${sections.join('')}${page === 'privacy' ? contactSection(l) : ''}${p(t('updated', { date: dateName(legalUpdated, l) }), 'note')}`
}

const about = (l: Language) => {
  const t = translator(l)
  const rates = (
    [
      ['ratesFrom', 'ratesSource', electricityTariffs.at(-1)!],
      ['waterRatesFrom', 'waterSource', waterTariffs.at(-1)!],
    ] as const
  ).map(
    ([from, source, tariff]) =>
      p(t(from, { date: dateName(tariff.effectiveFrom, l) })) + `<p><a href="${escape(tariff.source)}">${escape(t(source))}</a></p>`,
  )
  return `<h1>${escape(t('about'))}</h1>${section(t('aboutWhat'), aboutLines.map((line) => p(t(line))).join(''))}${p(t('disclosure'))}${section(t('rates'), rates.join('') + p(t('waterScope')))}${contactSection(l)}`
}

/** All three languages are in the page. The address picks one, such as /privacy#si, so no script is needed. */
const page = (title: string, body: (l: Language) => string) => `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${escape(own.en.promise)}">
<meta name="theme-color" content="#f3f4f6">
<title>${escape(title)}</title>
<link rel="icon" href="/icon.png">
<link rel="stylesheet" href="/style.css">
</head>
<body>
${languages
  .map((l) => {
    const t = translator(l)
    const others = languages.map((o) => `<a href="#${o}" lang="${o}"${o === l ? ' aria-current="true"' : ''}>${languageNames[o]}</a>`)
    const links = (['about', 'privacy', 'terms'] as const).map((key) => `<a href="/${key}#${l}">${escape(t(key))}</a>`)
    return `<div class="language" id="${l}" lang="${l}">
<header><a class="brand" href="/#${l}"><img src="/icon.png" alt="" width="32" height="32">BillPro</a><nav aria-label="${escape(t('language'))}">${others.join('')}</nav></header>
<main>${body(l)}</main>
<footer><nav aria-label="BillPro">${links.join('')}</nav></footer>
</div>`
  })
  .join('\n')}
</body>
</html>
`

const out = new URL('dist/', import.meta.url)
const from = (path: string) => new URL(`../${path}`, import.meta.url)
rmSync(out, { recursive: true, force: true })
mkdirSync(out)
cpSync(new URL('static/', import.meta.url), out, { recursive: true })
cpSync(from('src/icon.png'), new URL('icon.png', out))

const fonts = ['geist', 'noto-serif-sinhala', 'noto-serif-tamil'].map((name) => {
  const font = `node_modules/@fontsource-variable/${name}`
  const css = readFileSync(from(`${font}/index.css`), 'utf8')
  for (const [file] of css.matchAll(/files\/[\w-]+\.woff2/g)) cpSync(from(`${font}/${file}`), new URL(file, out))
  return css
})
const styles = [...fonts, readFileSync(from('src/tokens.css'), 'utf8'), readFileSync(new URL('style.css', import.meta.url), 'utf8')]
writeFileSync(new URL('style.css', out), styles.join('\n'))

for (const [file, title, body] of [
  ['index', 'BillPro: Electricity & Water', hero],
  ['404', 'BillPro', (l: Language) => `<h1>${escape(own[l].missing)}</h1><p><a href="/#${l}">BillPro</a></p>`],
  ['about', 'About BillPro', about],
  ['privacy', 'BillPro privacy policy', legal('privacy')],
  ['terms', 'BillPro terms', legal('terms')],
] as const)
  writeFileSync(new URL(`${file}.html`, out), page(title, body))
