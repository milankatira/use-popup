import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import MarkdownRenderer from "../markdown-renderer"
import { Card } from "../ui/card"

interface InstallScriptDialogProps {
  isOpen: boolean
  onClose: () => void
  websiteId: string
}

export function InstallScriptDialog({ isOpen, onClose, websiteId }: InstallScriptDialogProps) {

  const installScript = `
  \`\`\`html
   <use-popup-widget project-id="${websiteId}"></use-popup-widget>
   <script src="https://use-popup-widgets.vercel.app/widget.umd.js"></script>
  \`\`\`
  `

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-full  p-6 rounded-lg shadow-lg">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Install Script</DialogTitle>
          <DialogDescription >
            Add this code to your website to start showing popups
          </DialogDescription>
        </DialogHeader>

        <div className="relative mt-4 overflow-scroll">
          <MarkdownRenderer content={installScript} />
        </div>

        <Card className="border rounded-lg p-4 mt-4">
          <h4 className="font-medium mb-2">Installation Steps:</h4>
          <ol className="list-decimal list-inside space-y-2 text-sm">
            <li>Copy the code above</li>
            <li>Paste it in your website&apos;s HTML, just before the closing <code>&lt;/body&gt;</code> tag</li>
            <li>Save and deploy your changes</li>
          </ol>
        </Card>
      </DialogContent>
    </Dialog>
  )
}