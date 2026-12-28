import { ExternalLink, MessageSquareText, PencilLine, Quote } from 'lucide-react'
import { photo } from './model'
import { readReview } from './reviews'

// These links refer to the same storefront on Jl. Menteri Supeno 81, Wiradadi.
// No Google request, ratings, review text or author data are loaded on page view.
const readURL =
  'https://www.google.com/maps/place/Hans+Batik/data=!4m4!3m3!1s0x2e655c10c27338b7:0xfd5fd3a62dcf839f!9m1!1b1?hl=id'
const writeURL =
  'https://search.google.com/local/writereview?placeid=ChIJtzhzwhBcZS4Rn4PPLabTX_0'

export function Reviews({ reviews = [] }: { reviews?: string[] }) {
  const quotes = reviews.slice(0, 3).map(readReview).filter((r) => r.body.trim())
  return (
    <section id="ulasan" className="review-panel" aria-labelledby="review-title">
      <div className="review-invite">
        <div>
          <div className="tag">
            <MessageSquareText size={17} aria-hidden="true" />
            Hans Batik · Sokaraja
          </div>
          <h2 id="review-title">Cerita pelanggan</h2>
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
