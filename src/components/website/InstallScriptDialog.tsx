'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'

interface InstallScriptDialogProps {
  isOpen: boolean
  onClose: () => void
  websiteId: string
}

const WIDGET_URL = 'https://use-popup-widgets.vercel.app/widget.umd.js'
const STEPS = [
  'Copy the code.',
  <>Paste it into your website’s HTML, just before the closing <code className="whitespace-nowrap font-mono text-[13px] text-copy">{'</body>'}</code> tag.</>,
  'Publish your website, then open it to see your popups.',
]

export function InstallScriptDialog({ isOpen, onClose, websiteId }: InstallScriptDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Install the code</DialogTitle>
          <DialogDescription>Add it once. Popups you create or change later show up by themselves.</DialogDescription>
        </DialogHeader>
        <ol className="space-y-3">
          {STEPS.map((step, i) => (
            <li key={i} className="flex gap-3 text-sm leading-6 text-quiet">
              <span aria-hidden className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-rule text-[13px] font-medium text-copy">{i + 1}</span>
              <span className="min-w-0">{step}</span>
            </li>
          ))}
        </ol>
        <InstallSnippet websiteId={websiteId} />
      </DialogContent>
    </Dialog>
  )
}

function InstallSnippet({ websiteId }: { websiteId: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const Icon = status === 'copied' ? Check : Copy

  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`<use-popup-widget project-id="${websiteId}"></use-popup-widget>\n<script src="${WIDGET_URL}"></script>`)
      setStatus('copied')
    } catch {
      setStatus('failed')
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setStatus('idle'), 2500)
  }

  return (
    <div className="min-w-0 overflow-hidden rounded-[14px] border border-rule bg-page">
      <div className="flex items-center justify-between border-b border-rule py-1.5 pl-5 pr-2">
        <span className="text-sm text-quiet">HTML</span>
        <button type="button" onClick={copy} className="inline-flex h-11 items-center gap-2 rounded-lg px-3 text-[15px] font-medium transition-colors duration-150 hover:bg-raised focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-flame">
          <Icon className="h-4 w-4" aria-hidden />
          <span aria-live="polite">{status === 'copied' ? 'Copied' : status === 'failed' ? 'Select the code to copy it' : 'Copy code'}</span>
        </button>
      </div>
      <pre className="whitespace-pre-wrap p-5 font-mono text-sm leading-7 [overflow-wrap:anywhere]">
        <code>
          {'<use-popup-widget project-id="'}<span className="text-flame">{websiteId}</span>{'"></use-popup-widget>\n<script src="'}<span className="text-flame">{WIDGET_URL}</span>{'"></script>'}
        </code>
      </pre>
    </div>
  )
}
