// The character count of the post the share page will hand over, against the server's limit
// (instance-info-api's max_characters). An estimate: the destination's post screen has the last
// word, so the share page only shows the count and never stops a post.
//
// What is counted is the text, the URL and (where the destination takes them) the hashtags,
// joined by spaces, as the share URL hands them over. Characters are grapheme clusters (an emoji
// with its modifiers is one). How URLs count is set per destination (`counter.urlLength` in
// instanceStore):
//   undefined  at their full length (Misskey, Pleroma, Threads, ...)
//   23         every URL counts 23, whatever its length (Mastodon, X)
//   0          not counted (Bluesky's composer shortens links, so counting them in full would
//              show the post as too long when it isn't; Reddit, where the URL is its own field)
//
// Where the limit differs between halfwidth and fullwidth (X, タイッツー), CJK characters and
// emoji count 2 against the halfwidth limit, with twitter-text's ranges for what counts 1.

const URL_PATTERN = /https?:\/\/\S+/g
const EMOJI = /\p{Extended_Pictographic}/u

let segmenter = null
const graphemes = (text) => {
  segmenter ??= new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  return Array.from(segmenter.segment(text), (s) => s.segment)
}

// twitter-text v3: these ranges weigh 1, everything else 2
const countsOne = (codePoint) =>
  codePoint <= 0x10ff ||
  (codePoint >= 0x2000 && codePoint <= 0x200d) ||
  (codePoint >= 0x2010 && codePoint <= 0x201f) ||
  (codePoint >= 0x2032 && codePoint <= 0x2037)

const countText = (text, weighted) => {
  if (!weighted) return graphemes(text).length
  return graphemes(text).reduce(
    (n, g) => n + (EMOJI.test(g) || !countsOne(g.codePointAt(0)) ? 2 : 1),
    0
  )
}

// "foo, bar" / "foo bar" / "#foo" -> "#foo #bar"
const hashtagText = (hashtag) =>
  (hashtag || '')
    .split(/[,\s]+/)
    .map((tag) => tag.replace(/^#/, ''))
    .filter(Boolean)
    .map((tag) => `#${tag}`)
    .join(' ')

/**
 * @param {{ text?: string, url?: string, hashtag?: string }} post - the share form's values
 * @param {{ availableParams: string[], counter?: { urlLength?: number } }} config - the destination
 * @param {{ halfwidth: number, fullwidth: number } | null} maxCharacters - from the API
 * @returns {{ count: number, limit: number } | null} null where there is nothing to count against
 */
export function countPost(post, config, maxCharacters) {
  const counter = config?.counter
  if (!counter || !maxCharacters?.halfwidth || !config.availableParams.includes('text')) return null

  const takes = (param) => config.availableParams.includes(param)
  const parts = [
    post.text,
    takes('url') && counter.urlLength !== 0 ? post.url : '',
    takes('hashtag') ? hashtagText(post.hashtag) : ''
  ]
  const body = parts.map((part) => (part || '').trim()).filter(Boolean).join(' ')

  const weighted = maxCharacters.halfwidth !== maxCharacters.fullwidth
  let count = 0
  let last = 0
  for (const match of body.matchAll(URL_PATTERN)) {
    count += countText(body.slice(last, match.index), weighted)
    count += counter.urlLength ?? countText(match[0], weighted)
    last = match.index + match[0].length
  }
  count += countText(body.slice(last), weighted)

  return { count, limit: maxCharacters.halfwidth }
}
