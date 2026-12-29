// Verify the built Worker with local fixtures. No network, no writes to the storefront.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PDFDocument} from 'pdf-lib'
import worker from '../.bundle/site.js'
import {empty,sheets} from '../src/model.ts'
import {buildCatalog} from '../src/visitorPDF.ts'
import {reviewText} from '../src/reviews.ts'
const origin='https://batik.example'
const products=[...sheets].flatMap(([category,codes])=>codes.map(code=>({
 name:code,slug:code.toLowerCase(),code,category,created_at:'2026-12-20',price_mode:'contact',images:[],variants:[],details:{}
})))
const fixture={...empty,products,reviews:[reviewText('Test quote','Test byline','cms/00000000-0000-0000-0000-000000000001.webp')]}
const env={SUPABASE_URL:'https://data.example',SUPABASE_PUBLISHABLE_KEY:'mock',
 ASSETS:{fetch:async()=>new Response(readFileSync('dist/index.html'))}}
globalThis.fetch=async url=>{
 assert.equal(String(url),'https://data.example/rest/v1/rpc/showcase')
 return Response.json(fixture)
}
for(const [path,expected] of [
 ['/',['Test quote','Test byline','/jasa-jahit','/batik-custom','000000000001.webp']],
 ['/jasa-jahit',['Konsultasi jahit','/panduan-ukuran']],
 ['/batik-custom',['Diskusikan motif','/seragam#formulir']],
 ['/panduan-ukuran',['Lebar dada','Panjang lengan','<marker']],
 ['/katalog',['Simpan ke favorit','Unduh katalog PDF']],
 ['/katalog?daftar=favorit',['Produk favorit']],
 ['/katalog?daftar=riwayat',['Terakhir dilihat']],
 ['/produk/hb-srg-01',['Simpan ke favorit','/panduan-ukuran']]
]){
 const res=await worker.fetch(new Request(origin+path),env)
 assert.equal(res.status,200,path)
 const html=await res.text()
 assert.match(html,/class="float-chat( over-hero)?" href="https:\/\/wa\.me\/6285712714445/)
 if(path==='/')assert.doesNotMatch(html,/class="review-(picks|stars|source)"/)
 for(const token of expected)assert.ok(html.includes(token),path+' '+token)
}
const result=await buildCatalog(fixture,origin,async url=>{
 assert.ok(url.startsWith(origin+'/ilustrasi/preview/HB-'))
 return new Blob([readFileSync('dist'+new URL(url).pathname)])
})
assert.equal(result.missing,0)
const pdf=await PDFDocument.load(await result.blob.arrayBuffer())
assert.equal(pdf.getPageCount(),2)
console.log('Storefront checks passed: 8 routes, 8 illustration images, 2 PDF pages')

const sampleLink='https://maps.app.goo.gl/ExampleOnly123'
fixture.reviews.unshift(reviewText('Review with rating','Sample name','',5,sampleLink))
const reviewsPage=await (await worker.fetch(new Request(origin+'/'),env)).text()
assert.equal((reviewsPage.match(/aria-label="5 dari 5 bintang"/g)||[]).length,1)
assert.equal((reviewsPage.match(/class="review-source"/g)||[]).length,1)
assert.ok(reviewsPage.includes('href="'+sampleLink+'"'))
assert.equal((reviewsPage.match(/class="review-summary"/g)||[]).length,1)
assert.ok(reviewsPage.indexOf('class="review-summary"') < reviewsPage.indexOf('class="customer-notes"'))
assert.match(reviewsPage,/aria-label="Rating Hans Batik [0-5],[0-9] dari 5 berdasarkan [0-9]+ ulasan Google Maps per [^"]+"/)

// Only the public summary is rendered. A visitor never calls Google.
const connected={...env,GBP_PUBLIC_SUMMARY:'approved',GBP_LOCATION_ID:'123',
 GBP_CLIENT_ID:'client-test-only',GBP_CLIENT_SECRET:'secret-test-only',GBP_REFRESH_TOKEN:'refresh-test-only',
 GBP_RATING:{async get(key){
   assert.equal(key,'summary:123')
   return {averageRating:4.7,reviewCount:157,checked:Date.now(),extra:'not-for-page'}
 }}}
const updated=await (await worker.fetch(new Request(origin+'/'),connected)).text()
assert.ok(updated.includes('Rating Hans Batik 4,7 dari 5 berdasarkan 157 ulasan Google Maps'))
assert.doesNotMatch(updated,/not-for-page|secret-test-only|refresh-test-only|client-test-only/)
assert.equal((updated.match(/class="review-source"/g)||[]).length,1)

// The two Google destinations are available even before a testimonial is approved.
fixture.reviews = []
for (const path of ['/', '/kontak']) {
  const html = await (await worker.fetch(new Request(origin + path), env)).text()
  assert.match(html, /id="ulasan"/)
  assert.doesNotMatch(html, /class="(customer-notes|review-summary)"/)
  if (path === '/') {
    assert.ok(html.includes('Cerita Mereka Bersama Hans Batik'))
    assert.equal((html.match(/href="https:\/\/maps\.app\.goo\.gl\/[^"]+"/g) || []).length, 3)
  } else {
    assert.doesNotMatch(html, /class="review-picks"/)
  }
  assert.match(html, /https:\/\/www.google.com\/maps\/place\/Hans\+Batik\/data=[^"]+!9m1!1b1\?hl=id"/)
  assert.match(html, /https:\/\/search.google.com\/local\/writereview\?placeid=ChIJtzhzwhBcZS4Rn4PPLabTX_0"/)
  assert.doesNotMatch(html, /<(script|iframe|img)[^>]+src="https:\/\/[^"]*google\.com/)
}
console.log('Review links passed on home and contact without testimonials')

// Verify the actual SSR response, including the HTML fallback and private URL variants.
const publicHost = 'https://hansbatik.hansbatikbanyumas.workers.dev'
for (const [path, status, index] of [
  ['/', 200, true], ['/produk/hb-srg-01', 200, true], ['/katalog', 200, true],
  ['/katalog?daftar=favorit', 200, false], ['/katalog?q=batik', 200, false],
  ['/?ref=ig', 200, false], ['/produk/tidak-ada', 404, false]
]) {
  const res = await worker.fetch(new Request(publicHost + path), env)
  assert.equal(res.status, status)
  assert.match(res.headers.get('x-robots-tag'), index ? /^index, follow/ : /^noindex/)
  assert.match(await res.text(), index ? /name="robots" content="index,follow,/ : /name="robots" content="noindex,nofollow"/)
}
for (const settings of [{PUBLIC_ORIGIN:origin}, {PUBLIC_ORIGIN:'off'}, {SUPABASE_URL:''}]) {
  const res = await worker.fetch(new Request(publicHost + '/'), {...env, ...settings})
  assert.equal(res.status, settings.PUBLIC_ORIGIN ? 200 : 503)
  assert.match(res.headers.get('x-robots-tag'), /^noindex/)
}
console.log('Indexing checks passed for public, filtered, missing and offline pages')
