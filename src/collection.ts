import type { Product } from './model'

// Original overview pages remain reachable from articles and saved URLs.
export function overview(p: Product) {
  return (
    (p.code === 'HB-SRG' && p.slug === 'seragam-batik') ||
    (p.code === 'HB-AKS' && p.slug === 'aksesori-batik')
  )
}

export function collection(products: Product[]) {
  const categories = new Set(products.filter((p) => !overview(p)).map((p) => p.category))
  return products.filter((p) => !overview(p) || !categories.has(p.category))
}

// Alternate uniforms and accessories, preserving the order within each line.
export function mixed(products: Product[]) {
  const uniforms = products.filter((p) => p.category === 'seragam')
  const accessories = products.filter((p) => p.category === 'aksesori')
  const result: Product[] = []
  for (let i = 0; i < Math.max(uniforms.length, accessories.length); i++) {
    if (uniforms[i]) result.push(uniforms[i])
    if (accessories[i]) result.push(accessories[i])
  }
  return result.concat(products.filter((p) => !['seragam', 'aksesori'].includes(p.category)))
}
export function latestSelection(products: Product[]) {
  return mixed([...products].sort((a, b) => b.created_at.localeCompare(a.created_at))).slice(0, 4)
}
export function catalogOptions(products: Product[], query: string) {
  const params = new URLSearchParams(query)
  const unique = (values: unknown[]) => [
    ...new Set(values.filter((x): x is string => typeof x === 'string' && !!x.trim())),
  ]
  const techniques = unique(products.map((p) => p.details.teknik))
  const statuses = unique(products.map((p) => p.availability))
  const priced = products.some((p) => p.price_mode !== 'contact' && p.price != null)
  if (!priced) {
    params.delete('min')
    params.delete('max')
    if (['murah', 'mahal'].includes(params.get('urut') || '')) params.delete('urut')
  }
  if (!techniques.includes(params.get('teknik') || '')) params.delete('teknik')
  if (!statuses.includes(params.get('status') || '')) params.delete('status')
  return { params, techniques, statuses, priced }
}

export const buyingTips: Record<string, string> = {
  'HB-SRG-01':
    'Siapkan acuan motif KORPRI dari instansi Anda. Cocokkan posisi motif pada saku dan bagian depan kemeja sebelum menyetujui model.',
  'HB-SRG-02':
    'Bila tim sudah memiliki seragam Kahuripan, kirim foto kain lama dalam cahaya alami. Minta foto pembanding untuk memeriksa warna dan skala motif.',
  'HB-SRG-03':
    'Perhatikan arah garis pada badan, kerah, dan saku. Diskusikan bagian yang ingin dipadukan dengan kain polos agar pola seragam tetap selaras.',
  'HB-SRG-04':
    'Minta foto kain Parang Lumbon yang dibentangkan. Periksa arah susunan daun dan tentukan letak motif pada kemeja atau blus.',
  'HB-AKS-01':
    'Ukur barang terbesar yang akan dibawa. Bandingkan dengan panjang, tinggi, lebar alas, dan bukaan tas. Tanyakan juga panjang talinya.',
  'HB-AKS-02':
    'Hitung kartu yang sering dibawa. Tanyakan jumlah slot, ruang uang kertas, tempat koin, dan ukuran dompet saat dilipat.',
  'HB-AKS-03':
    'Untuk alat tulis, ukur panjang benda terpanjang. Untuk kosmetik atau kabel, periksa juga lebar dasar dan bukaan ritsleting.',
  'HB-AKS-04':
    'Tentukan penerima, jumlah paket, dan anggaran per paket. Mintalah rincian isi serta contoh kemasan dan tanyakan pilihan kartu ucapan atau logo.',
}
