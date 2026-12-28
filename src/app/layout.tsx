import type { Metadata, Viewport } from "next"
import "@/styles/app.css"
import { ThemeProvider } from "next-themes"
import { Geist } from "next/font/google"

export const metadata: Metadata = {
  title: "Savory",
  icons: [
    { rel: "icon", type: "image/png", url: "/icon16.png", sizes: "16x16" },
    { rel: "icon", type: "image/png", url: "/icon32.png", sizes: "32x32" },
    { rel: "icon", type: "image/png", url: "/icon48.png", sizes: "48x48" },
  ],
}

export const viewport: Viewport = {
  // Draw behind the home indicator and the notch of phones. Elements at the edges
  // of the screen need to add the safe area insets.
  viewportFit: "cover",
}

const geist = Geist({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geist",
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    // next-themes sets the theme class on <html> before React hydrates
    <html lang="en" className={geist.variable} suppressHydrationWarning>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
