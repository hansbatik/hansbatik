import { SaveProduct, CatalogTools, ListHeading, useSaved } from './Shopping'
import { buyingTips, mixed, overview, catalogOptions } from './collection'
import { useRef, useState, useEffect } from 'react'
import {
  ArrowUpRight,
  Search,
  SlidersHorizontal,
  ZoomIn,
  Share2,
  Copy,
  X,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import {
  photo,
  contact,
  price,
  productTile,
  matchProducts,
  money,
  type Product,
  type Photo,
  type Store,
  type PageProps,
} from './model'
export function SearchBox({
  value = '',
  placeholder = 'Cari seragam atau aksesori',
  action = '/katalog',
}) {
  return (
    <form className="search" action={action} role="search">
      <input
        aria-label={placeholder}
        name="q"
        type="search"
        defaultValue={value}
        maxLength={64}
        placeholder={placeholder}
      />
      <button aria-label="Cari">
        <Search />
      </button>
    </form>
  )
}
export function Picture({
  pic,
  alt,
  priority = false,
  thumb = false,
}: {
  pic?: Photo
  alt: string
  priority?: boolean
  thumb?: boolean
}) {
  return (
    <img
      className="picture"
      srcSet={
        pic?.thumb
          ? photo({ ...pic, path: pic.thumb }) + ' 480w, ' + photo(pic) + ' 1600w'
          : undefined
      }
      sizes={thumb ? '80px' : '(max-width: 599px) 90vw, (max-width: 960px) 50vw, 38vw'}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      src={photo(pic) || '/motif.svg'}
      alt={pic?.alt || alt}
    />
  )
}
export function Share({ url, title }: { url: string; title: string }) {
  const [msg, set] = useState('')
  const modal = useRef<HTMLDialogElement>(null)
  const [native, enable] = useState(false)
  useEffect(() => enable(typeof navigator.share === 'function'), [])
  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      set('Tautan disalin')
    } catch {
      set('Pilih dan salin tautan di bawah.')
    }
  }
  async function share() {
    try {
      await navigator.share({ title, url })
      modal.current?.close()
    } catch (e) {
      if ((e as Error).name !== 'AbortError') set('Pilih aplikasi lain atau salin tautan.')
    }
  }
  return (
    <>
      <button
        type="button"
        className="plain"
        aria-haspopup="dialog"
        onClick={() => {
          set('')
          modal.current?.showModal()
        }}
      >
        <Share2 size={18} />
        Bagikan
      </button>
      <dialog ref={modal} className="share-menu" aria-label="Bagikan tautan">
        <div>
          <h3>Bagikan tautan</h3>
          <button type="button" aria-label="Tutup" onClick={() => modal.current?.close()}>
            <X size={20} />
          </button>
        </div>
        <p>{title}</p>
        <a
          className="btn"
          href={'https://wa.me/?text=' + encodeURIComponent(title + ' · Hans Batik\n' + url)}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessageCircle size={18} />
          Bagikan ke WhatsApp
        </a>
        {native && (
          <button type="button" className="btn outline" onClick={share}>
            <Share2 size={18} />
            Aplikasi lainnya
          </button>
        )}
        <button type="button" className="btn outline" onClick={copy}>
          <Copy size={18} />
          Salin tautan
        </button>
        <small role="status">{msg}</small>
        {msg.startsWith('Pilih dan') && (
          <input readOnly aria-label="Tautan" onFocus={(e) => e.target.select()} value={url} />
        )}
      </dialog>
    </>
  )
}
export function Facts({ items }: { items: Record<string, string | number | boolean> }) {
  return (
    <dl>
      {Object.entries(items)
        .filter(([, v]) => v !== '')
        .map(([k, v]) => (
          <div key={k}>
            <dt>
              {k === 'minimum' ? 'Minimum pesanan' : k === 'estimasi' ? 'Estimasi produksi' : k}
            </dt>
            <dd>
              {typeof v === 'boolean'
                ? v
                  ? 'Ya'
                  : 'Tidak'
                : k === 'harga' && typeof v === 'number'
                  ? money(v)
                  : v}
            </dd>
          </div>
        ))}
    </dl>
  )
}
export function CategoryArt({ category }: { category: string }) {
  return (
    <span
      className={'category-art ' + (category === 'seragam' ? 'shirt-art' : 'bag-art')}
      aria-hidden="true"
    >
      <img
        src="/ilustrasi/koleksi.webp"
        srcSet="/ilustrasi/preview/koleksi-384.webp 384w, /ilustrasi/preview/koleksi-704.webp 704w, /ilustrasi/koleksi.webp 960w"
        sizes="(max-width: 599px) 56vw, 356px"
        alt="" width={960} height={480} loading="lazy"
      />
      <span className="art-caption">Ilustrasi</span>
    </span>
  )
}
const knownCategory = (p: Product) => ['seragam', 'aksesori'].includes(p.category)

function ProductArt({ product, detail = false }: { product: Product; detail?: boolean }) {
  const tile = productTile(product)
  if (!tile) return <CategoryArt category={product.category} />
  return (
    <>
      <span className="category-art product-art">
        <img
          src={'/ilustrasi/preview/' + product.code + (detail ? '.jpg' : '.webp')}
          alt={'Ilustrasi ' + product.name}
          srcSet={detail ? undefined : '/ilustrasi/preview/' + product.code + '-240.webp 240w, /ilustrasi/preview/' + product.code + '.webp 384w'}
          sizes={detail ? undefined : '(max-width: 359px) 90vw, (max-width: 599px) 44vw, 300px'}
          width={detail ? 627 : 384}
          height={detail ? 627 : 384}
          fetchPriority={detail ? 'high' : 'auto'}
          loading={detail ? 'eager' : 'lazy'}
        />
        <span className="art-caption">Ilustrasi</span>
      </span>
      {detail && (
        <p className="art-note">
          {product.code === 'HB-AKS-04'
            ? 'Isi dan kemasan hampers pada ilustrasi hanya contoh. Konfirmasikan isi paket sebelum memesan.'
            : 'Warna dan motif pada ilustrasi bisa berbeda. Minta foto produk asli sebelum memesan.'}
        </p>
      )}
    </>
  )
}

export function Grid({
  items,
  data,
  origin,
  today,
}: {
  items: Product[]
  data: Store
  origin: string
  today: string
}) {
  return (
    <div className={'grid products' + (items.length <= 2 ? ' compact-list' : '')}>
      {items.map((p) => {
        const link = '/produk/' + p.slug
        const categoryName = data.categories.find((c) => c.slug === p.category)?.name
        const recent = Date.parse(today) - Date.parse(p.created_at) < 30 * 86400000
        return (
          <article key={p.slug} className="product">
            <a href={link}>
              <div className="tile">
                {!p.images.length && knownCategory(p) ? (
                  <ProductArt product={p} />
                ) : (
                  <Picture pic={p.images[0]} alt="" />
                )}
                {(p.featured || (recent && p.images.length > 0)) && (
                  <b>{p.featured ? 'Unggulan' : 'Terbaru'}</b>
                )}
              </div>
              <small>
                {categoryName === p.name || productTile(p) ? p.code : categoryName}{' '}
                {p.availability && ' · ' + p.availability}
              </small>
              <h3>{p.name}</h3>
              {!p.images.length && p.description && (
                <p className="product-lead">{p.description.split('\n')[0]}</p>
              )}
              <strong>{price(p)}</strong>
              <span className="more">
                Lihat detail <ArrowUpRight size={16} />
              </span>
            </a>
            <SaveProduct p={p}/>
            <a
              className="plain"
              href={contact(data).chat(
                'saya ingin bertanya tentang ' + p.name + ' (' + p.code + '). ' + origin + link,
              )}
            >
              <MessageCircle size={16} />
              Tanya via WhatsApp
            </a>
          </article>
        )
      })}
    </div>
  )
}
export function Catalog(props: PageProps) {
  const { data, query } = props,
    { params, techniques, statuses, priced } = catalogOptions(data.products, query)
  const val = (s: string) => params.get(s) || ''
  const [limit, setLimit] = useState(12)
  const saved=useSaved()
  const list=val('daftar')
  if(list==='riwayat'||list==='favorit'){
    const bySlug=new Map(data.products.map(p=>[p.slug,p]))
    const shown=saved[list].flatMap(slug=>bySlug.get(slug)??[])
    return <>
      <CatalogTools props={props} active={list}/>
      <ListHeading name={list}/>
      {props.offline?<p>Katalog belum tersedia.</p>: !saved.ready?<p>Memuat pilihan…</p>:saved.disabled?<p>Izinkan penyimpanan browser untuk menggunakan fitur ini.</p>:shown.length?<Grid {...props} items={shown}/>:<div className="notice"><h3>{list==='favorit'?'Belum ada produk favorit':'Belum ada produk yang dilihat'}</h3><p>{list==='favorit'?'Ketuk ikon hati pada produk yang Anda sukai.':'Buka detail produk untuk melihatnya kembali di sini.'}</p><a className="btn" href="/katalog">Lihat katalog</a></div>}
    </>
  }
  const matched = matchProducts(data.products, params)
  const items = val('urut')
    ? matched
    : [...mixed(matched.filter((p) => p.featured)), ...mixed(matched.filter((p) => !p.featured))]
  // Category already has a visible tab. Keep the products in view on small screens.
  const filters = ['teknik', 'min', 'max', 'status', 'urut'].some((k) => val(k))
  return (
    <>
      <CatalogTools props={props} active=""/>
      <nav className="catalog-switch" aria-label="Kategori produk">
        {[{ slug: '', name: 'Semua' }, ...data.categories].map((c) => {
          const target = new URLSearchParams(params)
          if (c.slug) target.set('kategori', c.slug)
          else target.delete('kategori')
          return (
            <a
              key={c.slug}
              aria-current={val('kategori') === c.slug ? 'page' : undefined}
              href={'/katalog' + (target.size ? '?' + target.toString() : '')}
            >
              {c.name}
            </a>
          )
        })}
      </nav>
      <form className="filters" action="/katalog">
        <div className="search">
          <input
            type="search"
            name="q"
            id="cari-produk"
            aria-label="Cari produk"
            placeholder="Nama, kode, atau motif"
            defaultValue={val('q')}
            maxLength={64}
          />
          <button aria-label="Cari">
            <Search />
          </button>
        </div>
        <details open={filters}>
          <summary>
            <SlidersHorizontal size={18} />
            {priced || techniques.length || statuses.length ? 'Filter & urutkan' : 'Urutkan produk'}
          </summary>
          <div className="fields">
            {val('kategori') && <input type="hidden" name="kategori" value={val('kategori')} />}
            {techniques.length > 0 && (
              <label>
                Teknik
                <select name="teknik" defaultValue={val('teknik')}>
                  <option value="">Semua teknik</option>
                  {techniques.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
            )}
            {statuses.length > 0 && (
              <label>
                Ketersediaan
                <select name="status" defaultValue={val('status')}>
                  <option value="">Semua status</option>
                  {statuses.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
            )}
            {priced &&
              ['min', 'max'].map((k, i) => (
                <label key={k}>
                  Harga {i ? 'maksimum' : 'minimum'} (Rp)
                  <input type="number" min="0" name={k} defaultValue={val(k)} />
                </label>
              ))}
            <label>
              Urutkan
              <select name="urut" defaultValue={val('urut')}>
                <option value="">Rekomendasi</option>
                <option value="terbaru">Terbaru</option>
                <option value="nama">Nama A–Z</option>
                {priced && <option value="murah">Harga terendah</option>}
                {priced && <option value="mahal">Harga tertinggi</option>}
              </select>
            </label>
          </div>
          <div className="actions">
            <button className="btn">Terapkan</button>
            <a href="/katalog">Hapus filter</a>
          </div>
        </details>
      </form>
      {items.length ? (
        <>
          <div className="catalog-count">
            <p role="status">
              {items.length} produk{val('q') && <> untuk “{val('q')}”</>}
            </p>
            {(val('q') || filters) && (
              <a className="more" href="/katalog">
                Tampilkan semua
              </a>
            )}
          </div>
          <Grid {...props} items={items.slice(0, limit)} />
          {limit < items.length && (
            <button className="btn" onClick={() => setLimit(limit + 12)}>
              Muat lebih banyak
            </button>
          )}
        </>
      ) : (
        <div className="notice">
          <h2>
            {props.offline
              ? 'Katalog sedang tidak tersedia'
              : data.products.length
                ? 'Belum ada hasil yang cocok'
                : 'Sedang mencari batik tertentu?'}
          </h2>
          {data.products.length > 0 && (
            <>
              <p>Coba satu kata seperti “Lurik” atau “tas”, atau lihat semua kategori.</p>
              <a className="more" href="/katalog">
                Lihat seluruh katalog <ArrowUpRight size={16} />
              </a>
            </>
          )}
          <p>Kirim kebutuhan Anda agar kami bisa membantu memilih motif dan mengecek ketersediaan.</p>
          <a
            className="btn gold"
            href={contact(data).chat(
              'saya ingin melihat pilihan ' +
                (val('q') ||
                  data.categories.find((c) => c.slug === val('kategori'))?.name ||
                  'batik') +
                '.',
            )}
          >
            Tanya koleksi via WhatsApp <ArrowUpRight size={17} />
          </a>
        </div>
      )}
    </>
  )
}
export function ProductPage(props: PageProps & { product: Product }) {
  const { product: p, origin, path, data } = props,
    [image, setImage] = useState(0),
    [index, setIndex] = useState(0),
    modal = useRef<HTMLDialogElement>(null)
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  const variant = p.variants[index],
    images = p.images
  const label = (v: typeof variant) => [v.sku, ...Object.values(v.options)].join(' · ')
  const related = data.products
    .filter((i) => i.category === p.category && i.slug !== p.slug)
    .slice(0, 4)
  return (
    <>
      <div className="split product-page">
        <div>
          {images.length ? (
            <>
              <button
                className="zoom"
                aria-label="Perbesar foto"
                onClick={() => modal.current?.showModal()}
              >
                <Picture priority pic={images[image]} alt={p.name} />
                <ZoomIn />
              </button>
              {images.length > 1 && (
                <div className="thumbs">
                  {images.map((pic, i) => (
                    <button
                      key={pic.path}
                      onClick={() => setImage(i)}
                      aria-pressed={i === image}
                      aria-label={'Foto ' + (i + 1)}
                    >
                      <Picture thumb pic={pic} alt={p.name} />
                    </button>
                  ))}
                </div>
              )}
              <dialog ref={modal} aria-label="Foto produk">
                <button aria-label="Tutup" onClick={() => modal.current?.close()}>
                  <X />
                </button>
                <img src={photo(images[image])} alt={images[image].alt || p.name} />
                {images.length > 1 && (
                  <div className="actions">
                    <button
                      aria-label="Sebelumnya"
                      onClick={() => setImage((image + images.length - 1) % images.length)}
                    >
                      <ChevronLeft />
                    </button>
                    {image + 1} / {images.length}
                    <button
                      aria-label="Berikutnya"
                      onClick={() => setImage((image + 1) % images.length)}
                    >
                      <ChevronRight />
                    </button>
                  </div>
                )}
              </dialog>
            </>
          ) : (
            <>
              {knownCategory(p) && <ProductArt product={p} detail />}
              {!knownCategory(p) && <p>Hubungi kami untuk melihat foto produk ini.</p>}
            </>
          )}
        </div>
        <div>
          <small>
            {p.code} {p.availability && ' · ' + p.availability}
          </small>
          <h2>{price(p, variant?.price)}</h2>
          {images.length > 0 && <p>{p.description}</p>}
          {variant && (
            <label>
              Pilih varian
              <select
                disabled={!ready}
                value={index}
                onChange={(e) => setIndex(Number(e.target.value))}
              >
                {p.variants.map((v, i) => (
                  <option key={v.sku} value={i}>
                    {label(v)}
                  </option>
                ))}
              </select>
            </label>
          )}
          <Facts items={p.details} />
          <div className="actions">
            <a
              className="btn gold"
              href={contact(data).chat(
                (images.length
                  ? 'saya ingin bertanya tentang '
                  : 'boleh minta foto pilihan dan informasi harga untuk ') +
                  p.name +
                  ' (' +
                  p.code +
                  ')' +
                  (variant ? ', varian ' + label(variant) : '') +
                  '. ' +
                  origin +
                  path,
              )}
            >
              {images.length ? 'Tanya via WhatsApp' : 'Minta foto & harga via WhatsApp'}
            </a>
            {knownCategory(p) && (
              <a
                href={
                  '/' +
                  p.category +
                  (overview(p) ? '' : '?produk=' + encodeURIComponent(p.code)) +
                  '#formulir'
                }
                className="btn outline"
              >
                Minta penawaran
              </a>
            )}
            <SaveProduct p={p} detail/>
            <Share url={origin + path} title={p.name} />
          </div>
          {!overview(p)&&<div className="saved-links"><a href="/katalog?daftar=favorit">Lihat favorit</a><a href="/katalog?daftar=riwayat">Terakhir dilihat</a></div>}
          {!images.length && <p className="offer-info">{p.description}</p>}
          {overview(p) && (
            <a className="more" href={'/katalog?kategori=' + p.category}>
              Lihat koleksi {p.category} <ArrowUpRight size={16} />
            </a>
          )}
          {buyingTips[p.code] && (
            <div className="buying-tip">
              <h3>Sebelum memesan</h3>
              <p>{buyingTips[p.code]}</p>
              <a
                className="more"
                href={p.category === 'seragam' ? '/panduan-ukuran' : '/panduan?layanan=aksesori'}
              >
                {p.category === 'seragam' ? 'Panduan ukuran tim' : 'Panduan memesan aksesori'}{' '}
                <ArrowUpRight size={16} />
              </a>
            </div>
          )}
        </div>
      </div>
      {data.articles.length > 0 && (
        <section className="product-guide">
          <div className="tag">Panduan pilihan</div>
          {data.articles.map((a) => (
            <a className="more" key={a.slug} href={'/blog/' + a.slug}>
              {a.title}
              <ArrowUpRight size={18} />
            </a>
          ))}
        </section>
      )}
      {related.length > 0 && (
        <section>
          <h2>Koleksi terkait</h2>
          <Grid {...props} items={related} />
        </section>
      )}
    </>
  )
}
