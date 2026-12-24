import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/providers/theme-provider";
import { ClerkThemeProvider } from "@/providers/clerk-provider";
import { QueryProvider } from "@/app/providers";

const onest = localFont({ src: "./fonts/onest-latin.woff2", weight: "100 900", display: "swap" });

export const metadata: Metadata = {
  title: "usePopup: free popup notifications for your website",
  description: "Write a message, add a picture and choose when it appears on your website. Installs with two lines of HTML.",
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
    title: "usePopup: free popup notifications for your website",
    description: "Write a message, add a picture and choose when it appears on your website. Installs with two lines of HTML.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "usePopup: popup notifications for your website",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "usePopup: free popup notifications for your website",
    description: "Write a message, add a picture and choose when it appears on your website. Installs with two lines of HTML.",
    images: ["/og-image.png"],
    creator: "@usePopup",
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
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0B0B0C",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="mask-icon" href="/bell.svg" color="#FF6B2C" />
      </head>
      <body className={onest.className}>
        <QueryProvider>
          <ThemeProvider
            attribute='class'
            defaultTheme='dark'
            enableSystem
            disableTransitionOnChange
          >
            <ClerkThemeProvider>
              {children}
              <Toaster />
            </ClerkThemeProvider>
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
