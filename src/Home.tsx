import { Story } from './Story'
import { useState, useEffect } from 'react'
import {
  ArrowUpRight,
  Menu,
  X,
  MessageCircle,
  MapPin,
  Shirt,
  ShoppingBag,
  Paintbrush,
  Clock3,
  Search,
} from 'lucide-react'
import {
  pages,
  historyEntries,
  resolvePage,
  photo,
  contact,
  productTile,
  type PageProps,
  type Store,
  type Article,
} from './model'
import { SearchBox, Picture, Share, Grid, ProductPage, Catalog, CategoryArt } from './Catalog'
import { Inquiry } from './Inquiry'
const services = [
  {
    slug: '/seragam',
    icon: Shirt,
    title: 'Seragam batik',
    intro:
      'Mulai dari jumlah pemakai, warna identitas, dan waktu pemakaian. Diskusikan kain, teknik, motif, serta minimum pemesanan dengan kami.',
    steps: [
      'Sampaikan kebutuhan tim dan tenggat.',
      'Tinjau pilihan bahan, motif, dan ukuran bersama admin.',
      'Sepakati desain, harga, jumlah, dan jadwal sebelum produksi.',
    ],
  },
  {
    slug: '/aksesori',
    icon: ShoppingBag,
    title: 'Aksesori',
    intro: 'Temukan tas, dompet, dan pouch untuk sehari-hari atau pilih hampers batik untuk hadiah.',
  },
  {
    slug: '/workshop',
    icon: Paintbrush,
    title: 'Workshop & outing class',
    intro:
      'Ajak teman sekelas, keluarga, atau komunitas berkreasi di Hans Batik, Sokaraja. Pilih kegiatan untuk rombongan Anda, lalu ajukan tanggal kunjungan.',
  },
]
function Services() {
  return (
    <div className="grid services">
      {services.map(({ slug, title, icon: Icon }) => (
        <a key={slug} href={slug}>
          <Icon size={29} />
          <h3>{title}</h3>
          <ArrowUpRight />
        </a>
      ))}
    </div>
  )
}
function Location({ data }: { data: Store }) {
  const { maps, hours, address, phone, wa } = contact(data)
  return (
    <section className="location" id="lokasi">
      <div>
        <div className="tag">Sokaraja · Banyumas</div>
        <h2>Kunjungi Hans Batik</h2>
        <p>
          <MapPin />
          {address}
        </p>
        <p>
          <Clock3 />
          {hours}
        </p>
      </div>
      <div className="actions">
        <a className="btn outline" href={maps}>
          Buka Google Maps <ArrowUpRight size={17} />
        </a>
        <a className="btn gold" href={wa}>
          <MessageCircle size={18} />+{phone}
        </a>
      </div>
    </section>
  )
}
function Portfolio({ data, kind = '' }: { data: Store; kind?: string }) {
  const [current, set] = useState(kind)
  const list = data.portfolio.filter(
    (p) => !current || p.kind.toLowerCase() === current.toLowerCase(),
  )
  if (!list.length && kind) return null
  return (
    <>
      {!kind && data.portfolio.length > 0 && (
        <label>
          Jenis dokumentasi
          <select value={current} onChange={(e) => set(e.target.value)}>
            <option value="">Semua</option>
            {[...new Set(data.portfolio.map((p) => p.kind))].map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
      )}
      {list.length ? (
        <div className="grid">
          {list.map((p, i) => (
            <article key={i}>
              <Picture pic={p.pic} alt={p.title} />
              <small>{p.kind}</small>
              <h3>{p.title}</h3>
            </article>
          ))}
        </div>
      ) : (
        <div className="notice">
          <h2>Ingin melihat contoh karya?</h2>
          <p>
            Belum ada dokumentasi untuk ditampilkan. Ceritakan kebutuhan Anda agar kami bisa
            menunjukkan contoh yang relevan.
          </p>
          <a
            className="more"
            href={contact(data).chat('boleh saya melihat contoh karya Hans Batik?')}
          >
            Tanya via WhatsApp <ArrowUpRight />
          </a>
        </div>
      )}
    </>
  )
}
function Articles({ items }: { items: Article[] }) {
  return (
    <div className="grid articles">
      {items.map((a) => (
        <a className="article" key={a.slug} href={'/blog/' + a.slug}>
          {a.pic && <Picture pic={a.pic} alt={a.title} />}
          <small>{a.category}</small>
          <h3>{a.title}</h3>
          <p>{a.body.replace(/!?\[([^\]]+)\]\([^)]+\)/g, '$1').slice(0, 115)}…</p>
          <span className="more">
            Baca artikel <ArrowUpRight size={16} />
          </span>
        </a>
      ))}
    </div>
  )
}
function FAQ({ data, workshop = false }: { data: Store; workshop?: boolean }) {
  const questions = [
    ...(workshop
      ? [
          {
            question: 'Bagaimana memilih kegiatan untuk outing class sekolah?',
            answer:
              'Jika masih ragu, pilih “Diskusikan dengan admin” pada formulir. Sertakan usia peserta, jumlah pendamping, dan tujuan pembelajaran agar kami bisa membantu memilih kegiatan.',
          },
          {
            question: 'Berapa biaya dan durasi kegiatan?',
            answer:
              'Ketuk “Hubungi kami” pada kegiatan yang Anda minati. Sebutkan jumlah peserta dan tanggal rencana kunjungan untuk menanyakan harga, durasi, kapasitas, serta perlengkapan yang perlu dibawa.',
          },
        ]
      : [
          {
            question: 'Bagaimana cara mengecek ketersediaan?',
            answer:
              'Buka katalog, pilih produk dan variannya, lalu gunakan tombol WhatsApp untuk menanyakan stok kepada kami.',
          },
          {
            question: 'Bagaimana meminta penawaran seragam?',
            answer:
              'Isi formulir Seragam dengan jumlah kebutuhan. Anda juga bisa menyertakan pilihan bahan dan tenggat.',
          },
        ]),
    {
      question: 'Apakah tanggal workshop langsung terpesan?',
      answer: 'Tanggal baru pasti setelah admin memeriksa ketersediaan dan memberikan konfirmasi.',
    },
    ...data.faqs,
  ]
  return (
    <div className="faq">
      {questions.map(({ question, answer }, i) => (
        <details key={i}>
          <summary>{question}</summary>
          <p>{answer}</p>
        </details>
      ))}
    </div>
  )
}
function Front(props: PageProps) {
  const { data } = props,
    s = data.settings,
    featured = data.products.filter((p) => p.featured).slice(0, 4)
  const parts: Record<string, React.ReactNode> = {
    kategori: (
      <div className="categories">
        {data.categories.map((c) => {
          const pic = data.products.find((p) => p.category === c.slug && p.images.length > 0)
            ?.images[0]
          return (
            <a key={c.slug} href={'/katalog?kategori=' + encodeURIComponent(c.slug)}>
              {pic ? (
                <span className="category-art category-photo">
                  <Picture pic={pic} alt="" />
                </span>
              ) : ['seragam', 'aksesori'].includes(c.slug) ? (
                <CategoryArt category={c.slug} />
              ) : (
                <ShoppingBag />
              )}
              <div>
                <h3>{c.name}</h3>
                <span>
                  {c.slug === 'seragam'
                    ? 'Pilihan untuk tim dan instansi'
                    : c.slug === 'aksesori'
                      ? 'Untuk dipakai atau dihadiahkan'
                      : 'Jelajahi koleksi'}
                </span>
                <strong className="more">
                  Lihat katalog <ArrowUpRight size={16} />
                </strong>
              </div>
            </a>
          )
        })}
      </div>
    ),
    unggulan: featured.length > 0 && (
      <>
        <h2>Produk unggulan</h2>
        <Grid {...props} items={featured} />
      </>
    ),
    terbaru: data.products.some((p) => p.images.length || productTile(p)) && (
      <>
        <h2>Koleksi terbaru</h2>
        <Grid
          {...props}
          items={[...data.products]
            .sort((a, b) => b.created_at.localeCompare(a.created_at))
            .slice(0, 4)}
        />
        <a className="more" href="/katalog">
          Lihat seluruh katalog <ArrowUpRight />
        </a>
      </>
    ),
    layanan: (
      <>
        <div className="tag">Layanan Hans Batik</div>
        <h2>Untuk tim, acara, dan kunjungan</h2>
        <Services />
      </>
    ),
    keunggulan: (
      <div className="note">
        <h2>Memilih batik bersama</h2>
        <p>
          Bandingkan motif untuk diri sendiri, diskusikan seragam satu tim, atau datang langsung ke
          toko di Sokaraja.
        </p>
        <a href="/panduan" className="more">
          Panduan pemesanan <ArrowUpRight size={17} />
        </a>
      </div>
    ),
    portofolio: data.portfolio.length > 0 && (
      <>
        <h2>Portofolio</h2>
        <Portfolio data={{ ...data, portfolio: data.portfolio.slice(0, 3) }} />
      </>
    ),
    testimoni: data.reviews.length > 0 && (
      <>
        <h2>Cerita pelanggan</h2>
        {data.reviews.slice(0, 3).map((r, i) => (
          <blockquote key={i}>{r}</blockquote>
        ))}
      </>
    ),
    artikel: data.articles.length > 0 && (
      <>
        <h2>Inspirasi terbaru</h2>
        <Articles items={data.articles.slice(0, 3)} />
      </>
    ),
    galeri: !!data.gallery?.length && (
      <>
        <h2>Galeri Hans Batik</h2>
        <div className="grid">
          {data.gallery.map((g, i) => (
            <article key={i}>
              <Picture pic={g.pic} alt={g.title} />
              <h3>{g.title}</h3>
            </article>
          ))}
        </div>
      </>
    ),
    lokasi: <Location data={data} />,
    penutup: (
      <div className="actions">
        <a className="btn" href="/katalog">
          Lihat Katalog
        </a>
        <a className="btn gold" href={contact(data).wa}>
          Konsultasi WhatsApp
        </a>
      </div>
    ),
  }
  const order =
    typeof s.sections === 'string'
      ? [...new Set(s.sections.split(',').map((k) => k.trim()))]
      : Object.keys(parts)
  return (
    <>
      <section className={photo(s.hero) ? 'hero' : 'hero illustrated'}>
        <div className="visual">
          {photo(s.hero) ? (
            <img src={photo(s.hero)} alt={s.hero?.alt || ''} fetchPriority="high" />
          ) : (
            <>
              <img
                src="/ilustrasi/banyumas.webp"
                srcSet="/ilustrasi/banyumas-sm.webp 850w, /ilustrasi/banyumas.webp 1536w"
                sizes="(max-width: 839px) 125vw, 86vw"
                alt="Ilustrasi pasangan mengenakan seragam dan membawa tas batik bernuansa biru dan emas"
                fetchPriority="high"
              />
              <span className="art-caption">Ilustrasi</span>
            </>
          )}
        </div>
        <div className="wrap">
          <div className="copy">
            <div className="tag">
              Hans Batik <em>/</em> Indonesia
            </div>
            <h1>{s.title || pages['/']}</h1>
            {s.subtitle && <p>{s.subtitle}</p>}
            <SearchBox />
            <div className="actions">
              <a className="btn" href="/katalog?kategori=aksesori">
                Lihat Aksesori <ArrowUpRight size={18} />
              </a>
              <a className="btn outline" href="/seragam">
                Pesan Seragam <ArrowUpRight size={18} />
              </a>
              <a href={contact(data).wa} className="btn gold mobile">
                <MessageCircle />
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>
      <div className="wrap sections">
        {order
          .filter((k) => Object.hasOwn(parts, k) && parts[k])
          .map((k) => (
            <section key={k}>{parts[k]}</section>
          ))}
      </div>
    </>
  )
}
const notes: Record<string, string[][]> = {
  '/privasi': [
    [
      'Data yang kami gunakan',
      'Nama, WhatsApp, dan rincian yang Anda berikan di formulir disimpan untuk menanggapi pertanyaan, menyiapkan penawaran, atau memeriksa jadwal. Isikan hanya data yang diperlukan.',
    ],
    [
      'Akses dan pilihan Anda',
      'Permintaan disimpan di Supabase dan diproses melalui Cloudflare. Akses pengelolaan dibatasi untuk admin. Hubungi kami untuk meminta akses, koreksi, atau penghapusan data Anda.',
    ],
    [
      'Layanan pihak ketiga',
      'Tautan WhatsApp dan Google Maps membuka layanan pihak ketiga dengan ketentuan privasi masing-masing. Draf WhatsApp baru dikirim jika Anda menekan kirim di WhatsApp.',
    ],
  ],
  '/ketentuan': [
    [
      'Informasi produk',
      'Periksa kembali harga, pilihan varian, jumlah, dan ketersediaan dengan admin sebelum memesan. Warna pada layar dapat berbeda dari kain asli.',
    ],
    [
      'Permintaan dan reservasi',
      'Formulir mencatat permintaan awal. Rincian pemesanan, waktu produksi, pengiriman, dan jadwal kunjungan perlu disepakati bersama admin. Situs ini tidak menerima pembayaran.',
    ],
  ],
  '/panduan': [
    [
      '01  Pilih koleksi',
      'Cari nama atau motif di katalog dan buka detail produk. Periksa foto dan pilih varian jika tersedia.',
    ],
    [
      '02  Ceritakan kebutuhan',
      'Ketuk Tanya via WhatsApp untuk meninjau draf berisi nama dan kode produk. Untuk seragam atau aksesori, isi formulir penawaran.',
    ],
    [
      '03  Periksa kembali',
      'Pastikan stok, ukuran, harga, jumlah, jadwal, dan cara penerimaan sudah sesuai sebelum menyetujui pesanan dengan admin.',
    ],
  ],
}
function About({ data }: { data: Store }) {
  const cover = data.gallery?.[0]?.pic
  const history = historyEntries(data.settings.history)
  return (
    <div className="about">
      <section className="about-intro">
        <div className="about-heading">
          <div className="tag">Dari Sokaraja untuk Nusantara</div>
          <h1>{pages['/tentang']}</h1>
        </div>
        <div className="about-image">
          {cover && photo(cover) ? (
            <Picture pic={cover} alt="Galeri Hans Batik" priority />
          ) : (
            <>
              <img
                src="/ilustrasi/tentang.webp"
                width={1200}
                height={800}
                alt="Ilustrasi pembatik menggambar motif daun talas dengan canting di atas kain"
                fetchPriority="high"
              />
              <span className="art-caption">Ilustrasi</span>
            </>
          )}
        </div>
        <div className="about-copy">
          <p>
            {data.settings.about ||
              'Hans Batik adalah pusat batik Banyumasan dan oleh-oleh khas Purwokerto di Sokaraja. Temukan seragam, aksesori, dan kegiatan membatik bersama kami.'}
          </p>
          <div className="actions">
            <a className="btn" href="/katalog">
              Lihat katalog <ArrowUpRight size={17} />
            </a>
            <a className="more" href="#lokasi">
              <MapPin size={17} />
              Kunjungi kami
            </a>
          </div>
        </div>
      </section>
      {history.length > 0 && (
        <section className="journey">
          <h2>Perjalanan kami</h2>
          <ol>
            {history.map(({ year, heading, body }, i) => (
              <li key={i}>
                {year && <span className="year">{year}</span>}
                {heading && <h3>{heading}</h3>}
                <p>{body}</p>
              </li>
            ))}
          </ol>
        </section>
      )}
      <section className="motif-story">
        <div>
          <div className="tag">Batik Banyumasan</div>
          <h2>Daun talas dalam motif Lumbon</h2>
        </div>
        <div>
          <p>
            Perhatikan lekuk daun talas dan garis-garis yang menyebar dari pangkalnya. Bentuk daun
            inilah yang mengilhami motif Lumbon. Salah satu tafsir motif ini adalah keteguhan hati
            dalam memegang prinsip.
          </p>
          <a
            className="more"
            href="https://prosiding.unimus.ac.id/index.php/semnas/article/download/864/873#page=4"
            target="_blank"
            rel="noopener noreferrer"
          >
            Kajian motif Lumbon · UNIMUS (PDF) <ArrowUpRight size={16} />
          </a>
        </div>
      </section>
      <section className="about-links">
        <h2>Jelajahi Hans Batik</h2>
        <Services />
      </section>
      <Location data={data} />
    </div>
  )
}
function Content(props: PageProps) {
  const { data, origin, path, query } = props,
    s = data.settings,
    { article, product, missing } = resolvePage(data, path)
  if (missing)
    return (
      <>
        <p>
          {props.offline
            ? 'Konten belum bisa dimuat. Silakan coba lagi.'
            : 'Tautan ini tidak tersedia. Anda bisa melanjutkan dari katalog.'}
        </p>
        <a className="btn" href="/katalog">
          Lihat Katalog
        </a>
      </>
    )
  if (product) return <ProductPage {...props} product={product} />
  if (path === '/katalog') return <Catalog {...props} />
  if (path === '/kontak')
    return (
      <>
        <Location data={data} />
        <Inquiry {...props} />
      </>
    )
  if (path === '/portofolio') return <Portfolio data={data} />
  if (path === '/faq') return <FAQ data={data} />
  if (path === '/tentang') return <About data={data} />
  const service = services.find((x) => x.slug === path)
  if (service && path === '/workshop')
    return (
      <>
        <div className="workshop-intro">
          <p>{s.workshop || service.intro}</p>
          <a className="more" href={contact(data).maps}>
            <MapPin size={17} />
            Lokasi kegiatan
          </a>
        </div>
        <Inquiry {...props} />
        <Portfolio data={data} kind="workshop" />
        <h2>Pertanyaan umum</h2>
        <FAQ data={data} workshop />
      </>
    )
  if (service)
    return (
      <>
        <div className="split intro">
          <p>{(path === '/seragam' ? s.uniform : s.souvenir) || service.intro}</p>
          {service.steps ? (
            <ol>
              {service.steps.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ol>
          ) : (
            <div className="actions">
              <a className="btn" href="#formulir">
                Minta penawaran
              </a>
              <a href="/katalog?kategori=aksesori" className="more">
                Lihat katalog <ArrowUpRight size={17} />
              </a>
            </div>
          )}
        </div>
        {path === '/seragam' && (
          <div className="actions uniform-actions">
            <a href="#formulir" className="btn">
              Minta penawaran <ArrowUpRight size={17} />
            </a>
            <a
              className="more"
              href={contact(data).chat(
                'saya ingin berkonsultasi tentang seragam batik untuk tim. Boleh minta foto motif dan informasi pemesanan?',
              )}
            >
              Konsultasi WhatsApp <MessageCircle size={17} />
            </a>
          </div>
        )}
        {(path === '/seragam' || path === '/aksesori') && (
          <Grid {...props} items={data.products.slice(0, 4)} />
        )}
        <Portfolio data={data} kind={path.slice(1)} />
        <Inquiry {...props} />
        <h2>Pertanyaan umum</h2>
        <FAQ data={data} />
      </>
    )
  if (article) {
    const others = data.articles
      .filter((a) => a.slug !== article.slug && a.category === article.category)
      .slice(0, 3)
    return (
      <>
        <article className="prose">
          <small>
            {article.category} · {article.date.slice(0, 10)}
          </small>
          {article.pic && <Picture priority pic={article.pic} alt={article.title} />}
          <Story text={article.body} />
          {article.product && (
            <a className="more" href={'/produk/' + article.product}>
              Lihat produk terkait <ArrowUpRight />
            </a>
          )}
          <Share url={origin + path} title={article.title} />
        </article>
        {others.length > 0 && (
          <>
            <h2>Artikel terkait</h2>
            <Articles items={others} />
          </>
        )}
      </>
    )
  }
  if (path === '/blog') {
    const params = new URLSearchParams(query),
      q = params.get('q') || '',
      cat = params.get('kategori') || ''
    const items = data.articles.filter(
      (a) =>
        (!cat || cat === a.category) &&
        (a.title + ' ' + a.body).toLowerCase().includes(q.toLowerCase()),
    )
    return (
      <>
        <form className="blogsearch" action="/blog">
          <input
            type="search"
            name="q"
            defaultValue={q}
            aria-label="Cari artikel"
            placeholder="Cari artikel"
          />
          <select name="kategori" aria-label="Kategori artikel" defaultValue={cat}>
            <option value="">Semua kategori</option>
            {[...new Set(data.articles.map((a) => a.category).filter(Boolean))].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <button className="btn">Cari</button>
        </form>
        {items.length ? (
          <Articles items={items} />
        ) : (
          <p>
            Belum ada artikel {q || cat ? 'yang cocok' : 'yang diterbitkan'}.{' '}
            <a className="more" href="/panduan">
              Baca panduan pemesanan
            </a>
          </p>
        )}
      </>
    )
  }
  return (
    <div className="prose">
      {notes[path]?.map(([t, b]) => (
        <section key={t}>
          <h2>{t}</h2>
          <p>{b}</p>
        </section>
      ))}
      <a className="btn outline" href="/kontak">
        Hubungi kami
      </a>
    </div>
  )
}
export function Home(props: PageProps) {
  const { data, path, offline } = props,
    { wa, maps } = contact(data),
    s = data.settings,
    { title, group } = resolvePage(data, path)
  const [menu, toggle] = useState(false)
  useEffect(() => {
    if (menu) document.querySelector<HTMLAnchorElement>('#nav a')?.focus()
  }, [menu])
  const brand = (
    <a className="brand" href="/">
      <img
        width="50"
        height="50"
        src={photo(s.logo?.thumb ? { ...s.logo, path: s.logo.thumb } : s.logo) || '/logo.webp'}
        alt=""
      />
      Hans Batik
    </a>
  )
  const links = [
    ['Katalog', '/katalog'],
    ['Seragam', '/seragam'],
    ['Aksesori', '/aksesori'],
    ['Tentang', '/tentang'],
    ['Workshop', '/workshop'],
    ['Portofolio', '/portofolio'],
    ['Inspirasi', '/blog'],
    ['Kontak', '/kontak'],
  ]
  return (
    <>
      <a href="#utama" className="skip">
        Lewati navigasi
      </a>
      {s.announcement && <aside>{s.announcement}</aside>}
      <header
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            toggle(false)
            document.getElementById('menu')?.focus()
          }
        }}
      >
        <div className="wrap bar">
          {brand}
          <nav aria-label="Utama" id="nav" className={menu ? 'open' : ''}>
            {links.map(([label, url], i) => (
              <a key={url} className={i > 4 ? 'mobile' : ''} href={url}>
                {label}
              </a>
            ))}
          </nav>
          <a href={maps} className="map">
            Sokaraja, Banyumas <ArrowUpRight size={15} />
          </a>
          <a className="btn gold desktop" href={wa}>
            <MessageCircle size={18} />
            WhatsApp
          </a>
          <a href="/katalog" className="mobile icon" aria-label="Buka pencarian">
            <Search />
          </a>
          <button
            className="mobile icon"
            id="menu"
            aria-expanded={menu}
            aria-label={menu ? 'Tutup menu' : 'Buka menu'}
            aria-controls="nav"
            onClick={() => toggle(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main id="utama">
        {offline && (
          <aside role="status">
            Koleksi belum bisa dimuat. Anda tetap bisa menghubungi kami lewat WhatsApp.
          </aside>
        )}
        {path === '/' ? (
          <Front {...props} />
        ) : (
          <div className="wrap page">
            <nav className="crumb" aria-label="Jejak halaman">
              <a href="/">Beranda</a>
              {group && (
                <>
                  {' '}
                  / <a href={group}>{pages[group]}</a>
                </>
              )}{' '}
              / {title}
            </nav>
            {path !== '/tentang' && <h1>{title}</h1>}
            <Content {...props} />
          </div>
        )}
      </main>
      <footer>
        <div className="wrap foot">
          <div>
            {brand}
            <p>
              Seragam dan aksesori batik
              <br />
              untuk Nusantara
            </p>
            <a href={wa}>
              WhatsApp <ArrowUpRight size={16} />
            </a>
          </div>
          <div>
            {links.slice(0, 5).map(([l, u]) => (
              <a key={u} href={u}>
                {l}
              </a>
            ))}
          </div>
          <div>
            {links.slice(5).map(([l, u]) => (
              <a key={u} href={u}>
                {l}
              </a>
            ))}
            <a href={maps}>Lokasi toko</a>
          </div>
          <div>
            {['/panduan', '/faq', '/privasi', '/ketentuan'].map((u) => (
              <a key={u} href={u}>
                {pages[u]}
              </a>
            ))}
            {(['instagram', 'tiktok', 'facebook', 'shopee'] as const).map(
              (k) =>
                s[k]?.startsWith('https://') && (
                  <a key={k} href={s[k]}>
                    {k}
                  </a>
                ),
            )}
          </div>
        </div>
      </footer>
    </>
  )
}
