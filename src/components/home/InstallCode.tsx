'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, Copy } from 'lucide-react'

const SNIPPET = `<use-popup-widget project-id="your-project-id"></use-popup-widget>
<script src="https://use-popup-widgets.vercel.app/widget.umd.js"></script>`

export function InstallCode() {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const Icon = status === 'copied' ? Check : Copy

  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SNIPPET)
      setStatus('copied')
    } catch {
      setStatus('failed')
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setStatus('idle'), 2500)
  }

  return (
    <div className="overflow-hidden rounded-[14px] border border-rule bg-page">
      <div className="flex items-center justify-between border-b border-rule py-1.5 pl-5 pr-2">
        <span className="text-sm text-quiet">HTML</span>
        <button type="button" onClick={copy} className="inline-flex h-11 items-center gap-2 rounded-lg px-3 text-[15px] font-medium hover:bg-raised focus-visible:outline focus-visible:outline-2 focus-visible:outline-flame">
          <Icon className="h-4 w-4" aria-hidden />
          <span aria-live="polite">{status === 'copied' ? 'Copied' : status === 'failed' ? 'Select the code to copy it' : 'Copy code'}</span>
        </button>
      </div>
      <pre className="whitespace-pre-wrap p-5 font-mono text-[15px] leading-7 [overflow-wrap:anywhere] sm:p-6">
        <code>
          {'<use-popup-widget project-id="'}<span className="text-flame">your-project-id</span>{'"></use-popup-widget>\n<script src="'}<span className="text-flame">https://use-popup-widgets.vercel.app/widget.umd.js</span>{'"></script>'}
        </code>
      </pre>
    </div>
  )
}
