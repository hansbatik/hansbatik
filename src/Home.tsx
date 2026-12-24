import {useRef,useState} from 'react'
import {ArrowUpRight,Search,Menu,X,MapPin,MessageCircle,ShoppingBag,Shirt} from 'lucide-react'
const wa='https://wa.me/6285712714445'
const maps='https://www.google.com/maps/place/hans+batik/data=!4m2!3m1!1s0x2e655c10c27338b7:0xfd5fd3a62dcf839f'
const groups=['Seragam Batik','Aksesori Batik']
type Product={code:string,name:string,slug:string}
export function Home(){
 const [menu,setMenu]=useState(false),[q,setQ]=useState(''),[state,setState]=useState(''),[items,setItems]=useState<Product[]>([])
 const seq=useRef(0),field=useRef<HTMLInputElement>(null)
 function catalog(term:string){
  setMenu(false);setQ(term);field.current?.focus()
  const current=++seq.current
  setItems([]);setState('Mencari…')
  fetch('/api/catalog?q='+encodeURIComponent(term.trim())).then(async r=>{
   if(!r.ok)throw Error()
   const found:Product[]=await r.json()
   if(current===seq.current){setItems(found);setState(found.length?'Hasil pencarian':'Belum ada produk yang cocok. Tanyakan koleksi kepada kami.')}
  }).catch(()=>{if(current===seq.current)setState('Katalog belum dapat dimuat. Silakan coba lagi atau hubungi kami.')})
 }
 const chat=(name:string)=>wa+'?text='+encodeURIComponent('Halo Hans Batik, saya ingin bertanya tentang '+name+'.')
 return <>
 <header><div className="bar"><a href="/" className="brand"><img src="/logo.webp" width="48" height="48" alt=""/>Hans Batik</a>
 <nav id="links" className={menu?'open':''}><button onClick={()=>catalog('')}>Katalog</button><button onClick={()=>catalog('Seragam')}>Seragam</button><button onClick={()=>catalog('Aksesori')}>Aksesori</button><a href="#lokasi" onClick={()=>setMenu(false)}>Lokasi</a></nav>
 <a className="wa action" href={wa}><MessageCircle size={19}/>WhatsApp</a>
 <button aria-expanded={menu} aria-controls="links" className="mobile" aria-label={menu?'Tutup menu':'Buka menu'} onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button></div></header>
 <main><section className="hero"><div className="inner">
 <div className="copy"><div className="tag">Hans Batik <b>/</b> Purwokerto</div>
 <h1>Banyumas<br/>dalam Setiap Motif</h1>
 <p>Pusat Batik Banyumasan dan Oleh-oleh Khas Purwokerto</p>
 <form role="search" onSubmit={e=>{e.preventDefault();catalog(q)}}><input ref={field} aria-label="Cari seragam atau aksesori" type="search" placeholder="Cari seragam atau aksesori" maxLength={64} value={q} onChange={e=>{setQ(e.target.value);seq.current++;setState('');setItems([])}}/><button aria-label="Cari" className="find"><Search/></button></form>
 {state&&<div className="results" aria-live="polite"><button className="dismiss" aria-label="Tutup hasil" onClick={()=>{setState('');seq.current++;field.current?.focus()}}><X/></button><p>{state}</p>
 {items.map(i=><a href={chat(i.name+' ('+i.code+')')} key={i.code}>{i.name} · {i.code} <ArrowUpRight size={17}/></a>)}
 {!items.length&&state!=='Mencari…'&&<a href={chat(q||'koleksi batik')}>Tanya via WhatsApp <ArrowUpRight size={17}/></a>}</div>}
 <div className="buttons"><button className="action primary" onClick={()=>catalog('Aksesori')}>Lihat Aksesori <ArrowUpRight size={18}/></button><a className="action secondary" href={chat('pemesanan seragam batik')}>Pesan Seragam <ArrowUpRight size={18}/></a></div></div>
 <div className="crest" aria-hidden="true"><img src="/logo.webp" alt="" width="340" height="340"/></div></div></section>
 <section className="groups" aria-label="Koleksi">{groups.map((name,i)=><a href={chat(name)} key={name}>{i?<ShoppingBag/>:<Shirt/>}<span><strong>{name}</strong>{i?'Konsultasi aksesori':'Minta penawaran'}</span><ArrowUpRight/></a>)}</section></main>
 <footer id="lokasi"><a href={maps}><MapPin size={18}/>Jl. Menteri Supeno No. 81, Wiradadi, Sokaraja, Banyumas</a><span>Setiap hari · 08.00–20.00 WIB</span><a href={wa}>0857-1271-4445</a></footer>
 </>
}
