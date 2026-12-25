import { useRef, useState } from 'react'
import { ArrowUp, ArrowDown, Trash2, Upload, ImagePlus, Star } from 'lucide-react'
import { photo } from '../model'
import { type Row, type Media, request, errorText } from './data'
export function Thumbnail({ row }: { row?: Row }) {
  return row ? (
    <img
      className="mini"
      src={photo({ path: row.thumb_path || row.path, alt: row.alt })}
      alt={row.alt}
      loading="lazy"
    />
  ) : (
    <span className="mini stub">
      <ImagePlus size={20} />
    </span>
  )
}
async function compress(file: File) {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 16 * 1024 * 1024)
    throw Error('Pilih JPG, PNG, atau WebP hingga 16 MB.')
  const img = await createImageBitmap(file, { imageOrientation: 'from-image' })
  try {
    const make = async (limit: number) => {
      const ratio = Math.min(1, limit / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(img.width * ratio))
      canvas.height = Math.max(1, Math.round(img.height * ratio))
      const ctx = canvas.getContext('2d')!
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      const result = await new Promise<Blob>((ok, bad) =>
        canvas.toBlob(
          (blob) =>
            blob?.type === 'image/webp' ? ok(blob) : bad(Error('Browser tidak mendukung WebP.')),
          'image/webp',
          0.9,
        ),
      )
      if (result.size > 4194304)
        throw Error('Foto terlalu besar setelah dikompres. Pilih resolusi lebih kecil.')
      return result
    }
    return [await make(1600), await make(480)]
  } finally {
    img.close()
  }
}
export function UploadBox({
  onAdd,
  onBusy,
}: {
  onAdd: (media: Media) => void
  onBusy: (value: boolean) => void
}) {
  const [queue, set] = useState<{ file: File; alt: string }[]>([]),
    [busy, lock] = useState(false),
    [msg, report] = useState('')
  const pick = useRef<HTMLInputElement>(null)
  async function submit() {
    if (busy || queue.length === 0) return
    lock(true)
    onBusy(true)
    try {
      let i = 0
      for (const { file, alt } of queue) {
        report('Mengunggah ' + ++i + ' dari ' + queue.length + '…')
        const [full, thumb] = await compress(file)
        const form = new FormData()
        form.append('original', full, 'foto.webp')
        form.append('thumbnail', thumb, 'mini.webp')
        form.append('alt', alt)
        const saved = await request<Media>('media', form)
        onAdd(saved)
        set((q) => q.slice(1))
      }
      report('Foto tersimpan di pustaka.')
    } catch (e) {
      report(errorText(e))
    } finally {
      lock(false)
      onBusy(false)
    }
  }
  return (
    <div className="uploader">
      <input
        hidden
        ref={pick}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        onChange={(e) => {
          const files = Array.from(e.target.files || [])
          set(files.map((file) => ({ file, alt: '' })))
          e.target.value = ''
          report('')
        }}
      />
      <button type="button" className="light" disabled={busy} onClick={() => pick.current?.click()}>
        <Upload size={17} />
        Pilih foto
      </button>
      <small>
        Hanya untuk foto yang boleh diakses publik, termasuk jika dipakai di draf. JPG, PNG atau WebP.
      </small>
      {queue.map(({ file, alt }, i) => (
        <label key={i}>
          Teks alternatif · {file.name}
          <input
            value={alt}
            disabled={busy}
            maxLength={180}
            placeholder="Jelaskan isi foto"
            onChange={(e) => set(queue.map((r, j) => (i === j ? { file, alt: e.target.value } : r)))}
          />
        </label>
      ))}
      {queue.length > 0 && (
        <div className="tools">
          <button
            type="button"
            className="solid"
            disabled={busy || queue.some((x) => !x.alt.trim())}
            onClick={submit}
          >
            Unggah {queue.length} foto
          </button>
          <button type="button" disabled={busy} onClick={() => set([])}>
            Batal
          </button>
        </div>
      )}
      <span role="status">{msg}</span>
    </div>
  )
}
export function Order({
  list,
  update,
  describe,
}: {
  list: string[]
  update: (next: string[]) => void
  describe: (id: string) => React.ReactNode
}) {
  function move(i: number, n: number) {
    const copy = [...list]
    copy.splice(n, 0, ...copy.splice(i, 1))
    update(copy)
  }
  return (
    <div>
      {list.map((id, i) => (
        <div key={id} className="sortline">
          <span>{describe(id)}</span>
          <div className="tools">
            <button
              type="button"
              aria-label={'Naik ' + (i + 1)}
              disabled={!i}
              onClick={() => move(i, i - 1)}
            >
              <ArrowUp size={17} />
            </button>
            <button
              type="button"
              aria-label={'Turun ' + (i + 1)}
              disabled={i === list.length - 1}
              onClick={() => move(i, i + 1)}
            >
              <ArrowDown size={17} />
            </button>
            <button
              type="button"
              aria-label={'Lepas ' + (i + 1)}
              onClick={() => update(list.filter((x) => x !== id))}
            >
              <Trash2 size={17} />
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
export function ImageList({
  list,
  media,
  update,
}: {
  list: string[]
  media: Row[]
  update: (next: string[]) => void
}) {
  return (
    <>
      <p>Foto paling atas menjadi foto utama. Melepas foto tidak menghapusnya dari pustaka.</p>
      <Order
        list={list}
        update={update}
        describe={(id) => (
          <>
            <Thumbnail row={media.find((m) => m.id === id)} />
            {list[0] === id ? <Star size={16} /> : null}
            {media.find((m) => m.id === id)?.alt}
          </>
        )}
      />
      <select
        aria-label="Tambah foto dari pustaka"
        value=""
        onChange={(e) => update([...list, e.target.value])}
      >
        <option value="" disabled>
          Tambah dari pustaka
        </option>
        {media
          .filter((m) => !list.includes(m.id))
          .map((m) => (
            <option key={m.id} value={m.id}>
              {m.alt}
            </option>
          ))}
      </select>
    </>
  )
}
