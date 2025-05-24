"use client"
import { useEffect } from 'react';

export default function PreviewPage({ params: { id } }: { params: { id: string } }) {
    useEffect(() => {
        const script = document.createElement('script');
        script.src = 'https://use-popup-widgets.vercel.app/widget.umd.js';
        script.async = true;
        document.body.appendChild(script);

        return () => {
            document.body.removeChild(script);
        };
    }, []);

    return (
        <div>
            <h1 className="text-3xl font-bold">Website Preview</h1>
            <p className="mt-4">This is a preview of the website with ID: {id}</p>
            <p className="mt-2">Here you can see how the popups will appear on your website.</p>
            <div dangerouslySetInnerHTML={{ __html: `<use-popup-widget project-id="${id}"></use-popup-widget>` }} />
        </div>
    );
}