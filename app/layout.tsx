import type { Metadata } from 'next'
import './globals.css'
import Navbar from '@/components/Navbar'
import { UserDataProvider } from '@/contexts/UserDataContext'

export const metadata: Metadata = {
  title: 'StreamFlix — Stream Movies & Series',
  description: 'Discover and stream movies and TV series with AI-powered recommendations.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-bg text-white min-h-screen">
        <UserDataProvider>
          <Navbar />
          <main>{children}</main>
        </UserDataProvider>
      </body>
    </html>
  )
}
