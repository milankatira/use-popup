'use client'
import { useParams } from 'next/navigation'

export default function PreviewPage() {
    const { id } = useParams()

    return (
        <div className="container mx-auto p-6">
            <h1 className="text-3xl font-bold">Website Preview</h1>
            <p className="mt-4">This is a preview of the website with ID: {id}</p>
            <p className="mt-2">Here you can see how the popups will appear on your website.</p>

            {/* Render the widget and script */}
            <div dangerouslySetInnerHTML={{ __html: `
                <use-popup-widget project-id="${id}"></use-popup-widget>
                <script src="https://use-popup-widgets.vercel.app/widget.umd.js"></script>
            ` }} />
        </div>
    )
}