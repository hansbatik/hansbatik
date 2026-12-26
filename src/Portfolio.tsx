import { useRef, useState } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight, MessageCircle, X, ZoomIn } from 'lucide-react'
import { contact, institutionGroups, photo, type Store } from './model'
import { Picture } from './Catalog'

export function Portfolio({
  data,
  kind = '',
  preview = false,
}: {
  data: Store
  kind?: string
  preview?: boolean
}) {
  const [current, setCurrent] = useState('')
  const [index, select] = useState<number | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const full = !preview && !kind
  const groups = full ? institutionGroups(data.settings.institutions) : []
  const items = data.portfolio.filter((p) => !kind || p.kind.toLowerCase() === kind)
  const list = current ? items.filter((p) => p.kind === current) : items
  const active = index === null ? null : list[index]
  function move(delta: number) {
    select((i) => (i === null ? null : (i + delta + list.length) % list.length))
  }
  if (!items.length && !full) return null
  if (!items.length && !groups.length)
    return (
      <div className="notice">
        <h2>Ingin melihat contoh karya?</h2>
        <a className="more" href={contact(data).chat('boleh saya melihat contoh karya Hans Batik?')}>
          Tanya via WhatsApp <ArrowUpRight />
        </a>
      </div>
    )
  return (
    <section className="portfolio">
      {!full && <h2>{preview ? 'Portofolio' : 'Portofolio ' + items[0].kind.toLowerCase()}</h2>}
      {full && items.length > 0 && (
        <>
          <p>
            Dari seragam tim hingga busana sehari-hari, lihat bagaimana batik Hans Batik dikenakan
            dalam berbagai kesempatan.
          </p>
          <div role="group" aria-label="Pilih jenis foto" className="photo-filters">
            {['', ...new Set(items.map((p) => p.kind).filter(Boolean))].map((k) => (
              <button key={k} aria-pressed={current === k} onClick={() => setCurrent(k)}>
                {k || 'Semua'}{' '}
                <span>{k ? items.filter((p) => p.kind === k).length : items.length}</span>
              </button>
            ))}
          </div>
        </>
      )}
      {items.length > 0 && (
        <div className="photo-grid">
          {list.map((p, i) => (
            <button
              className={'photo-entry' + (p.kind.toLowerCase() === 'busana' ? ' portrait' : '')}
              key={p.pic.path + i}
              aria-label={'Perbesar foto ' + p.title}
              aria-haspopup="dialog"
              onClick={() => {
                select(i)
                dialog.current?.showModal()
              }}
            >
              <span>
                <Picture pic={p.pic} alt={p.title} priority={full && i === 0} />
                <ZoomIn size={18} />
              </span>
              {p.title}
            </button>
          ))}
        </div>
      )}
      <dialog
        className="photo-view"
        ref={dialog}
        aria-label="Foto portofolio"
        onClose={() => select(null)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') move(1)
          if (e.key === 'ArrowLeft') move(-1)
        }}
      >
        <div>
          <button aria-label="Tutup foto" onClick={() => dialog.current?.close()}>
            <X />
          </button>
          <strong aria-live="polite">{active?.title}</strong>
        </div>
        {active && (
          <img key={active.pic.path} src={photo(active.pic)} alt={active.pic.alt || active.title} />
        )}
        {list.length > 1 && (
          <div>
            <button aria-label="Foto sebelumnya" onClick={() => move(-1)}>
              <ChevronLeft />
            </button>
            <span>
              {(index ?? 0) + 1} / {list.length}
            </span>
            <button aria-label="Foto berikutnya" onClick={() => move(1)}>
              <ChevronRight />
            </button>
          </div>
        )}
      </dialog>
      {!full ? (
        <a className="more" href="/portofolio">
          Lihat seluruh portofolio <ArrowUpRight size={17} />
        </a>
      ) : (
        <>
          {groups.length > 0 && (
            <section className="institutions" id="instansi">
              <h2>Instansi dan organisasi</h2>
              <p>Beberapa instansi dan organisasi yang pernah memesan batik di Hans Batik.</p>
              <div>
                {groups.map(({ sector, names }, i) => (
                  <div key={i}>
                    <h3>{sector}</h3>
                    <ul>
                      {names.map((name, j) => (
                        <li key={j}>{name}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}
          <div className="location">
            <div>
              <h2>Seragam untuk tim Anda</h2>
              <p>Ceritakan pilihan warna, jumlah pemakai, dan kapan seragam akan dikenakan.</p>
            </div>
            <div className="actions">
              <a className="btn gold" href="/seragam#formulir">
                Minta penawaran <ArrowUpRight size={17} />
              </a>
              <a
                className="btn outline"
                href={contact(data).chat(
                  'saya tertarik dengan seragam di portofolio. Bisa dibantu memilih motif untuk tim kami?',
                )}
              >
                <MessageCircle size={18} /> WhatsApp
              </a>
            </div>
          </div>
        </>
      )}
    </section>
  )
}
