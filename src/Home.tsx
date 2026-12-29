import { Shopping, FloatingChat } from './Shopping'
import { Reviews } from './CustomerReviews'
import {Tailoring,SizeGuide,TailorLinks} from './Tailoring'
import { Channels } from './SocialLinks'
import { WhyHans, UniformIntro, UniformGuide } from './Services'
import { latestSelection } from './collection'
import { Policy } from './Policy'
import { FAQ, OrderGuide } from './Help'
import { Portfolio } from './Portfolio'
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
  articleIllustration,
  articleExcerpt,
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
  },
  {
    slug: '/aksesori',
    icon: ShoppingBag,
    title: 'Aksesori',
    intro:
      'Temukan tas, dompet, dan pouch untuk sehari-hari atau pilih hampers batik untuk hadiah.',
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
function ArticleCover({ item, priority = false }: { item: Article; priority?: boolean }) {
  if (item.pic) return <Picture pic={item.pic} alt={item.title} priority={priority} />
  const art = articleIllustration(item)
  return art ? (
    <img
      className="picture"
      src={art.src}
      srcSet={priority ? undefined : [400, 720].map(width =>
        '/ilustrasi/preview/' + item.slug + '-' + width + '.webp ' + width + 'w'
      ).join(', ')}
      sizes={priority ? undefined : '(max-width: 637px) 90vw, (max-width: 980px) 45vw, 30vw'}
      alt={art.alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      width={720}
      height={540}
    />
  ) : null
}
function Articles({ items }: { items: Article[] }) {
  return (
    <div className="grid articles">
      {items.map((a) => (
        <a className="article" key={a.slug} href={'/blog/' + a.slug}>
          <ArticleCover item={a} />
          <small>{a.category}</small>
          <h3>{a.title}</h3>
          <p>{articleExcerpt(a.body)}</p>
          <span className="more">
            Baca artikel <ArrowUpRight size={16} />
          </span>
        </a>
      ))}
    </div>
  )
}
function Front(props: PageProps) {
  const { data } = props,
    s = data.settings,
    latest = latestSelection(data.products),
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
        <div className="collection-heading">
          <div>
            <div className="tag">Koleksi terbaru</div>
            <h2>Pilihan untuk Anda dan tim</h2>
          </div>
          <a className="more" href="/katalog">
            Lihat seluruh katalog <ArrowUpRight size={18} />
          </a>
        </div>
        <Grid {...props} items={latest} />
      </>
    ),
    layanan: (
      <><TailorLinks/><div className="home-workshop">
        <div>
          <div className="tag">Workshop &amp; outing class</div>
          <h2>Satu kelas, beragam karya</h2>
          <p>
            Dari titik pertama di kain hingga sapuan warna di gerabah dan tampah. Pilih kegiatan
            kreatif untuk sekolah, keluarga, atau komunitas di Sokaraja.
          </p>
          <a className="more" href="/workshop">
            Jelajahi kegiatan <ArrowUpRight size={17} />
          </a>
        </div>
        <div className="craft-strip">
          <img
            src="/ilustrasi/workshop.webp"
            srcSet="/ilustrasi/preview/workshop-600.webp 600w, /ilustrasi/preview/workshop-1020.webp 1020w, /ilustrasi/workshop.webp 1620w"
            sizes="(max-width: 819px) 90vw, 48vw"
            alt="Ilustrasi kain batik, gerabah, dan tampah lukis"
            width="1620"
            height="540"
            loading="lazy"
          />
          <span className="art-caption">Ilustrasi</span>
        </div>
      </div>
    </>),
    keunggulan: <WhyHans />,
    portofolio: data.portfolio.length > 0 && <Portfolio data={data} preview />,
    testimoni: <Reviews reviews={data.reviews} overall={props.rating} />,
    artikel: data.articles.length > 0 && (
      <>
        <h2>Inspirasi terbaru</h2>
        <Articles items={data.articles.slice(0, 3)} />
        <a className="more" href="/blog">
          Lihat semua artikel <ArrowUpRight size={17} />
        </a>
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
      <div className="closing">
        <h2>Sudah punya motif incaran?</h2>
        <p>
          Kirim kode produk atau ceritakan kebutuhan Anda. Kami bantu mencocokkan motif, ukuran, dan
          jumlah pesanan.
        </p>
        <div className="actions">
          <a className="btn" href="/katalog">
            Lihat Katalog
          </a>
          <a className="btn gold" href={contact(data).wa}>
            Konsultasi WhatsApp
          </a>
        </div>
      </div>
    ),
  }
  const order =
    typeof s.sections === 'string'
      ? [...new Set(s.sections.split(',').map((k) => k.trim()))]
      : Object.keys(parts)
  return (
    <>
      <section className={photo(data.cover) ? 'hero photographed' : 'hero illustrated'}>
        <div className="visual">
          {photo(data.cover) ? (
            <img
              src={photo(data.cover)}
              alt={data.cover?.alt || 'Hans Batik'}
              fetchPriority="high"
            />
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
              Hans Batik <em>/</em> Sejak 2010
            </div>
            <h1>{s.title || pages['/']}</h1>
            {s.subtitle && <p>{s.subtitle}</p>}
            <SearchBox placeholder="Cari produk batik" />
            <div className="actions">
              <a className="btn" href="/katalog?kategori=aksesori">
                Lihat aksesori <ArrowUpRight size={18} />
              </a>
              <a className="btn outline" href="/seragam">
                Pesan seragam <ArrowUpRight size={18} />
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
function About({ data }: { data: Store }) {
  const cover = data.cover
  const history = historyEntries(data.settings.history)
  return (
    <div className="about">
      <section className="about-intro">
        <div className="about-heading">
          <div className="tag">Dari Sokaraja untuk Nusantara</div>
          <h1>{pages['/tentang']}</h1>
        </div>
        <div className={cover && !data.gallery?.length ? 'about-image branded' : 'about-image'}>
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
        <a className="more" href="/portofolio">
          Lihat portofolio Hans Batik <ArrowUpRight size={17} />
        </a>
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
  if(path==='/jasa-jahit'||path==='/batik-custom')return <Tailoring data={data} custom={path==='/batik-custom'}/>
  if(path==='/panduan-ukuran')return <SizeGuide data={data}/>
  if (path === '/katalog') return <Catalog {...props} />
  if (path === '/kontak')
    return (
      <>
        <Location data={data} />
        <Channels data={data} />
        <Reviews />
        <Inquiry {...props} />
      </>
    )
  if (path === '/portofolio') return <Portfolio data={data} />
  if (path === '/panduan') return <OrderGuide data={data} query={query} />
  if (path === '/privasi' || path === '/ketentuan') return <Policy path={path} data={data} />
  if (path === '/faq') return <FAQ data={data} />
  if (path === '/tentang') return <About data={data} />
  const service = services.find((x) => x.slug === path)
  if (service && path === '/workshop')
    return (
      <>
        <div className="workshop-intro">
          <p>{s.workshop || service.intro}</p>
          <div className="actions">
            <a href="#formulir" className="btn">
              Ajukan kunjungan <ArrowUpRight size={16} />
            </a>
            <a className="more" href={contact(data).maps}>
              <MapPin size={17} />
              Lokasi kegiatan
            </a>
          </div>
        </div>
        <Inquiry {...props} />
        <Portfolio data={data} kind="workshop" />
        <h2>Pertanyaan umum</h2>
        <FAQ data={data} service="Workshop" />
      </>
    )
  if (service)
    return (
      <>
        {path === '/seragam' ? (
          <UniformIntro data={data} intro={s.uniform || service.intro} />
        ) : (
          <div className="split intro">
            <p>{s.souvenir || service.intro}</p>
            <div className="actions">
              <a className="btn" href="#formulir">
                Minta penawaran
              </a>
              <a href="/katalog?kategori=aksesori" className="more">
                Lihat katalog <ArrowUpRight size={17} />
              </a>
            </div>
          </div>
        )}
        {data.products.length > 0 && (
          <>
            <div className="collection-heading">
              <h2>{path === '/seragam' ? 'Pilihan seragam' : 'Pilihan aksesori'}</h2>
              <a href={'/katalog?kategori=' + path.slice(1)} className="more">
                Lihat semua <ArrowUpRight size={16} />
              </a>
            </div>
            <Grid {...props} items={data.products.slice(0, 4)} />
          </>
        )}
        {path === '/seragam' && <><TailorLinks/><UniformGuide data={data}/></>}
        <Portfolio data={data} kind={path.slice(1)} />
        <Inquiry {...props} />
        <h2>Pertanyaan umum</h2>
        <FAQ data={data} service={path === '/seragam' ? 'Seragam' : 'Aksesori'} />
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
            {article.category && article.category + ' · '}Hans Batik ·{' '}
            <time dateTime={article.date}>{article.date.slice(0, 10)}</time>
          </small>
          <ArticleCover item={article} priority />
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
  return null
}
export function Home(props: PageProps) {
  const { data, path, offline } = props,
    { wa, maps } = contact(data),
    s = data.settings,
    { title, group } = resolvePage(data, path)
  useEffect(() => {
    if (location.hash === '#cari-produk') document.getElementById('cari-produk')?.focus()
  }, [])
  const [menu, toggle] = useState(false)
  useEffect(() => {
    if (!menu) return
    const nav = document.getElementById('nav')!
    const button = document.getElementById('menu')!
    const wide = window.matchMedia('(min-width: 1010px)')
    const close = () => toggle(false)
    function dismiss(event: Event) {
      if (event.target instanceof Node && !nav.contains(event.target) && !button.contains(event.target)) close()
    }
    nav.querySelector('a')?.focus({ preventScroll: true })
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    wide.addEventListener('change', close)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
      wide.removeEventListener('change', close)
    }
  }, [menu])
  const brand = (
    <a className="brand" href="/">
      <img
        width="50"
        height="50"
        src={
          photo(s.logo?.thumb ? { ...s.logo, path: s.logo.thumb } : s.logo) ||
          '/ilustrasi/preview/logo.webp'
        }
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
    ['Jasa jahit', '/jasa-jahit'],
    ['Batik custom','/batik-custom'],
    ['Panduan ukuran','/panduan-ukuran'],
  ]
  return (
    <>
      <a href="#utama" className="skip">
        Lewati navigasi
      </a>
      {s.announcement && <aside>{s.announcement}</aside>}
      <header
        onKeyDown={(e) => {
          if (menu && e.key === 'Escape') {
            toggle(false)
            document.getElementById('menu')?.focus()
          }
        }}
      >
        <div className="wrap bar">
          {brand}
          <nav aria-label="Utama" id="nav" className={menu ? 'open' : ''}>
            <a className="mobile" href="/" aria-current={path === '/' ? 'page' : undefined}>Beranda</a>
            {links.map(([label, url], i) => (
              <a key={url} className={i > 4 ? 'mobile' : ''} href={url}
                aria-current={url === path ? 'page' : undefined}>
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
          <a href="/katalog#cari-produk" className="mobile icon" aria-label="Buka pencarian">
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
      <Shopping product={resolvePage(data,path).product}>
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
      <FloatingChat {...props}/>
      </Shopping>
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
            <Channels data={data} compact />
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
            <a href="/kontak#ulasan">Ulasan pelanggan</a>
            <a href={maps}>Lokasi toko</a>
          </div>
          <div>
            <a href="/katalog?daftar=favorit">Favorit saya</a>
            <a href="/katalog?daftar=riwayat">Terakhir dilihat</a>
            {['/panduan', '/faq', '/privasi', '/ketentuan'].map((u) => (
              <a key={u} href={u}>
                {pages[u]}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </>
  )
}
