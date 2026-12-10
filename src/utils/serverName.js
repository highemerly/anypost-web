// What people type or paste as "their server" is often not a bare host name: their handle
// (@alice@mastodon.social), their profile URL (https://mastodon.social/@alice), a capitalized
// name from a phone keyboard, or fullwidth characters from a Japanese IME. Reduce all of them to
// the host name, which is what the API is asked about, what the share URL is built on and what
// is remembered.
//
// instance-info-api normalizes the same way (README "Instance name"), except that it does not
// take URLs: a path there can't carry "/". A port other than 443, or anything that still isn't a
// host name, is left for the API to reject (invalid_name).
//
//   Mastodon.Social / mastodon.social. / mastodon.social:443  -> mastodon.social
//   @alice@mastodon.social / alice@mastodon.social / acct:...  -> mastodon.social
//   https://mastodon.social/@alice / mastodon.social/about     -> mastodon.social
//   https://misskey.io/@bob@example.com (a remote profile)      -> misskey.io (the server being browsed)
//   ｍａｓｔｏｄｏｎ．ｓｏｃｉａｌ / mastodon。social             -> mastodon.social
export function normalizeServerName(input) {
  if (typeof input !== 'string') return ''

  let name = input
    .normalize('NFKC') // fullwidth letters, ＠, ．, ／ -> ASCII
    .replace(/[。｡]/g, '.') // the Japanese full stop, which NFKC keeps
    .trim()
    .toLowerCase()

  name = name.replace(/^[a-z][a-z0-9+.-]*:\/\//, '') // https://, http://, ...
  name = name.replace(/^acct:/, '')
  // The path, query and fragment go first, so that in a remote profile URL the server being
  // browsed (before the path) wins over the handle in the path
  name = name.split(/[/?#\s]/)[0]
  name = name.slice(name.lastIndexOf('@') + 1) // the handle's (or the URL user info's) domain
  name = name.replace(/:443$/, '').replace(/\.+$/, '')

  return name
}
