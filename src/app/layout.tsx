import type { Metadata, Viewport } from "next";
import { Manrope, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/components/theme-provider";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ГАНИМЕД Explorer — блокчейн-сканер GND/GANI",
    template: "%s · ГАНИМЕД Explorer",
  },
  description:
    "Блокчейн-сканер сети ГАНИМЕД (GND): блоки, транзакции, адреса, контракты и токены GND/GANI в реальном времени. Гибридный консенсус PoSA, стандарт GND-st1, экосистема НЕКСУС.",
  keywords: [
    "ГАНИМЕД", "GND", "GANI", "GND-st1", "NEXUS", "НЕКСУС", "блокчейн", "blockchain", "explorer", "scanner", "PoSA", "токенизация",
  ],
  authors: [{ name: "Nexus Invest Team" }],
  icons: {
    icon: [
      { url: "/favicon-32.png", type: "image/png", sizes: "32x32" },
      { url: "/favicon-16.png", type: "image/png", sizes: "16x16" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon-32.png",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: "ГАНИМЕД Explorer — блокчейн-сканер GND/GANI",
    description: "Прозрачность сети ГАНИМЕД в реальном времени: блоки, транзакции, адреса, контракты и токены GND/GANI.",
    siteName: "ГАНИМЕД Explorer",
    type: "website",
    locale: "ru_RU",
  },
  twitter: {
    card: "summary",
    title: "ГАНИМЕД Explorer",
    description: "Блокчейн-сканер сети ГАНИМЕД (GND/GANI) в реальном времени.",
  },
  other: { "color-scheme": "dark light" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0E0E0E" },
    { media: "(prefers-color-scheme: light)", color: "#ECEEF2" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body className={`${manrope.variable} ${jetbrainsMono.variable} font-sans antialiased bg-background text-foreground min-h-screen flex flex-col`}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
