// Helpers that turn the data the backend already returns into things the UI can show.
// Nothing here invents content: every value is derived from the post's own fields.

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

export function formatDate(value) {
  if (!value) return ''
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : dateFormatter.format(date)
}

export function wordCount(text = '') {
  const trimmed = text.trim()
  return trimmed ? trimmed.split(/\s+/).length : 0
}

// Minutes to read at ~220 words per minute; 0 means "no content".
export function readingTime(text = '') {
  const words = wordCount(text)
  return words ? Math.max(1, Math.round(words / 220)) : 0
}

export function makeExcerpt(text = '', max = 160) {
  // Heading lines are skipped so the excerpt starts with real sentences, not "Title Text".
  const plain = text
    .replace(/\r/g, '')
    .split('\n')
    .filter((line) => !/^\s{0,3}#{1,3}\s/.test(line))
    .join('\n')
    .replace(/^\s{0,3}(>\s?|[-*]\s+)/gm, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (plain.length <= max) return plain
  const cut = plain.slice(0, max)
  const lastSpace = cut.lastIndexOf(' ')
  const trimmed = lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut
  return trimmed.replace(/[\s.,;:!?-]+$/, '') + '…'
}

export function initials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return ''
  const first = parts[0][0]
  const second = parts.length > 1 ? parts[parts.length - 1][0] : ''
  return (first + second).toUpperCase()
}

export function parseTags(text = '') {
  const seen = new Set()
  const tags = []
  for (const piece of text.split(',')) {
    const tag = piece.trim()
    const key = tag.toLowerCase()
    if (tag && !seen.has(key)) {
      seen.add(key)
      tags.push(tag)
    }
  }
  return tags
}

// Posts are stored as plain text. This turns that text into simple blocks so the reading page can show a
// heading hierarchy: a line starting with "# " or "## " is a heading, "### " a sub-heading, "- " a list item,
// "> " a quote; a blank line separates paragraphs. Text without any of these renders as ordinary paragraphs.
export function parseContents(text = '') {
  const normalised = text
    .replace(/\r\n?/g, '\n')
    .replace(/^(#{1,3} .+)$/gm, '\n$1\n')
  const blocks = []
  for (const raw of normalised.split(/\n{2,}/)) {
    const chunk = raw.trim()
    if (!chunk) continue
    const lines = chunk.split('\n')
    const heading = lines.length === 1 ? chunk.match(/^(#{1,3})\s+(.+)$/) : null
    if (heading) {
      blocks.push({ type: heading[1].length === 3 ? 'h3' : 'h2', text: heading[2].trim() })
    } else if (lines.every((line) => /^\s*[-*]\s+/.test(line))) {
      blocks.push({ type: 'ul', items: lines.map((line) => line.replace(/^\s*[-*]\s+/, '').trim()) })
    } else if (lines.every((line) => /^\s*>\s?/.test(line))) {
      blocks.push({ type: 'quote', text: lines.map((line) => line.replace(/^\s*>\s?/, '')).join(' ').trim() })
    } else {
      blocks.push({ type: 'p', lines })
    }
  }
  return blocks
}
