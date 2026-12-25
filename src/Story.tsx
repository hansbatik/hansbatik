import { mediaBase } from './model'
import type { ReactNode } from 'react'
// Only emit React elements, never interpret raw HTML from an article.
function inline(text: string) {
  return text
    .split(/(!?\[[^\]\n]{1,180}\]\([^\s)]{1,500}\)|\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g)
    .map((token, i) => {
      const link = token.match(/^(!?)\[([^\]]+)\]\(([^)]+)\)$/)
      if (link) {
        const [, image, title, href] = link
        if (
          image &&
          href.startsWith(mediaBase) &&
          /^cms\/[a-f0-9-]{36}\.webp$/.test(href.slice(mediaBase.length))
        )
          return <img key={i} className="picture" loading="lazy" alt={title} src={href} />
        if (!image && /^(https:\/\/|\/[a-z0-9])/.test(href) && !href.includes('\\'))
          return (
            <a className="more" key={i} href={href}>
              {title}
            </a>
          )
        return title
      }
      if (token.startsWith('**') && token.endsWith('**'))
        return <strong key={i}>{token.slice(2, -2)}</strong>
      if (token.length > 2 && token.startsWith('*') && token.endsWith('*'))
        return <em key={i}>{token.slice(1, -1)}</em>
      return token
    })
}
export function Story({ text }: { text: string }) {
  const lines = text.split(/\r?\n/),
    blocks: ReactNode[] = []
  for (let i = 0; i < lines.length;) {
    const k = i,
      t = lines[i++].trim()
    if (!t) continue
    if (t.startsWith('### ')) blocks.push(<h3 key={k}>{inline(t.slice(4))}</h3>)
    else if (t.startsWith('## ')) blocks.push(<h2 key={k}>{inline(t.slice(3))}</h2>)
    else if (t.startsWith('|')) {
      const rows = [t]
      while (lines[i]?.trim().startsWith('|')) rows.push(lines[i++].trim())
      blocks.push(
        <div className="article-table" key={k}>
          <table>
            <tbody>
              {rows
                .filter((s) => !/^[-|: ]+$/.test(s))
                .map((r, n) => {
                  const Tag = n ? 'td' : 'th'
                  return (
                    <tr key={n}>
                      {r
                        .slice(1)
                        .replace(/\|$/, '')
                        .split('|')
                        .map((v, j) => (
                          <Tag key={j}>{inline(v.trim())}</Tag>
                        ))}
                    </tr>
                  )
                })}
            </tbody>
          </table>
        </div>,
      )
    } else if (/^(- |\d+\. )/.test(t)) {
      const numbered = t[0] !== '-',
        re = numbered ? /^\d+\. / : /^- /,
        List = numbered ? 'ol' : 'ul',
        items = [t]
      while (i < lines.length && re.test(lines[i])) items.push(lines[i++])
      blocks.push(
        <List key={k}>
          {items.map((v, j) => (
            <li key={j}>{inline(v.replace(re, ''))}</li>
          ))}
        </List>,
      )
    } else blocks.push(<p key={k}>{inline(t)}</p>)
  }
  return <div className="story">{blocks}</div>
}
