import { HandHeart, Shirt, SwatchBook, ExternalLink, MessageSquareText, PencilLine, Quote } from 'lucide-react'
import { photo } from './model'
import { readReview } from './reviews'

// These links refer to the same storefront on Jl. Menteri Supeno 81, Wiradadi.
// No Google request, ratings, review text or author data are loaded on page view.
const readURL =
  'https://www.google.com/maps/place/Hans+Batik/data=!4m4!3m3!1s0x2e655c10c27338b7:0xfd5fd3a62dcf839f!9m1!1b1?hl=id'
const writeURL =
  'https://search.google.com/local/writereview?placeid=ChIJtzhzwhBcZS4Rn4PPLabTX_0'

// Open only the selected reviews in Maps. Keep text, names and photos off the site.
const picks = [
  { topic: 'Pelayanan saat memesan', icon: HandHeart, url: 'https://maps.app.goo.gl/c42SCmRjU6E61btj6' },
  { topic: 'Pilihan koleksi batik', icon: SwatchBook, url: 'https://maps.app.goo.gl/XCiUHn6qfgCqe4Z58' },
  { topic: 'Kenyamanan bahan dan harga', icon: Shirt, url: 'https://maps.app.goo.gl/QaeoVgzJm9iXz1FEA' },
]

export function Reviews({ reviews }: { reviews?: string[] }) {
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
        <div className="customer-notes" aria-label="Testimoni pilihan" role="group">
          {quotes.map(({ body, byline, path }, i) => (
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
              <blockquote>{body}</blockquote>
            </figure>
          ))}
        </div>
      )}
    </section>
  )
}
