import { Footer } from './Footer'
import { Navbar } from './Navbar'

export function AppLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar />
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-surface focus:p-3">Skip to content</a>
      <main id="main-content" tabIndex={-1} className="flex-1 scroll-mt-20">{children}</main>
      <Footer />
    </div>
  )
}
