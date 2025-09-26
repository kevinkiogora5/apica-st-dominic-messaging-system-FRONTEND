import type React from "react"
import type { Metadata } from "next"
import { Inter, Playfair_Display } from "next/font/google"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
})

const playfair = Playfair_Display({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-playfair",
})

export const metadata: Metadata = {
  title: "AIPCA Church - Messaging Management System",
  description:
    "Professional church messaging management system for administrators and secretaries",
  generator: "v0.app",
  icons: {
    icon: "/logo1.png", // favicon
    shortcut: "/logo1.png",
    apple: "/logo1.png",
  },
  openGraph: {
    title: "AIPCA Church - Messaging Management System",
    description:
      "Professional church messaging management system for administrators and secretaries",
    url: "https://your-church-domain.com",
    siteName: "AIPCA Church Messaging",
    images: [
      {
        url: "/logo.webp", // OG Image for social sharing
        width: 512,
        height: 512,
        alt: "AIPCA Church Logo",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "AIPCA Church - Messaging Management System",
    description:
      "Professional church messaging management system for administrators and secretaries",
    images: ["/logo.png"],
  },
  metadataBase: new URL("https://your-church-domain.com"), // ✅ fix warning
}

// ✅ THIS PART WAS MISSING
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable} antialiased`}>
      <body className="font-sans">{children}</body>
    </html>
  )
}
