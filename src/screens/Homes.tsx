import { ChevronRight } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { useApp } from '../context'
import { addHome, editHome, type HomeRecord, homesOf, removeHome, type Utility, utilitiesOf } from '../model'
import { type SheetState, useSheet } from '../nav'
import { Field, HomeIcon, Segments, Sheet, TopBar } from '../parts'

/** Edits an account, or adds one when `home` is missing. */
export function HomeSheet({ sheet, home }: { sheet: SheetState; home?: HomeRecord }) {
  const { data, update, t } = useApp()
  const [typed, setTyped] = useState(home ? home.name || t('myHome') : '')
  const [kind, setKind] = useState<Utility | 'both'>(home ? (home.only ?? 'both') : 'electricity')
  const only = kind === 'both' ? undefined : kind
  const [numbers, setNumbers] = useState(home?.numbers ?? {})
  const [holder, setHolder] = useState(home?.holder ?? '')
  const [checked, setChecked] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const name = typed.trim()

  if (home && deleting) {
    return (
      <Sheet sheet={sheet} title={t('deleteTitle', { month: home.name || t('myHome') })}>
        <p>{t('deleteHomeBody', { n: String(home.bills.length) })}</p>
        <button type="button" className="primary danger" onClick={() => sheet.hide(() => update((d) => removeHome(d, home.id)))}>
          {t('deleteHome')}
        </button>
        <button type="button" className="secondary" onClick={() => sheet.hide()}>
          {t('cancel')}
        </button>
      </Sheet>
    )
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setChecked(true)
    if (!name) return
    // Undefined removes a number or name that was cleared.
    const number = (text = '') => text.trim() || undefined
    const kept = Object.fromEntries(utilitiesOf({ only }).map((u) => [u, number(numbers[u])]))
    const edit = { name, only, holder: number(holder), numbers: kept }
    sheet.hide(() => update((d) => (home ? editHome(d, home.id, edit) : addHome(d, edit))))
  }
  return (
    <Sheet sheet={sheet} title={t(home ? 'editHome' : 'addHome')}>
      <form className="stack" onSubmit={submit} noValidate>
        {!home && (
          <Segments
            legend={t('accountFor')}
            options={[
              { value: 'electricity', label: t('electricity') },
              { value: 'water', label: t('water') },
              { value: 'both', label: t('bothUtilities') },
            ]}
            value={kind}
            onPick={setKind}
          />
        )}
        <Field
          label={t('homeName')}
          className="box"
          inputMode="text"
          maxLength={30}
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          error={checked && !name ? t('errName') : undefined}
        />
        {utilitiesOf({ only }).map((u) => (
          <Field
            key={u}
            label={t('accountNumber', { utility: t(u) })}
            inputMode={u === 'water' ? 'text' : 'numeric'}
            maxLength={24}
            value={numbers[u] ?? ''}
            onChange={(e) => setNumbers({ ...numbers, [u]: e.target.value })}
          />
        ))}
        <Field
          label={t('holder')}
          className="box"
          inputMode="text"
          maxLength={40}
          value={holder}
          onChange={(e) => setHolder(e.target.value)}
          hint={t('accountNote')}
        />
        <button type="submit" className="primary">
          {t('save')}
        </button>
        {home && homesOf(data).length > 1 && (
          <button type="button" className="secondary danger" onClick={() => setDeleting(true)}>
            {t('deleteHome')}
          </button>
        )}
      </form>
    </Sheet>
  )
}

export function Homes() {
  const { data, t } = useApp()
  const sheet = useSheet()
  const [editing, setEditing] = useState<HomeRecord>()
  const open = (home?: HomeRecord) => {
    setEditing(home)
    sheet.show()
  }
  return (
    <main className="page">
      <TopBar title={t('homes')} />
      <p>{t('homesNote')}</p>
      <ul className="rows">
        {homesOf(data).map((home) => (
          <li key={home.id}>
            <button type="button" onClick={() => open(home)}>
              <b className={`badge ${home.only ?? 'electricity'}`}>
                <HomeIcon only={home.only} />
              </b>
              <span>
                <strong>{home.name || t('myHome')}</strong>
                <small>{t(home.only ?? 'bothUtilities')}</small>
              </span>
              <ChevronRight aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      {/* shortcut: open to everyone. It moves behind Pro when the purchase exists. */}
      <button type="button" className="primary" onClick={() => open()}>
        {t('addHome')}
      </button>
      {sheet.open && <HomeSheet sheet={sheet} home={editing} />}
    </main>
  )
}
