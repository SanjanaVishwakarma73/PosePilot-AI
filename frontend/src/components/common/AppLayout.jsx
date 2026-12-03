import { Footer } from './Footer'
import { Navbar } from './Navbar'

export function AppLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#08090f] text-zinc-100">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  )
}
