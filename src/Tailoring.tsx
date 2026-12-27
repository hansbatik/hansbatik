import { useState } from 'react'
import {ArrowUpRight,Scissors,Palette,Ruler,MessageCircle} from 'lucide-react'
import {contact,type Store} from './model'
export function TailorLinks(){
 return <nav className="tailor-links" aria-label="Layanan dan ukuran">
 {[
  {href:'/jasa-jahit',Icon:Scissors,title:'Jasa jahit',copy:'Dari kain pilihan ke kemeja atau blus'},
  {href:'/batik-custom',Icon:Palette,title:'Batik custom',copy:'Rancang motif dengan logo instansi'},
  {href:'/panduan-ukuran',Icon:Ruler,title:'Panduan ukuran',copy:'Ukur baju yang nyaman Anda pakai'},
 ].map(({href,Icon,title,copy})=><a key={href} href={href}><Icon aria-hidden="true" size={23}/><span>{title}<small>{copy}</small></span><ArrowUpRight size={17}/></a>)}
 </nav>
}
const guides=[
 ['Lebar dada','Ukur lurus dari ujung bawah kerung lengan kiri ke kanan. Catat lebarnya tanpa dikalikan dua.'],
 ['Lebar bahu','Balik baju. Tarik meteran dari ujung jahitan bahu kiri ke ujung jahitan bahu kanan.'],
 ['Panjang baju','Mulai dari titik bahu dekat pangkal kerah. Ukur lurus ke bawah sampai ujung baju.'],
 ['Panjang lengan','Ukur dari ujung jahitan bahu sepanjang sisi luar lengan hingga ujung manset.'],
]
function Drawing({index}:{index:number}){
 const lines=[[104,178,316,178,210,178],[104,88,316,88,210,88],[173,65,173,350,173,260],[316,88,394,300,354,190]]
 return <svg viewBox="0 0 420 392" role="img" aria-label={'Cara mengukur '+guides[index][0].toLowerCase()+' pada baju yang dibentangkan'}>
 <defs>
 <pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="1.4" fill="#c58c53"/></pattern>
 <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="3" markerHeight="3" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10Z" fill="#831927"/></marker>
 </defs>
 <g stroke="#9a6948" strokeWidth="2" strokeLinejoin="round">
 <path fill="#ffe5b2" d="M104 88L173 65H247L316 88Q339 98 350 143L394 300L342 316L316 178V350Q210 365 104 350V178L78 316L26 300L70 143Q81 98 104 88Z"/>
 <path fill="url(#dots)" d="M104 88L173 65H247L316 88V350Q210 365 104 350Z"/>
 <path fill="none" d="M104 88Q88 125 104 178M316 88Q332 125 316 178M203 101V357M217 101V357M32 280L84 296M388 280L336 296M104 340Q210 355 316 340"/>
 <path fill="#fffaf1" d="M173 65L185 43H235L247 65L210 106Z"/>
 <path fill="#ffd07a" d="M185 43L160 68L183 111L210 99ZM235 43L260 68L237 111L210 99Z"/>
 {Array.from({length:6},(_,i)=><circle key={i} cx="210" cy={131+i*38} r="3" fill="#fff"/>)}
 </g>
 {lines.map(([x1,y1,x2,y2,x,y],i)=><g key={i} opacity={index===i?1:0.65}>
 <line x1={x1} x2={x2} y1={y1} y2={y2} stroke="#831927" strokeDasharray={i===index?undefined:'5 4'} strokeWidth={i===index?5:2} markerStart="url(#arr)" markerEnd="url(#arr)"/>
 <circle cx={x} cy={y} r="16" fill={index===i?'#831927':'#fff'} stroke="#831927" strokeWidth="2"/>
 <text x={x} y={y+6} fontSize="17" textAnchor="middle" fontWeight="600" fill={index===i?'#fff':'#831927'}>{i+1}</text>
 </g>)}</svg>
}
export function SizeGuide({data}:{data:Store}){
 const [index,pick]=useState(0)
 return <>
 <p className="stitch-lead">Pilih kemeja atau blus yang pas. Kancingkan, bentangkan di meja, lalu ratakan tanpa menarik kain. Gunakan meteran dalam sentimeter.</p>
 <section className="measure">
 <div className="measure-art"><Drawing index={index}/><p aria-live="polite">{index+1} · {guides[index][0]}</p></div>
 <div><h2>Empat ukuran baju</h2><p>Ketuk setiap langkah untuk melihat garis ukurnya.</p>
 {guides.map(([title,detail],i)=><button key={title} onClick={()=>pick(i)} aria-pressed={i===index}><b>{i+1}</b><span>{title}<small>{detail}</small></span></button>)}
 </div></section>
 <section className="help-box">
 <h2>Sudah selesai mengukur?</h2><p>Catatan ini adalah ukuran baju jadi. Cocokkan dengan tabel model pilihan sebelum menentukan ukuran S, M, L, atau lainnya. Untuk seragam tim, siapkan jumlah per ukuran tanpa nama anggota.</p>
 <a className="btn" href={contact(data).chat('mohon bantu cocokkan ukuran baju saya dengan tabel model pilihan. Lebar dada … cm, lebar bahu … cm, panjang baju … cm, panjang lengan … cm.')}><MessageCircle size={18}/>Minta tabel ukuran</a></section>
 <TailorLinks/></>
}
export function Tailoring({data,custom}:{data:Store;custom:boolean}){
 const steps=custom?[
 ['Pilih unsur utama','Kirim logo yang boleh digunakan dan contoh warna instansi. Tandai bagian logo yang harus tetap terbaca.'],
 ['Tentukan pola','Pilih logo sebagai bagian dari motif berulang atau aksen di satu bagian baju. Pertimbangkan letak motif di saku, kerah, dan sambungan kain.'],
 ['Tinjau bersama','Minta konfirmasi teknik, bahan, skala motif, jumlah minimum, dan jadwal. Periksa rancangan dan harga sebelum menyetujui produksi.']
 ]:[
 ['Siapkan kain atau referensi','Sudah punya kain? Kirim foto, panjang, dan lebarnya agar admin bisa memeriksa kecukupan bahan untuk model pilihan.'],
 ['Pilih detail jahitan','Tunjukkan contoh potongan, bentuk kerah, panjang lengan, dan posisi saku. Tandai motif yang ingin ditonjolkan.'],
 ['Cocokkan ukuran','Gunakan baju yang nyaman sebagai acuan. Konfirmasikan ukuran, biaya, cara menyerahkan kain, dan jadwal dengan admin.']
 ]
 return <>
 <section className="stitch-story">
 <div><div className="tag">{custom?'Motif untuk instansi':'Kemeja dan blus batik'}</div>
 <p className="stitch-lead">{custom?'Bagaimana jika logo tim Anda menjadi bagian dari pola batik? Mulai dari bentuk khas logo dan warna instansi, lalu diskusikan penempatannya pada kain atau seragam.':'Punya kain batik yang belum dijahit? Bawa ide potongannya kepada kami. Pilih detail yang nyaman untuk bekerja, menghadiri acara, atau tampil serasi bersama tim.'}</p>
 <p><strong>Harga · Hubungi kami</strong></p>
 <div className="actions"><a className="btn" href={contact(data).chat(custom?'kami tertarik membuat batik custom dengan logo instansi. Kebutuhan kami …, jumlah …, warna …, target pemakaian …. Mohon informasi bahan, minimum pesanan, biaya dan jadwal.':'saya ingin berkonsultasi tentang jasa jahit batik. Model …, jumlah …, bahan …, tanggal pemakaian …. Mohon informasi biaya dan jadwal.')}><MessageCircle size={18}/>{custom?'Diskusikan motif':'Konsultasi jahit'}</a>
 <a className="more" href={custom?'/seragam#formulir':'/panduan-ukuran'}>{custom?'Minta penawaran seragam':'Cara mengukur baju'}<ArrowUpRight size={16}/></a></div>
 </div>
 <div className="stitch-image"><img src={'/ilustrasi/'+(custom?'memilih-motif-seragam-batik':'panduan-pesan-seragam-batik')+'.webp'} alt={custom?'Ilustrasi inspirasi warna dan motif batik':'Ilustrasi persiapan kain dan model seragam batik'} fetchPriority="high"/><span className="art-caption">Ilustrasi</span></div>
 </section>
 <section className="stitch-steps"><h2>{custom?'Dari logo ke motif batik':'Sebelum kain dipotong'}</h2>
 <ol>{steps.map(([title,text],i)=><li key={title}><span>0{i+1}</span><h3>{title}</h3><p>{text}</p></li>)}</ol></section>
 <div className="actions"><a className="more" href="/portofolio">Lihat portofolio <ArrowUpRight size={17}/></a><a href="/seragam" className="more">Seragam untuk tim <ArrowUpRight size={17}/></a></div>
 <TailorLinks/></>
}
