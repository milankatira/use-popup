// Shared by the app and the widget build, so keep this file free of other imports.

/** The live app. It serves the widget script and the popup API. */
export const APP_URL = 'https://use-popup.milankatira.com'

/** Built from the widget/ folder into public/. */
export const WIDGET_PATH = '/widget.umd.js'

/** The script URL customers paste into their website. */
export const WIDGET_URL = `${APP_URL}${WIDGET_PATH}`

/** Where the widget was hosted before. Older installs still load it from here. */
export const OLD_WIDGET_ORIGIN = 'https://use-popup-widgets.vercel.app'
