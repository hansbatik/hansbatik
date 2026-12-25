import { useState } from 'react'
import { type CRMData, metrics, currency, schedule, checkFile, csvCustomers } from './crmModel'
import { type Row, errorText } from './data'
import { readFile } from './transfer'
import { downloadFile } from './MessagePanel'
export function exportLeads(rows: Row[], name = 'prospek') {
  downloadFile(
    new Blob(['\ufeff' + csvCustomers(rows)], { type: 'text/csv;charset=utf-8' }),
    name + '.csv',
  )
}
export function ImportLeads({ db, save }: { db: CRMData; save: (items: Row[]) => Promise<void> }) {
  const [list, set] = useState<ReturnType<typeof checkFile>>([]),
    [busy, lock] = useState(false),
    [note, warn] = useState('')
  const valid = list.flatMap((r) => (r.item ? [r.item] : [])),
    dups = list.filter((r) => r.duplicate).length
  async function read(file: File) {
    lock(true)
    warn('')
    set([])
    try {
      set(checkFile(await readFile(file), db.customers))
    } catch (e) {
      warn(errorText(e))
    } finally {
      lock(false)
    }
  }
  return (
    <section>
      <h3>Impor prospek</h3>
      <p>
        Maksimal 250 baris dan 2 MB. Gunakan CSV atau lembar pertama XLSX. Simpan WhatsApp sebagai
        teks. Gunakan tanggal YYYY-MM-DD dan angka tanpa pemisah untuk potensi rupiah.
      </p>
      <button
        className="light"
        onClick={() =>
          exportLeads(
            [
              {
                name: 'Contoh lokal',
                segment: 'seragam',
                stage: 'Baru',
                priority: 'B',
                details: { city: 'Banyumas', source: 'Contoh' },
              },
            ],
            'contoh-prospek',
          )
        }
      >
        Unduh contoh CSV
      </button>
      <label>
        Berkas prospek
        <input
          disabled={busy}
          type="file"
          accept=".csv,.xlsx"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) read(f)
            e.target.value = ''
          }}
        />
      </label>
      <small>
        Ganti seluruh baris contoh. Nama dan WhatsApp diperiksa terhadap berkas, daftar aktif dan
        sampah. Hanya baris valid yang ditambahkan.
      </small>
      {list.length > 0 && (
        <>
          <h3>
            {valid.length} valid · {dups} duplikat · {list.length - valid.length - dups} salah
          </h3>
          <div className="previewList">
            {list.map((r) => (
              <p key={r.line}>
                <b>Baris {r.line}</b> · {r.title} · {r.problem || 'Valid'}
              </p>
            ))}
          </div>
          <button
            disabled={busy || !valid.length}
            className="solid"
            onClick={async () => {
              lock(true)
              warn('')
              try {
                await save(valid)
              } catch (e) {
                warn(errorText(e))
              } finally {
                lock(false)
              }
            }}
          >
            Impor {valid.length} prospek valid
          </button>
        </>
      )}
      {busy && <p role="status">Memproses…</p>}
      {note && <p role="alert">{note}</p>}
    </section>
  )
}
export function Report({ db }: { db: CRMData }) {
  const [from, start] = useState(''),
    [to, end] = useState('')
  const stats = metrics(db, from, to),
    { active, paid, sales, potential, converted, months } = stats
  const max = months.reduce((m, [, n]) => (n > m ? n : m), 1n)
  const values = [
    ['Total prospek', active.length],
    ['Prospek baru', active.filter((r) => r.stage === 'Baru').length],
    [
      'Sudah dihubungi',
      active.filter((r) => r.details.last || !['Baru', 'Gagal', 'Blokir'].includes(r.stage)).length,
    ],
    [
      'Penawaran aktif',
      active.filter((r) => ['Penawaran', 'Negosiasi'].includes(r.stage) && !r.do_not_contact).length,
    ],
    ['Deal tercatat', paid.length],
    ['Konversi', active.length ? ((100 * converted) / active.length).toFixed(1) + '%' : '—'],
    ...['Hari ini', 'Terlambat'].map((s) => [
      s,
      active.filter((r) => schedule(r, db.today) === s).length,
    ]),
    ['Potensi omzet', currency(potential)],
    ['Transaksi berhasil', currency(sales)],
  ]
  return (
    <>
      <section>
        <h3>Periode laporan</h3>
        <div className="pair">
          <label>
            Mulai
            <input
              type="date"
              value={from}
              max={to || db.today}
              onChange={(e) => start(e.target.value)}
            />
          </label>
          <label>
            Sampai
            <input
              type="date"
              value={to}
              min={from}
              max={db.today}
              onChange={(e) => end(e.target.value)}
            />
          </label>
        </div>
        <button
          onClick={() => {
            start('')
            end('')
          }}
        >
          Semua waktu
        </button>
        <small>
          Waktu Jakarta. Prospek berdasarkan tanggal masuk, transaksi berdasarkan tanggal berhasil.
        </small>
      </section>
      {to && from > to ? (
        <section role="alert">Periksa urutan tanggal.</section>
      ) : (
        <>
          <div className="metrics">
            {values.map(([label, v]) => (
              <div key={label}>
                <small>{label}</small>
                <strong>{v}</strong>
              </div>
            ))}
          </div>
          <section>
            <h3>Penjualan bulanan</h3>
            {!months.length && <p>Belum ada transaksi berhasil pada periode ini.</p>}
            {months.map(([month, n]) => (
              <div className="month" key={month}>
                <div className="headrow">
                  <span>
                    {new Date(month + '-01T12:00:00Z').toLocaleDateString('id-ID', {
                      month: 'long',
                      year: 'numeric',
                    })}
                  </span>
                  <b>{currency(n)}</b>
                </div>
                <progress max="10000" value={Number((n * 10000n) / max)} />
              </div>
            ))}
          </section>
          <section>
            <h3>Performa per segmen</h3>
            {!stats.segments.length && <p>Belum ada data pada periode ini.</p>}
            {stats.segments.map((r) => (
              <div className="record" key={r.label}>
                <span className="cap">
                  {r.label} · {r.count} prospek
                </span>
                <b>{currency(r.sales)}</b>
              </div>
            ))}
          </section>
          <section>
            <details>
              <summary>Bagaimana angka dihitung?</summary>
              <p>
                Prospek aktif mencakup semua catatan di luar sampah yang dibuat pada periode pilihan.
                Baru berarti tahap Baru. Sudah dihubungi mencakup kontak terakhir yang tercatat atau
                tahap Dihubungi sampai Selesai. Penawaran aktif meliputi Penawaran dan Negosiasi yang
                boleh dihubungi. Jadwal menggunakan hari ini di Jakarta.
              </p>
              <p>
                Potensi menjumlahkan perkiraan dari tahap Baru sampai Negosiasi yang boleh dihubungi.
                Deal dan omzet hanya menghitung transaksi unik yang dicatat berhasil dalam periode
                ini, termasuk milik prospek di sampah. Tahap Deal saja tidak menambah omzet. Segmen
                mengikuti data terkini.
              </p>
              <p>
                Konversi membagi jumlah prospek aktif periode ini yang punya setidaknya satu transaksi
                berhasil dalam periode yang sama dengan total prospek aktif periode ini.
              </p>
            </details>
          </section>
        </>
      )}
    </>
  )
}
