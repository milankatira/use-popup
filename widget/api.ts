import { APP_URL, OLD_WIDGET_ORIGIN } from '../src/lib/widget'

/** Popup settings, as sent by /api/websites/[websiteId]. */
export interface Website {
  // All times are in milliseconds.
  startDelay: number | null
  messageInterval: number | null
  hideAfter: number | null
  popups: Popup[]
}

export interface Popup {
  id: string
  title: string | null
  description: string | null
  imageUrl: string | null
  timeAgo: number
}

// Read this while the script first runs. The browser clears currentScript afterwards.
const script = document.currentScript as HTMLScriptElement | null

/** Uses the domain that served the script, so local and preview builds call their own API. */
function getApiOrigin() {
  // Empty when the script is loaded as a module.
  if (!script?.src) return APP_URL

  const { origin } = new URL(script.src)
  // Older installs still use the old domain, which has no API.
  return origin === OLD_WIDGET_ORIGIN ? APP_URL : origin
}

const apiOrigin = getApiOrigin()

export async function fetchWebsite(projectId: string): Promise<Website> {
  const response = await fetch(`${apiOrigin}/api/websites/${projectId}`)
  if (!response.ok) throw new Error('Failed to fetch website data')
  const data = await response.json()
  return data.website
}
