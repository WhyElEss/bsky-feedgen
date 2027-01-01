// Which Jetstream host takes over when the configured one fails.
//
// The public hosts come as two machines, one per region; the numbered names are
// further names for the same two. So the stand-in for a host is the other
// REGION: on 2027-01-01 both us-west names answered 503 together, and on
// 2026-12-07 both us-east names stopped replaying together.
const PUBLIC_HOST = /^wss:\/\/jetstream\d*\.us-(east|west)\.bsky\.network\/?$/

// `setting` is FEEDGEN_SUBSCRIPTION_FALLBACK: empty = the other region for a
// public host and nothing for one of your own, "off" = nothing, otherwise a
// comma-separated list of hosts in the order to try them.
export const fallbackHosts = (configured: string, setting = ''): string[] => {
  const value = setting.trim()
  if (value.toLowerCase() === 'off') return []
  if (value) {
    const named = value.split(',').map((h) => h.trim()).filter(Boolean)
    for (const h of named) {
      // Refused at startup: otherwise it is found out in the middle of an outage.
      if (!/^wss?:\/\/[^\s/]+/.test(h)) {
        throw new Error(`FEEDGEN_SUBSCRIPTION_FALLBACK: not a ws:// or wss:// address: ${h}`)
      }
    }
    return [...new Set(named)].filter((h) => h !== configured)
  }
  const region = PUBLIC_HOST.exec(configured)?.[1]
  if (!region) return []
  return [`wss://jetstream.us-${region === 'east' ? 'west' : 'east'}.bsky.network`]
}
