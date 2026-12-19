import type { Metadata, Viewport } from "next";
import "./globals.css";
import { FinancialStoreProvider } from "@/context/financial-store";

export const metadata: Metadata = {
  title: "FNA Pro | Mobile-First Financial Needs Analysis Platform",
  description: "Comprehensive financial needs analysis, net worth tracking, and protection shortfall diagnostic platform.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "FNA Pro",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#171D35",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const theme = localStorage.getItem('fna_theme_mode_v1') || 'light';
                const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
                if (isDark) {
                  document.documentElement.classList.add('dark');
                } else {
                  document.documentElement.classList.remove('dark');
                }
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-fna-bg text-fna-text antialiased selection:bg-[#5148D8] selection:text-white"
      >
        <FinancialStoreProvider>
          {children}
        </FinancialStoreProvider>
      </body>
    </html>
  );
}
