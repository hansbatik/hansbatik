import { PDFDocument, PDFString, StandardFonts, rgb, type PDFPage } from 'pdf-lib'
import { photo, price, productTile, contact, type Store } from './model.ts'
import { downloadFile, picture } from './files.ts'

export async function visitorPDF(data:Store,origin:string){
 const {blob,missing}=await buildCatalog(data,origin,picture)
 downloadFile(blob,'Katalog-Hans-Batik.pdf')
 return missing
}

export async function buildCatalog(data:Store,origin:string,readImage:(src:string,size:number)=>Promise<Blob>){
 const doc=await PDFDocument.create()
 doc.setTitle('Katalog Hans Batik')
 doc.setAuthor('Hans Batik')
 const bold=await doc.embedFont(StandardFonts.HelveticaBold)
 const regular=await doc.embedFont(StandardFonts.Helvetica)
 const wine=rgb(.50,.10,.15),paper=rgb(1,.985,.95),gold=rgb(1,.80,.27),ink=rgb(.26,.18,.18),white=rgb(1,1,1)
 const {phone,wa}=contact(data)
 const clean=(s:string)=>s.normalize('NFKD').replace(/[^\x20-\x7e]/g,' ').replace(/\s+/g,' ').trim()
 const items=data.products
 if(!items.length)throw Error('Katalog kosong')
 const link=(page:PDFPage,x:number,y:number,w:number,h:number,url:string)=>{
  const obj=doc.context.obj({Type:'Annot',Subtype:'Link',Rect:[x,y,x+w,y+h],Border:[0,0,0],A:{Type:'Action',S:'URI',URI:PDFString.of(url)}})
  page.node.addAnnot(doc.context.register(obj))
 }
 let missing=0
 const total=Math.ceil(items.length/4)
 for(let i=0;i<items.length;i+=4){
  const pg=doc.addPage([595,842])
  function line(text:string,x:number,y:number,size:number,width:number,strong=false,color=ink){
    const font=strong?bold:regular
    const value=clean(text)
    let s=value.slice(0,150)
    while(s && font.widthOfTextAtSize(s+'...',size)>width)s=s.slice(0,-1)
    pg.drawText(s+(s!==value?'...':''),{font,size,x,y,color})
  }
  pg.drawRectangle({x:0,y:0,width:595,height:842,color:paper})
  pg.drawRectangle({x:0,y:730,width:595,height:112,color:wine})
  pg.drawRectangle({x:0,y:726,width:595,height:4,color:gold})
  line('HANS BATIK     /     SEJAK 2010',32,806,11,390,true,gold)
  line('Katalog seragam & aksesori',32,760,28,500,true,white)
  line(String(i/4+1)+' / '+total,500,806,11,80,true,white)
  for(const [j,item] of items.slice(i,i+4).entries()){
   const y=565-j*150
   const category=data.categories.find(c=>c.slug===item.category)?.name || item.category
   const drawing=!!productTile(item)
   const src=photo(item.images[0]) || (drawing?origin+'/ilustrasi/preview/'+item.code+'.jpg':'')
   pg.drawRectangle({x:30,y,width:535,height:136,color:white})
   let loaded=false
   if(src)try{
     const file=await readImage(src,410)
     const pic=await doc.embedJpg(await file.arrayBuffer())
     const box=pic.scaleToFit(126,118)
     pg.drawImage(pic,{x:102-box.width/2,y:y+68-box.height/2,...box})
     loaded=true
   }catch{missing++}
   if(!loaded)line('Minta foto',54,y+64,12,100,true,wine)
   line(item.code+'    /    '+category.toUpperCase()+(drawing&&loaded?'    /    ILUSTRASI':''),182,y+110,9,366,true,wine)
   line(item.name,182,y+81,18,365,true)
   line(price(item),182,y+59,13,365,true,wine)
   line(item.description?.split('\n')[0]||'Tanyakan pilihan motif kepada admin.',182,y+38,10,365)
   line('Lihat produk  >',182,y+14,10,160,true,wine)
   line('Tanya via WhatsApp  >',390,y+14,10,160,true,wine)
   link(pg,31,y+1,333,134,origin+'/produk/'+item.slug)
   link(pg,374,y+1,185,30,contact(data).chat('saya tertarik dengan '+item.name+' ('+item.code+'). Mohon foto dan informasi harga.'))
  }
  line('Ketuk produk untuk melihat detail. Minta foto asli dan konfirmasi harga sebelum memesan.',32,79,11,534)
  line('WhatsApp  +'+phone,32,47,12,230,true,wine)
  line(origin+'/katalog',267,47,9,300,true,wine)
  link(pg,30,35,208,32,wa)
  link(pg,257,35,309,32,origin+'/katalog')
 }
 return {blob:new Blob([new Uint8Array(await doc.save())],{type:'application/pdf'}),missing}
}
