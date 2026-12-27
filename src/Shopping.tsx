import {createContext, useContext, useEffect, useState, type ReactNode} from 'react'
import {Heart,History,FileDown,MessageCircle,Trash2} from 'lucide-react'
import {contact,resolvePage,photo,type Product,type PageProps} from './model'
import {overview} from './collection'
import {parseList,nextList,storageKeys,type ListName} from './saved'
import {readReview} from './reviews'

const blank = {favorit:[] as string[],riwayat:[] as string[]}
const Saved = createContext({...blank,ready:false, disabled:false, change:(_key:ListName,_slug?:string)=>{}})
export const useSaved=()=>useContext(Saved)
export function Shopping({children,product}:{children:ReactNode;product?:Product}){
 const [state,update]=useState({...blank,ready:false,disabled:false})
 const slug=product && !overview(product)?product.slug:''
 useEffect(()=>{
  function read(){
   try{
    update({ready:true,disabled:false,favorit:parseList(localStorage.getItem(storageKeys.favorit)),riwayat:parseList(localStorage.getItem(storageKeys.riwayat))})
   }catch{update({...blank,ready:true,disabled:true})}
  }
  function record(){
   read()
   if(slug)change('riwayat',slug)
  }
  function resume(e:PageTransitionEvent){if(e.persisted)record()}
  record()
  window.addEventListener('storage',read)
  window.addEventListener('pageshow',resume)
  return ()=>{window.removeEventListener('storage',read);window.removeEventListener('pageshow',resume)}
 },[slug])
 function change(key:ListName,id?:string){
  try{
   const k=storageKeys[key]
   const list=id?nextList(parseList(localStorage.getItem(k)),id,key):[]
   if(list.length)localStorage.setItem(k,JSON.stringify(list))
   else localStorage.removeItem(k)
   update(old=>({...old,[key]:list,disabled:false}))
  }catch{update(old=>({...old,disabled:true}))}
 }
 return <Saved.Provider value={{...state,change}}>{children}
 {state.disabled && <p className="save-problem" role="status">Penyimpanan browser tidak tersedia. Favorit dan riwayat tidak dapat diperbarui.</p>}</Saved.Provider>
}
export function SaveProduct({p,detail=false}:{p:Product;detail?:boolean}){
 const {favorit,ready,change,disabled}=useSaved()
 const liked=favorit.includes(p.slug)
 if(overview(p))return null
 return <button className={detail?'save-detail':'save-card'} type="button" onClick={()=>change('favorit',p.slug)} aria-pressed={liked} aria-label={(liked?'Hapus dari favorit':'Simpan ke favorit')+' · '+p.name} disabled={!ready||disabled} title={liked?'Hapus dari favorit':'Simpan ke favorit'}>
 <Heart size={19} fill={liked?'currentColor':'none'}/>{detail&&(liked?'Tersimpan':'Favorit')}</button>
}
export function CatalogTools({props,active}:{props:PageProps;active:string}){
 const [busy,lock]=useState(false), [msg,say]=useState('')
 const saved=useSaved()
 async function pdf(){
 if(busy)return
 lock(true);say('Menyiapkan katalog…')
 try{
 const {visitorPDF}=await import('./visitorPDF')
 const missing=await visitorPDF(props.data,props.origin)
 say(missing?'Katalog siap. Sebagian gambar tidak termuat.':'Katalog siap diunduh.')
 }catch{say('Katalog gagal dibuat. Coba lagi saat koneksi stabil.')}
 finally{lock(false)}
 }
 return <><div className="shop-tools">
 {(['favorit','riwayat'] as const).map(k=>{
 const count=props.data.products.filter(p=>saved[k].includes(p.slug)).length
 return <a key={k} href={active===k?'/katalog':'/katalog?daftar='+k} aria-current={active===k?'page':undefined}>{k==='favorit'?<Heart size={17}/>:<History size={17}/>}{k==='favorit'?'Favorit':'Riwayat'}{count>0&&' ('+count+')'}</a>
 })}
 {props.data.products.length>0&&<button type="button" onClick={pdf} disabled={busy} aria-label="Unduh katalog PDF"><FileDown size={17}/>Unduh PDF</button>}
 </div>{msg&&<p role="status" className="pdf-note">{msg}</p>}</>
}
export function ListHeading({name}:{name:ListName}){
 const s=useSaved()
 return <div className="saved-title"><div><h2>{name==='favorit'?'Produk favorit':'Terakhir dilihat'}</h2>
 <p>{name==='riwayat'?'Hingga 12 produk terakhir. ':''}Tersimpan di browser ini.</p></div>
 {name==='riwayat'&&s.riwayat.length>0&&<button type="button" onClick={()=>s.change('riwayat')}><Trash2 size={17}/> Hapus riwayat</button>}
 <a className="more" href="/katalog">Semua produk</a></div>
}
export function FloatingChat({data,path,origin}:PageProps){
 const {product,title,missing}=resolvePage(data,path)
 const subject=product?product.name+' ('+product.code+')':missing||path==='/'?'koleksi dan layanan Hans Batik':title
 const message='saya ingin bertanya tentang '+subject+'.'+(missing?'':' '+origin+path)
 return <a className="float-chat" href={contact(data).chat(message)} aria-label="Konsultasi via WhatsApp" title="Konsultasi via WhatsApp"><MessageCircle size={23}/><span>WhatsApp</span></a>
}
export function Reviews({reviews}:{reviews:string[]}){
 return <><h2>Cerita pelanggan</h2><div className="customer-notes">{reviews.slice(0,3).map((raw,i)=>{
 const {body,byline,path}=readReview(raw)
 return <figure key={i}><blockquote>{body}</blockquote>
 {(byline||path)&&<figcaption>{path&&<img src={photo({path,alt:''})} alt="" loading="lazy" width="56" height="56" onError={e=>{e.currentTarget.hidden=true}}/>}{byline||'Pelanggan Hans Batik'}</figcaption>}</figure>
 })}</div></>
}
