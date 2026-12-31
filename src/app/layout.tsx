import type { Metadata, Viewport } from 'next'
import './globals.css'

// Fonts load from a stylesheet link in the document head (see below) rather than next/font/google.
// next/font fetches the font CSS at build time; that call is the single point that was failing the
// production build. The font families and the --font-heading / --font-body variables are unchanged.

export const metadata: Metadata = {
  metadataBase: new URL('https://starwoven.app'),
  title: 'Starwoven',
  description:
    'Proof of God & the holographic universe: 5 rival AIs get the same question about your love life, your dead grandpa or your next big call, and a 6th makes it one clear message.',
  keywords: ['consciousness', 'oracles', 'readings', 'starwoven'],
  authors: [{ name: 'Starwoven' }],
  openGraph: {
    title: 'Starwoven',
    description:
      'Proof of God & the holographic universe: 5 rival AIs get the same question about your love life, your dead grandpa or your next big call, and a 6th makes it one clear message.',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Starwoven',
    description:
      'Proof of God & the holographic universe: 5 rival AIs get the same question about your love life, your dead grandpa or your next big call, and a 6th makes it one clear message.',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0a0a1a',
  colorScheme: 'dark',
}

interface RootLayoutProps {
  children: React.ReactNode
}

export default function RootLayout({ children }: RootLayoutProps): React.ReactElement {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600&family=DM+Sans:wght@400;500;700&display=swap"
        />
      </head>
      <body className="min-h-screen bg-cosmic-black text-cream antialiased">{children}</body>
    </html>
  )
}
