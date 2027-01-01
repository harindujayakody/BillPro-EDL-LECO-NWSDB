import { useState } from 'react'
import { useApp } from '../context'
import { dateName, languageNames, phoneLanguage, translator } from '../i18n'
import type { Language } from '../model'
import { go } from '../nav'
import { BillRows, Options, Selector } from '../parts'
import { electricityTariffs } from '../tariff'

const languages = (Object.keys(languageNames) as Language[]).map((value) => ({
  value,
  label: languageNames[value],
  lang: value,
}))

export function ChooseLanguage({ onDone }: { onDone: (language: Language) => void }) {
  const [language, setLanguage] = useState(phoneLanguage)
  const t = translator(language)
  return (
    <main className="page choose" lang={language}>
      <h1>{t('chooseLanguage')}</h1>
      <Options options={languages} value={language} onPick={setLanguage} />
      <div className="action">
        <button type="button" className="primary" onClick={() => onDone(language)}>
          {t('continue')}
        </button>
      </div>
    </main>
  )
}

export function HistoryScreen() {
  const { data, t } = useApp()
  return (
    <main className="page with-tabs">
      <h1>{t('history')}</h1>
      {data.bills.length > 0 ? (
        <BillRows bills={data.bills} />
      ) : (
        <div className="empty">
          <p>{t('historyEmpty')}</p>
          <button type="button" className="primary" onClick={() => go('calc')}>
            {t('addFirst')}
          </button>
        </div>
      )}
    </main>
  )
}

export function Settings() {
  const { update, t, language } = useApp()
  const tariff = electricityTariffs[electricityTariffs.length - 1]
  return (
    <main className="page with-tabs">
      <h1>{t('settings')}</h1>
      <Selector
        label={t('language')}
        options={languages}
        value={language}
        onPick={(value) => update((d) => ({ ...d, language: value }))}
      />
      <section>
        <h2>{t('rates')}</h2>
        <p>{t('ratesFrom', { date: dateName(tariff.effectiveFrom, language) })}</p>
        <p>
          <a href={tariff.source} target="_blank" rel="noreferrer">
            {t('ratesSource')}
          </a>
        </p>
      </section>
      <section>
        <h2>{t('about')}</h2>
        <p>{t('disclosure')}</p>
      </section>
    </main>
  )
}
