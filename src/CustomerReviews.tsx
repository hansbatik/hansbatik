import { HandHeart, Shirt, SwatchBook, ExternalLink, MessageSquareText, PencilLine, Quote, Star } from 'lucide-react'
import { photo, type RatingSummary } from './model'
import { readReview } from './reviews'

// These links refer to the same storefront on Jl. Menteri Supeno 81, Wiradadi.
// No external requests to Google until a visitor follows a link.
const readURL =
  'https://www.google.com/maps/place/Hans+Batik/data=!4m4!3m3!1s0x2e655c10c27338b7:0xfd5fd3a62dcf839f!9m1!1b1?hl=id'
const writeURL =
  'https://search.google.com/local/writereview?placeid=ChIJtzhzwhBcZS4Rn4PPLabTX_0'

// Manual Google Maps snapshot, independent of the selected quotes below.
const manualRating = { score: '4,6', count: 151, asOf: '28 Desember 2026' }

// Link-only fallback when no approved quotes are available.
const picks = [
  { topic: 'Pelayanan saat memesan', icon: HandHeart, url: 'https://maps.app.goo.gl/c42SCmRjU6E61btj6' },
  { topic: 'Pilihan koleksi batik', icon: SwatchBook, url: 'https://maps.app.goo.gl/XCiUHn6qfgCqe4Z58' },
  { topic: 'Kenyamanan bahan dan harga', icon: Shirt, url: 'https://maps.app.goo.gl/QaeoVgzJm9iXz1FEA' },
]

export function Reviews({ reviews, overall = manualRating }: { reviews?: string[]; overall?: RatingSummary }) {
  const quotes = (reviews ?? []).slice(0, 3).map(readReview).filter((r) => r.body.trim())
  return (
    <section id="ulasan" className="review-panel" aria-labelledby="review-title">
      <div className="review-invite">
        <div>
          <div className="tag">
            <MessageSquareText size={17} aria-hidden="true" />
            Hans Batik · Sokaraja
          </div>
          <h2 id="review-title">
            {reviews ? 'Cerita Mereka Bersama Hans Batik' : 'Cerita pelanggan'}
          </h2>
          <p>
            Pernah memilih batik di galeri, memesan seragam, atau mengikuti workshop?
            Ceritakan pengalaman Anda dan apa yang bisa kami perbaiki.
          </p>
        </div>
        <div className="review-actions">
          <a className="btn" href={readURL} target="_blank" rel="noopener noreferrer">
            Lihat semua ulasan Google <ExternalLink size={17} aria-hidden="true" />
          </a>
          <a className="btn outline" href={writeURL} target="_blank" rel="noopener noreferrer">
            Berikan ulasan di Google <PencilLine size={17} aria-hidden="true" />
          </a>
          <small>Masuk ke akun Google untuk menulis ulasan.</small>
        </div>
      </div>
      {reviews && !quotes.length && (
        <div className="review-picks" role="group" aria-label="Ulasan pilihan di Google Maps">
          {picks.map(({ topic, icon: Icon, url }) => (
            <a key={url} href={url} target="_blank" rel="noopener noreferrer">
              <Icon size={24} aria-hidden="true" />
              <strong>{topic}</strong>
              <span>Baca di Google Maps <ExternalLink size={15} aria-hidden="true" /></span>
            </a>
          ))}
        </div>
      )}
      {quotes.length > 0 && (
        <div className="review-summary">
          <a href={readURL} target="_blank" rel="noopener noreferrer"
            aria-label={`Rating Hans Batik ${overall.score} dari 5 berdasarkan ${overall.count} ulasan Google Maps per ${overall.asOf}`}>
            <span className="review-score">
              <Star size={29} fill="#ffbd27" stroke="#a35b07" strokeWidth={1.25} aria-hidden="true" />
              <strong>{overall.score}</strong> dari 5
            </span>
            <span className="review-total">
              <span>{overall.count} ulasan Google Maps <ExternalLink size={14} aria-hidden="true" /></span>
              <small>Per {overall.asOf}</small>
            </span>
          </a>
        </div>
      )}
      {quotes.length > 0 && (
        <div className="customer-notes" aria-label="Testimoni pilihan" role="group">
          {quotes.map(({ body, byline, path, source }, i) => (
            <figure key={i}>
              <figcaption>
                {path && (
                  <img
                    src={photo({ path, alt: '' })}
                    alt=""
                    width="48"
                    height="48"
                    loading="lazy"
                    onError={(e) => { e.currentTarget.hidden = true }}
                  />
                )}
                <strong>{byline || 'Pelanggan Hans Batik'}</strong>
                <Quote aria-hidden="true" size={24} />
              </figcaption>
              {source && (
                <div className="review-stars" role="img" aria-label={source.stars + ' dari 5 bintang'}>
                  {[1, 2, 3, 4, 5].map(n => (
                    <Star key={n} size={19} strokeWidth={1.5} aria-hidden="true"
                      fill={n <= source.stars ? '#ffbd27' : 'none'} />
                  ))}
                </div>
              )}
              <blockquote>{body}</blockquote>
              {source && (
                <a className="review-source" href={source.url} target="_blank" rel="noopener noreferrer"
                  aria-label={'Lihat ulasan asli di Google Maps' + (byline ? ' dari ' + byline : '')}>
                  Lihat ulasan asli di Google Maps <ExternalLink size={15} aria-hidden="true" />
                </a>
              )}
            </figure>
          ))}
        </div>
      )}
    </section>
  )
}
