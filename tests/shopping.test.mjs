import test from 'node:test'
import assert from 'node:assert/strict'
import {initial,prepare} from '../src/admin/data.ts'
import {reviewText,readReview} from '../src/reviews.ts'
import {parseList,nextList} from '../src/saved.ts'
import {pageQuery} from '../worker/publicPage.ts'
import {buildCatalog} from '../src/visitorPDF.ts'
import {empty} from '../src/model.ts'
import {PDFDocument} from 'pdf-lib'

test('visitor lists ignore malformed values, deduplicate and toggle favorites',()=>{
 assert.deepEqual(parseList('["tas",false,"tas","../x"]'),['tas'])
 assert.deepEqual(parseList('oops'),[])
 const first=nextList([],'tas','favorit')
 assert.deepEqual(first,['tas'])
 assert.deepEqual(nextList(first,'tas','favorit'),[])
 assert.equal(pageQuery(new URL('https://batik.example/katalog?daftar=favorit')),'daftar=favorit')
})
test('recent list has twelve distinct product slugs with latest first',()=>{
 let list=[]
 for(let i=0;i<15;i++)list=nextList(list,'item-'+i,'riwayat')
 list=nextList(list,'item-4','riwayat')
 assert.equal(list.length,12)
 assert.equal(list[0],'item-4')
 assert.equal(new Set(list).size,12)
 assert.ok(!list.includes('item-2'))
})
test('one consent check covers the entire review including its optional picture',()=>{
 const media=[{id:'test',path:'cms/00000000-0000-0000-0000-000000000001.webp'}]
 const review={body:'Test',byline:'AB',media_id:'test',published:true,consent:false}
 assert.throws(()=>prepare('testimonials',review,media),/izin/)
 const record=prepare('testimonials',{...review,consent:true},media)
 assert.equal(record.media_id,undefined)
 assert.equal(record.byline,undefined)
 const decoded=readReview(record.body)
 assert.deepEqual(decoded,{body:'Test',byline:'AB',path:media[0].path})
 assert.equal(initial('testimonials',record,media).media_id,'test')
 assert.deepEqual(readReview('Legacy'),{body:'Legacy',path:'',byline:''})
 assert.throws(()=>reviewText('ok','A','https://example.org/a.jpg'))
 assert.throws(()=>reviewText('  ','A',''))
})
test('catalog survives missing artwork and provides direct product and WhatsApp links',async()=>{
 const products=Array.from({length:5},(_,i)=>({name:'Produk '+i,code:'ABC',category:'tes',slug:'p-'+i,images:[{path:'cms/a.webp'}],price_mode:'contact'}))
 const {blob,missing}=await buildCatalog({...empty,products},'https://batik.example',async()=>{throw Error()})
 assert.equal(missing,5)
 const pdf=await PDFDocument.load(await blob.arrayBuffer())
 assert.equal(pdf.getPageCount(),2)
 assert.equal(pdf.getPages()[0].node.Annots().size(),10)
 assert.equal(pdf.getPages()[1].node.Annots().size(),4)
})

test('the rating stays attached to its own review and Maps link through CMS edits',()=>{
 const url='https://maps.app.goo.gl/ExampleOnly123'
 const item={body:'Sample',byline:'AB',published:true,consent:true,review_stars:'4',review_url:url+'?utm_source=test'}
 const saved=prepare('testimonials',item)
 assert.equal(saved.review_url,undefined)
 assert.equal(saved.review_stars,undefined)
 assert.deepEqual(readReview(saved.body).source,{stars:4,url})
 const edited=initial('testimonials',saved)
 assert.equal(edited.review_url,url)
 assert.equal(edited.review_stars,4)
 assert.equal(prepare('testimonials',edited).body,saved.body)
 assert.throws(()=>prepare('testimonials',{...item,consent:false}),/izin/)
 const cleared=prepare('testimonials',{...edited,review_url:'',review_stars:''})
 assert.equal(readReview(cleared.body).source,undefined)
})
test('ignore or refuse invalid rating and source pairs',()=>{
 const url='https://maps.app.goo.gl/ExampleOnly123'
 for(const [score,link] of [[5,''],[0,url],[6,url],[3.5,url],[5,'javascript:void(0)'],[5,url.replace('gl/','gl.invalid/')]]){
  assert.throws(()=>reviewText('Test','AB','',score,link))
  const raw='Test\n\n[hb-review-v1]'+JSON.stringify(['AB','',score,link])
  assert.equal(readReview(raw).source,undefined)
 }
})
