import { ArrowUp, ArrowUpRight, MessageCircle } from 'lucide-react'
import { contact, pages, type Store } from './model'
import { policies } from './policies'

export function Policy({ path, data }: { path: keyof typeof policies; data: Store }) {
  const { sections, intro, contactTitle, message } = policies[path]
  const { address, hours, phone, chat } = contact(data)
  const other = path === '/privasi' ? '/ketentuan' : '/privasi'
  const contents = (
    <nav aria-label="Daftar isi">
      {sections.map(([id, title], i) => (
        <a href={'#' + id} key={id}>
          <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
          {title}
        </a>
      ))}
      <a href="#bantuan" className="more">
        <MessageCircle size={17} aria-hidden="true" />
        {contactTitle}
      </a>
    </nav>
  )
  return (
    <div className="policy">
      <div className="policy-copy">
        <small>
          Diperbarui <time dateTime="2026-12-27">27 Desember 2026</time>
        </small>
        <p className="policy-intro">{intro}</p>
        <details className="policy-mobile">
          <summary>Daftar isi</summary>
          {contents}
        </details>
        {sections.map(([id, title, ...text], i) => (
          <section id={id} key={id} tabIndex={-1}>
            <h2>
              <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              {title}
            </h2>
            {text.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </section>
        ))}
        <section id="bantuan" tabIndex={-1} className="help-box">
          <h2>{contactTitle}</h2>
          <p>
            <strong>Admin Hans Batik</strong> · WhatsApp +{phone}
            <br />
            {address}
            <br />
            {hours}
          </p>
          <div className="actions">
            <a className="btn gold" href={chat(message)}>
              <MessageCircle size={18} aria-hidden="true" />
              {path === '/privasi' ? 'Hubungi admin' : 'Sampaikan keluhan'}
            </a>
            <a className="more" href="/kontak#formulir">
              Formulir kontak <ArrowUpRight size={17} />
            </a>
          </div>
        </section>
      </div>
      <div className="policy-index">
        <strong>Daftar isi</strong>
        {contents}
      </div>
      <div className="help-end">
        <div className="actions">
          {[other, '/panduan', '/faq'].map((url) => (
            <a key={url} className="more" href={url}>
              {pages[url]}
            </a>
          ))}
        </div>
        <a href="#utama">
          Kembali ke atas <ArrowUp size={17} />
        </a>
      </div>
    </div>
  )
}
