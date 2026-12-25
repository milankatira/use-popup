import { createRoot } from 'react-dom/client'
import { Widget } from './Widget'
import styles from './widget.css?inline'

/** The <use-popup-widget project-id="..."> tag customers paste into their HTML. */
export class UsePopupWidget extends HTMLElement {
  constructor() {
    super()
    // The shadow root keeps our styles and the website's styles apart.
    this.attachShadow({ mode: 'open' })
  }

  connectedCallback() {
    const shadow = this.shadowRoot!

    // The @import has to stay first, or the browser ignores it.
    const style = document.createElement('style')
    style.textContent = `@import url('https://unpkg.com/tailwindcss@^2/dist/tailwind.min.css');\n${styles}`
    shadow.appendChild(style)

    createRoot(shadow).render(<Widget projectId={this.getAttribute('project-id') ?? ''} />)
  }
}
