import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'
import type { Row } from './data'
export async function catalogPDF(
  items: Row[],
  image: (row: Row) => Promise<File | undefined>,
  origin: string,
) {
  const pdf = await PDFDocument.create(),
    title = await pdf.embedFont(StandardFonts.HelveticaBold),
    normal = await pdf.embedFont(StandardFonts.Helvetica)
  const navy = rgb(0.06, 0.16, 0.3),
    gold = rgb(0.98, 0.76, 0.28)
  const clean = (v: string) =>
    v
      .normalize('NFKD')
      .replace(/[^\x20-\x7E]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
  const crop = (v: string, n: number) =>
    clean(v).length > n ? clean(v).slice(0, n - 3) + '...' : clean(v)
  for (let i = 0; i < items.length; i += 5) {
    const p = pdf.addPage([595, 842])
    p.drawRectangle({ x: 0, y: 737, width: 595, height: 105, color: navy })
    p.drawText('HANS BATIK   /   BANYUMAS', { x: 36, y: 797, font: title, size: 12, color: gold })
    p.drawText('Katalog produk & layanan', {
      x: 36,
      y: 759,
      font: title,
      size: 25,
      color: rgb(1, 1, 1),
    })
    for (const [j, row] of items.slice(i, i + 5).entries()) {
      const y = 618 - j * 132
      p.drawRectangle({ x: 36, y, width: 98, height: 98, color: rgb(0.96, 0.95, 0.91) })
      const file = await image(row)
      if (file) {
        const img = await pdf.embedJpg(await file.arrayBuffer()),
          s = img.scaleToFit(98, 98)
        p.drawImage(img, { x: 36 + (98 - s.width) / 2, y: y + (98 - s.height) / 2, ...s })
      }
      const draw = (text: string, offset: number, size: number, bold = false) => {
        const font = bold ? title : normal
        let value = clean(text)
        while (font.widthOfTextAtSize(value, size) > 382) value = value.slice(0, -1)
        p.drawText(value, { x: 153, y: y + offset, font, size, color: navy })
      }
      draw(row.kind.toUpperCase(), 86, 9)
      draw(crop(row.name, 55), 63, 15, true)
      draw(row.price, 42, 12, true)
      draw(crop(row.detail, 75), 23, 10)
      draw(crop(origin + row.url, 105), 4, 8)
      p.drawLine({
        start: { x: 36, y: y - 14 },
        end: { x: 559, y: y - 14 },
        color: rgb(0.87, 0.89, 0.91),
        thickness: 1,
      })
    }
    p.drawText('Hans Batik Purwokerto     /     ' + origin + '/katalog', {
      x: 36,
      y: 35,
      size: 9,
      font: normal,
      color: navy,
    })
    p.drawText(String(i / 5 + 1) + ' / ' + Math.ceil(items.length / 5), {
      x: 515,
      y: 35,
      size: 10,
      font: title,
      color: navy,
    })
  }
  return new Blob([new Uint8Array(await pdf.save())], { type: 'application/pdf' })
}
