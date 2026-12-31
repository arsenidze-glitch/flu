import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Golos_Text, Sofia_Sans_Semi_Condensed } from 'next/font/google'
import { Footer } from '@/components/layout/footer'
import { Header } from '@/components/layout/header'
import { Shell } from '@/components/layout/shell'
import { site } from '@/lib/config'
import './globals.css'

const golos = Golos_Text({ subsets: ['cyrillic', 'latin'], variable: '--font-golos' })
const sofia = Sofia_Sans_Semi_Condensed({ subsets: ['cyrillic', 'latin'], variable: '--font-sofia' })

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s — ${site.name}` },
  description: site.description,
  openGraph: { siteName: site.name, locale: 'uk_UA', type: 'website', images: ['/scenes/hero.webp'] },
  icons: { icon: [{ url: '/icon.svg', type: 'image/svg+xml' }, { url: '/icon-light-32x32.png' }], apple: '/apple-icon.png' },
}

export const viewport: Viewport = { colorScheme: 'light', themeColor: '#00664f' }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="uk" className={`${golos.variable} ${sofia.variable} bg-background`}>
      <body className="antialiased">
        <a href="#main" className="sr-only z-50 rounded-full bg-accent px-4 py-2 text-accent-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2">До вмісту</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <Shell />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
