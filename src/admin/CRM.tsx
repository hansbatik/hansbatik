import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  Plus,
  Search,
  Trash2,
  ChevronRight,
  Undo2,
  Users,
  CalendarClock,
  FileText,
  ChartColumn,
  Upload,
} from 'lucide-react'
import {
  type Row,
  type Snapshot,
  request,
  errorText,
  requests,
  labels as menus,
  formatDate,
} from './data'
import {
  type CRMData,
  segments,
  labels,
  stages,
  flat,
  blocked,
  displayDate,
  dateOf,
  annualDate,
  autoDate,
  currency,
  serialize,
  keyOf,
  matches,
  schedule,
} from './crmModel'
import { MessagePanel } from './MessagePanel'
import { Report, ImportLeads, exportLeads } from './Reports'
import './crm.css'
const tabs = ['Prospek', 'Jadwal', 'Template', 'Laporan', 'Impor', 'Sampah']
const icons = [Users, CalendarClock, FileText, ChartColumn, Upload, Trash2]
const periods = ['Hari ini', 'Terlambat', 'Akan datang', 'Agenda tahunan']
const title = (s: string) => (s === 'b2b' ? 'B2B' : s.charAt(0).toUpperCase() + s.slice(1))
const tag = (s: string) => (s === 'Terlambat' ? 'late' : s === 'Hari ini' ? 'now' : '')
const options = (items: string[]) =>
  items.map((v) => (
    <option key={v} value={v}>
      {title(v)}
    </option>
  ))
const fields: Record<string, string[]> = {
  Kontak: [
    'name',
    'organization',
    'pic',
    'role',
    'whatsapp',
    'instagram',
    'email',
    'address',
    'city',
    'province',
  ],
  Kebutuhan: ['segment', 'source', 'product', 'quantity', 'potential', 'priority'],
  'Tahap dan jadwal': ['stage', 'last', 'next', 'annual', 'agenda', 'notes'],
}
const selections: Record<string, string[]> = {
  segment: segments,
  stage: stages,
  priority: ['A', 'B', 'C'],
}
type Props = {
  initialId?: string
  data: Snapshot
  busyChange: (b: boolean) => void
  changed: (b: boolean) => void
}
type Save = (entity: string, item: Row | Row[]) => Promise<Row>
function LeadForm({
  db,
  lead,
  save,
  changed,
  trash,
}: {
  db: CRMData
  lead?: Row
  save: Save
  changed: (b: boolean) => void
  trash: () => void
}) {
  const [r, set] = useState<Row>(() => flat(lead || { details: { source: 'Manual' } })),
    [manual, adjust] = useState(false),
    [error, warn] = useState('')
  const restricted = blocked(r)
  const duplicateName = db.customers.some(
    (c) =>
      c.id !== lead?.id &&
      c.name.trim().toLowerCase() === (r.name || r.organization || '').trim().toLowerCase(),
  )
  function change(key: string, value: string | boolean) {
    changed(true)
    const next = { ...r, [key]: value }
    if (key === 'stage') {
      if (!manual)
        next.next =
          value === lead?.stage
            ? lead?.next || ''
            : autoDate(String(value), db.today, lead?.next || '')
      if (value === 'Blokir') next.do_not_contact = true
    }
    if (key === 'next') adjust(true)
    set(next)
  }
  function field(key: string) {
    const select = selections[key],
      date = ['next', 'annual', 'last'].includes(key),
      numeric = ['quantity', 'potential'].includes(key)
    const attrs = {
      value: r[key] ?? '',
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
        change(key, e.target.value),
    }
    return (
      <label key={key} className={key === 'notes' ? 'wide' : ''}>
        {labels[key]}
        {key === 'potential'
          ? ' (Rp)'
          : key === 'name'
            ? ' atau instansi'
            : key === 'annual'
              ? ' (berulang)'
              : key === 'next'
                ? ' berikutnya'
                : ''}
        {select ? (
          <select {...attrs}>
            {key === 'priority' && <option value="">Belum ditentukan</option>}
            {options(select)}
          </select>
        ) : key === 'notes' ? (
          <textarea rows={4} maxLength={3000} {...attrs} />
        ) : (
          <input
            {...attrs}
            type={date ? 'date' : key === 'email' ? 'email' : key === 'whatsapp' ? 'tel' : 'text'}
            inputMode={numeric ? 'numeric' : undefined}
            maxLength={numeric ? (key === 'quantity' ? 9 : 13) : key === 'name' ? 140 : 350}
            max={key === 'last' ? db.today : undefined}
            disabled={key === 'next' && restricted}
            placeholder={
              key === 'whatsapp'
                ? '08… atau 628…'
                : key === 'instagram'
                  ? '@namapengguna'
                  : key === 'potential'
                    ? 'Angka tanpa titik'
                    : undefined
            }
          />
        )}
      </label>
    )
  }
  return (
    <form
      className="editor"
      onSubmit={async (e) => {
        e.preventDefault()
        warn('')
        try {
          await save('save', serialize(r, manual))
        } catch (e) {
          warn(errorText(e))
        }
      }}
    >
      {Object.entries(fields).map(([group, keys]) => (
        <section key={group}>
          <h3>{group}</h3>
          <div className="pair">{keys.map(field)}</div>
          {group === 'Kontak' && duplicateName && (
            <p role="alert">
              Nama serupa sudah ada. Periksa WhatsApp dan instansi sebelum menyimpan sebagai prospek
              berbeda.
            </p>
          )}
          {group === 'Tahap dan jadwal' && (
            <>
              <label className="tick">
                <input
                  type="checkbox"
                  checked={!!r.do_not_contact}
                  disabled={r.stage === 'Blokir'}
                  onChange={(e) => change('do_not_contact', e.target.checked)}
                />
                Jangan hubungi
              </label>
              <p>
                {restricted
                  ? 'Pesan dan pengingat dinonaktifkan. Jadwal aktif akan ditutup saat disimpan.'
                  : 'Dihubungi menjadwalkan H+3, Penawaran H+7. Anda bisa menyesuaikan tanggal sebelum menyimpan. Jadwal mengikuti WIB.'}
              </p>
              {lead && (
                <small>
                  ID {lead.id} · Dibuat {formatDate(lead.created_at)} · Diperbarui{' '}
                  {formatDate(lead.updated_at)}
                </small>
              )}
            </>
          )}
        </section>
      ))}
      <div className="savebar">
        {error && <div role="alert">{error}</div>}
        {lead && (
          <button type="button" className="danger" onClick={trash}>
            <Trash2 size={16} />
            Hapus prospek
          </button>
        )}
        <button className="solid">Simpan prospek</button>
      </div>
    </form>
  )
}
function Timeline({
  lead,
  data,
  db,
  save,
  changed,
}: {
  lead: Row
  data: Snapshot
  db: CRMData
  save: Save
  changed: Props['changed']
}) {
  const [note, set] = useState(''),
    [when, day] = useState(''),
    [err, warn] = useState('')
  const related = requests.flatMap((k) =>
    (data[k] as Row[]).filter((r) => r.customer_id === lead.id).map((r) => ({ k, r })),
  )
  const activities = db.activities.filter((a) => a.customer_id === lead.id)
  return (
    <>
      <section>
        <h3>Catat interaksi</h3>
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            warn('')
            try {
              await save('note', { ...keyOf(lead), notes: note, date: when })
              set('')
              day('')
            } catch (e) {
              warn(errorText(e))
            }
          }}
        >
          <label>
            Tanggal kontak (kosongkan untuk catatan internal)
            <input
              type="date"
              value={when}
              max={db.today}
              onChange={(e) => {
                day(e.target.value)
                changed(true)
              }}
            />
          </label>
          <label>
            Catatan interaksi
            <textarea
              required
              rows={3}
              maxLength={3000}
              value={note}
              onChange={(e) => {
                set(e.target.value)
                changed(true)
              }}
            />
          </label>
          {err && <p role="alert">{err}</p>}
          <button className="solid">Simpan catatan</button>
        </form>
      </section>
      <section>
        <h3>Permintaan terkait</h3>
        {!related.length && <p>Belum ada permintaan.</p>}
        {related.map(({ k, r }) => (
          <details key={r.id}>
            <summary>
              {menus[k]} · {formatDate(r.created_at)} · {r.status}
            </summary>
            <p>
              {data.packages.find((p) => p.id === r.package_id)?.name ||
                data.workshops.find((p) => p.id === r.workshop_id)?.name}{' '}
              {r.requested_date && displayDate(r.requested_date)} {r.message}
            </p>
            {Object.entries(r.details || {})
              .filter(([key, v]) => !['consent', 'kind', 'name'].includes(key) && v)
              .map(([key, v]) => (
                <div key={key}>
                  {labels[key] ||
                    ({ budget: 'Anggaran', material: 'Bahan', date: 'Tanggal' } as Row)[key] ||
                    key}{' '}
                  · {String(v)}
                </div>
              ))}
          </details>
        ))}
      </section>
      <section>
        <h3>Riwayat perubahan</h3>
        {activities.map((a) => (
          <div className="activity" key={a.id}>
            <small>
              {a.kind} · {formatDate(a.created_at)} ·{' '}
              {new Date(a.created_at).toLocaleTimeString('id-ID', {
                timeZone: 'Asia/Jakarta',
                hour: '2-digit',
                minute: '2-digit',
              })}{' '}
              WIB
            </small>
            <p>
              {a.kind === 'Riwayat'
                ? a.notes.replace(/\b[a-z_]+\b/g, (key: string) =>
                    Object.hasOwn(labels, key) ? labels[key] : key,
                  )
                : a.notes}
            </p>
          </div>
        ))}
        <small>Prospek dibuat · {formatDate(lead.created_at)}</small>
      </section>
    </>
  )
}
function Orders({
  lead,
  db,
  save,
  changed,
}: {
  lead: Row
  db: CRMData
  save: Save
  changed: Props['changed']
}) {
  const [err, warn] = useState(''),
    orders = db.deals.filter((d) => d.customer_id === lead.id)
  return (
    <>
      <section>
        <h3>Catat transaksi berhasil</h3>
        <p>
          Gunakan nomor unik. Penyimpanan mencatat omzet, menutup jadwal aktif dan mengubah tahap
          menjadi Deal kecuali untuk Produksi, Selesai atau Blokir. Periksa nilai sebelum menyimpan.
        </p>
        <form
          onChange={() => changed(true)}
          onSubmit={async (e) => {
            e.preventDefault()
            const f = e.currentTarget
            warn('')
            try {
              await save('deal', { ...keyOf(lead), ...Object.fromEntries(new FormData(f)) })
              f.reset()
            } catch (e) {
              warn(errorText(e))
            }
          }}
        >
          <div className="pair">
            <label>
              Nomor transaksi
              <input name="reference" maxLength={100} required />
            </label>
            <label>
              Nilai berhasil (Rp)
              <input name="realized" type="number" required min="1" max="9999999999999" />
            </label>
            <label>
              Tanggal berhasil
              <input type="date" name="date" max={db.today} defaultValue={db.today} required />
            </label>
          </div>
          {err && <p role="alert">{err}</p>}
          <button className="solid">Catat transaksi</button>
        </form>
      </section>
      <section>
        <h3>Transaksi terkait · {orders.length}</h3>
        {orders.map((d) => (
          <div className="record" key={d.id}>
            <span>
              {d.reference} · {displayDate(dateOf(d.won_at))}
            </span>
            <b>{currency(d.realized)}</b>
          </div>
        ))}
      </section>
    </>
  )
}
export default function CRM({ data, busyChange, changed, initialId = '' }: Props) {
  const [db, setDB] = useState<CRMData>(),
    [tab, select] = useState('Prospek'),
    [sub, detail] = useState('Data'),
    [id, choose] = useState(initialId),
    [filters, setFilters] = useState<Row>({}),
    [period, choosePeriod] = useState(0)
  const [busy, lock] = useState(false),
    [error, warn] = useState(''),
    [message, notify] = useState(''),
    [count, limit] = useState(40)
  const [target, ask] = useState<Row>(),
    modal = useRef<HTMLDialogElement>(null),
    cancel = useRef<HTMLButtonElement>(null),
    dirty = useRef(false),
    working = useRef(false)
  const mark = (b: boolean) => {
    dirty.current = b
    changed(b)
  }
  const canLeave = () =>
    !working.current && (!dirty.current || confirm('Tinggalkan isian yang belum disimpan?'))
  const clear = () => {
    mark(false)
    warn('')
    notify('')
    window.scrollTo(0, 0)
  }
  function navigate(t: string, next = '', page = 'Data') {
    if (!canLeave()) return
    clear()
    choose(next)
    select(t)
    detail(page)
    limit(40)
  }
  function openPage(s: string) {
    if (s !== sub && canLeave()) {
      clear()
      detail(s)
    }
  }
  useEffect(() => {
    let current = true
    request<CRMData>('crm')
      .then((d) => {
        if (current) setDB(d)
      })
      .catch((e) => {
        if (current) warn(errorText(e))
      })
    return () => {
      current = false
    }
  }, [])
  async function save(entity: string, item: Row | Row[]) {
    if (working.current) throw Error('Tunggu penyimpanan selesai.')
    working.current = true
    lock(true)
    busyChange(true)
    warn('')
    notify('')
    try {
      const result = await request('crm', { entity, item })
      mark(false)
      try {
        const updated = await request<CRMData>('crm')
        setDB(updated)
      } catch {
        warn('Data sudah disimpan, namun tampilan belum diperbarui. Muat ulang halaman.')
        setDB(undefined)
        return result
      }
      if (['trash', 'restore', 'import'].includes(entity)) {
        choose('')
        select('Prospek')
        setFilters({})
      }
      if (entity === 'save') {
        choose(result.id)
        detail('Data')
      }
      notify(
        (
          {
            trash: 'Prospek dipindahkan ke sampah.',
            restore: 'Prospek dipulihkan.',
            import: result.imported + ' prospek diimpor.',
            save: 'Prospek tersimpan.',
            done: 'Tindak lanjut selesai.',
            template: 'Template tersimpan.',
            deal: 'Transaksi berhasil dicatat.',
            note: 'Catatan tersimpan.',
          } as Row
        )[entity],
      )
      window.scrollTo(0, 0)
      return result
    } finally {
      working.current = false
      lock(false)
      busyChange(false)
    }
  }
  function action(entity: string, r: Row) {
    save(entity, keyOf(r)).catch((e) => {
      warn(errorText(e))
      window.scrollTo(0, 0)
    })
  }
  if (!db)
    return (
      <section>
        <h2>CRM</h2>
        {error ? (
          <div role="alert">
            {error} <button onClick={() => location.reload()}>Muat ulang</button>
          </div>
        ) : (
          <p role="status">Memuat prospek…</p>
        )}
      </section>
    )
  const active = db.customers.filter((r) => !r.deleted_at),
    trash = db.customers.filter((r) => r.deleted_at)
  const selected = active.find((c) => c.id === id)
  const recent =
    selected &&
    requests
      .flatMap((k) => (data[k] as Row[]).filter((r) => r.customer_id === selected.id && r.details))
      .sort((a, b) => b.created_at.localeCompare(a.created_at))[0]
  const lead =
    selected && recent
      ? {
          ...selected,
          details: {
            quantity: recent.details.quantity || '',
            product:
              data.packages.find((p) => p.id === recent.package_id)?.name ||
              data.workshops.find((p) => p.id === recent.workshop_id)?.name ||
              title(recent.details.kind || ''),
            ...selected.details,
          },
        }
      : selected
  const grouped = periods.map((p, i) =>
    active
      .filter((r) => (i === 3 ? !blocked(r) && r.details.annual : schedule(r, db.today) === p))
      .sort((a, b) =>
        i === 3
          ? annualDate(a.details.annual, db.today).localeCompare(
              annualDate(b.details.annual, db.today),
            )
          : a.next.localeCompare(b.next),
      ),
  )
  const today = db.today
  const rows =
    tab === 'Sampah'
      ? trash
      : tab === 'Jadwal'
        ? grouped[period]
        : active.filter((r) => matches(r, filters, today))
  function change(k: string, v: string) {
    setFilters({ ...filters, [k]: v })
    limit(40)
  }
  const saveTemplate = async (entity: string, item: Row) => {
    await save(entity, item)
  }
  const back = () => navigate(tab)
  return (
    <div className="crm">
      {error && <section role="alert">{error}</section>}
      {message && (
        <div role="status" className="success">
          {message}
        </div>
      )}
      {busy && <p role="status">Menyimpan…</p>}
      <fieldset disabled={busy}>
        {id && id !== 'new' && !lead ? (
          <section>
            <h2>Prospek tidak aktif</h2>
            <p>Periksa sampah atau muat ulang data sebelum melanjutkan.</p>
            <button onClick={() => navigate('Sampah')}>Buka sampah</button>
          </section>
        ) : id ? (
          <>
            <button className="textBtn" onClick={back}>
              <ArrowLeft size={17} />
              Kembali ke {tab.toLowerCase()}
            </button>
            <div className="headrow">
              <h2>{lead?.name || 'Tambah prospek'}</h2>
              {lead && <span className="badge">{lead.stage}</span>}
            </div>
            {lead && (
              <>
                <p>
                  {lead.details.organization || title(lead.segment || 'retail')} ·{' '}
                  {blocked(lead)
                    ? 'Jangan hubungi'
                    : lead.next
                      ? 'Tindak lanjut ' + displayDate(lead.next)
                      : 'Belum dijadwalkan'}
                </p>
                <div className="tools sub">
                  {['Data', 'Riwayat', 'Transaksi', ...(!blocked(lead) ? ['Pesan'] : [])].map((s) => (
                    <button key={s} aria-pressed={s === sub} onClick={() => openPage(s)}>
                      {s}
                    </button>
                  ))}
                </div>
              </>
            )}
            {sub === 'Data' ? (
              <LeadForm
                key={id + '-' + lead?.version}
                db={db}
                lead={lead}
                save={save}
                changed={mark}
                trash={() => {
                  ask(lead)
                  modal.current?.showModal()
                  cancel.current?.focus()
                }}
              />
            ) : lead && sub === 'Riwayat' ? (
              <Timeline lead={lead} db={db} data={data} save={save} changed={mark} />
            ) : lead && sub === 'Transaksi' ? (
              <Orders lead={lead} db={db} save={save} changed={mark} />
            ) : (
              lead && (
                <MessagePanel db={db} data={data} lead={lead} save={saveTemplate} changed={mark} />
              )
            )}
          </>
        ) : (
          <>
            <div className="headrow">
              <h2>CRM Hans Batik</h2>
              <button className="sun" onClick={() => navigate('Prospek', 'new')}>
                <Plus size={17} />
                Tambah prospek
              </button>
            </div>
            <div className="tools sub">
              {tabs.map((t, i) => {
                const Icon = icons[i]
                return (
                  <button
                    key={t}
                    aria-pressed={t === tab}
                    onClick={() => {
                      if (t !== tab) navigate(t)
                    }}
                  >
                    <Icon size={16} />
                    {t}
                  </button>
                )
              })}
            </div>
            {tab === 'Laporan' ? (
              <Report db={db} />
            ) : tab === 'Impor' ? (
              <ImportLeads
                db={db}
                save={async (items) => {
                  await save('import', items)
                }}
              />
            ) : tab === 'Template' ? (
              <MessagePanel data={data} db={db} save={saveTemplate} changed={mark} />
            ) : (
              <>
                {tab === 'Prospek' && (
                  <>
                    <div className="stats">
                      {[active.length, ...grouped.slice(0, 3).map((g) => g.length)].map(
                        (total, i) => (
                          <button
                            key={i}
                            onClick={() => {
                              if (i === 0) setFilters({})
                              else {
                                choosePeriod(i - 1)
                                navigate('Jadwal')
                              }
                            }}
                          >
                            <strong>{total}</strong>
                            <span>{['Total prospek', ...periods][i]}</span>
                          </button>
                        ),
                      )}
                    </div>
                    <section>
                      <div className="searchline">
                        <label>
                          <Search size={17} />
                          <input
                            type="search"
                            aria-label="Cari prospek"
                            placeholder="Nama, instansi, WA…"
                            value={filters.search || ''}
                            onChange={(e) => change('search', e.target.value)}
                          />
                        </label>
                        <button className="light" onClick={() => setFilters({})}>
                          Reset
                        </button>
                      </div>
                      <div className="filters">
                        {Object.entries({ ...selections, due: periods.slice(0, 3) }).map(([k, v]) => (
                          <select
                            key={k}
                            aria-label={'Filter ' + (labels[k] || 'jadwal')}
                            value={filters[k] || ''}
                            onChange={(e) => change(k, e.target.value)}
                          >
                            <option value="">Semua {(labels[k] || 'jadwal').toLowerCase()}</option>
                            {options(v)}
                          </select>
                        ))}
                        <input
                          aria-label="Wilayah"
                          placeholder="Kota atau provinsi"
                          value={filters.area || ''}
                          onChange={(e) => change('area', e.target.value)}
                        />
                      </div>
                    </section>
                  </>
                )}
                {tab === 'Jadwal' && (
                  <section>
                    <h3>{displayDate(today)} · WIB</h3>
                    <div className="tools sub">
                      {periods.map((p, i) => (
                        <button
                          key={i}
                          aria-pressed={period === i}
                          onClick={() => {
                            choosePeriod(i)
                            limit(40)
                          }}
                        >
                          {p} ({grouped[i].length})
                        </button>
                      ))}
                    </div>
                  </section>
                )}
                {tab === 'Sampah' && (
                  <section>
                    Prospek di sini tidak menerima pengingat. Transaksi, permintaan dan riwayat tetap
                    tersimpan. Pulihkan untuk mengelola kembali.
                  </section>
                )}
                <section>
                  <div className="headrow">
                    <h3>
                      {tab === 'Jadwal' ? periods[period] : tab} · {rows.length}
                    </h3>
                    {tab === 'Prospek' && (
                      <button
                        disabled={!rows.length}
                        className="light"
                        onClick={() => exportLeads(rows)}
                      >
                        Ekspor CSV
                      </button>
                    )}
                  </div>
                  {!rows.length && (
                    <div className="zero">
                      <Users />
                      <b>
                        {tab === 'Prospek' && active.length
                          ? 'Tidak ada hasil yang sesuai'
                          : 'Belum ada data'}
                      </b>
                      {tab === 'Prospek' && !active.length && (
                        <span>Tambahkan prospek atau tunggu permintaan dari website.</span>
                      )}
                    </div>
                  )}
                  {rows.slice(0, count).map((r) => (
                    <div className="record" key={r.id}>
                      <div className="lead">
                        <div className="tools">
                          <b>{r.name}</b>
                          <span className="badge">{r.stage}</span>
                          {r.priority && (
                            <span className={'priority ' + r.priority}>{r.priority}</span>
                          )}
                        </div>
                        <small>
                          {[
                            r.details.organization,
                            title(r.segment || 'retail'),
                            r.details.city,
                            r.whatsapp,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </small>
                        {r.details.product && <span>{r.details.product}</span>}
                        {r.deleted_at ? (
                          <small>Dihapus {formatDate(r.deleted_at)}</small>
                        ) : blocked(r) ? (
                          <span className="late">Jangan hubungi</span>
                        ) : tab === 'Jadwal' && period === 3 ? (
                          <span>
                            {displayDate(annualDate(r.details.annual, today))} ·{' '}
                            {r.details.agenda || 'Agenda tahunan'}
                          </span>
                        ) : (
                          r.next && (
                            <span className={tag(schedule(r, today))}>
                              {schedule(r, today)} · {displayDate(r.next)}
                            </span>
                          )
                        )}
                      </div>
                      <div className="tools">
                        {r.deleted_at ? (
                          <button className="light" onClick={() => action('restore', r)}>
                            <Undo2 size={15} />
                            Pulihkan
                          </button>
                        ) : (
                          <>
                            {!blocked(r) && (
                              <button className="light" onClick={() => navigate(tab, r.id, 'Pesan')}>
                                Pesan
                              </button>
                            )}
                            {tab === 'Jadwal' && period !== 3 && (
                              <button
                                onClick={() => {
                                  if (
                                    confirm('Tandai tindak lanjut ' + r.name + ' selesai hari ini?')
                                  )
                                    action('done', r)
                                }}
                              >
                                Selesai
                              </button>
                            )}
                            <button className="solid" onClick={() => navigate(tab, r.id)}>
                              Detail
                              <ChevronRight size={15} />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                  {rows.length > count && (
                    <button onClick={() => limit(count + 40)}>Tampilkan berikutnya</button>
                  )}
                </section>
              </>
            )}
          </>
        )}
      </fieldset>
      <dialog
        ref={modal}
        aria-label="Konfirmasi hapus prospek"
        onClose={() => ask(undefined)}
        onCancel={(e) => {
          if (busy) e.preventDefault()
        }}
      >
        <h3>Hapus prospek {target?.name}?</h3>
        <p>
          Prospek akan dipindahkan ke sampah dan bisa dipulihkan. Pengingat berhenti. Transaksi,
          permintaan dan riwayat tetap tersimpan. Perubahan yang belum disimpan akan hilang.
        </p>
        <div className="tools">
          <button ref={cancel} autoFocus disabled={busy} onClick={() => modal.current?.close()}>
            Batal
          </button>
          <button
            disabled={busy}
            className="danger"
            onClick={async () => {
              if (!target || busy) return
              try {
                await save('trash', keyOf(target))
              } catch (e) {
                warn(errorText(e))
                window.scrollTo(0, 0)
              } finally {
                modal.current?.close()
              }
            }}
          >
            Ya, hapus
          </button>
        </div>
      </dialog>
    </div>
  )
}
