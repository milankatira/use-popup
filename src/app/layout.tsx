import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/providers/theme-provider";
import { ClerkThemeProvider } from "@/providers/clerk-provider";
import { QueryProvider } from "@/app/providers";

export const metadata: Metadata = {
  title: "usePopup - Free Popup Builder for Modern Websites",
  description: "Create engaging popups in minutes. No coding required. Boost conversions with customizable notifications, perfect timing controls, and seamless integration.",
  icons: {
    icon: [
      {
        url: "/bell.svg",
        type: "image/svg+xml",
      },
    ],
    shortcut: ["/bell.svg"],
    apple: [
      {
        url: "/bell.svg",
        type: "image/svg+xml",
        sizes: "180x180",
      },
    ],
  },
  keywords: "popup builder, website notifications, conversion optimization, marketing tools, free popup maker",
  authors: [{ name: "usePopup" }],
  creator: "usePopup",
  publisher: "usePopup",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://usepopup.com",
    siteName: "usePopup",
    title: "usePopup - Free Popup Builder for Modern Websites",
    description: "Create engaging popups in minutes. No coding required. Free forever plan available.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "usePopup - Free Popup Builder",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "usePopup - Free Popup Builder for Modern Websites",
    description: "Create engaging popups in minutes. No coding required. Free forever plan available.",
    images: ["/twitter-image.png"],
    creator: "@usePopup",
  },
  viewport: {
    width: "device-width",
    initialScale: 1,
    maximumScale: 1,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "your-google-verification-code",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="mask-icon" href="/bell.svg" color="#FF6B2C" />
        <meta name="theme-color" content="#FF6B2C" />
      </head>
      <body>
        <QueryProvider>
          <ThemeProvider
            attribute='class'
            defaultTheme='dark'
            enableSystem
            disableTransitionOnChange
          >
            <ClerkThemeProvider>
              {children}
            </ClerkThemeProvider>
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
