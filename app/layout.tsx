import type { Metadata, Viewport } from "next";
import { Caveat, Kalam, Gloria_Hallelujah, Architects_Daughter } from "next/font/google";
import "./globals.css";

const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
  display: "swap",
});

const kalam = Kalam({
  subsets: ["latin"],
  weight: ["300", "400", "700"],
  variable: "--font-kalam",
  display: "swap",
});

const gloria = Gloria_Hallelujah({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-gloria",
  display: "swap",
});

const architects = Architects_Daughter({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-architects",
  display: "swap",
});

export const metadata: Metadata = {
  title: "The Dart Side",
  description: "Lokaler Dart-Zähler im Skizzen-Look",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#fbf8ee",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={`${caveat.variable} ${kalam.variable} ${gloria.variable} ${architects.variable}`}>
      <body>
        <div className="min-h-screen w-full px-2 py-3 sm:px-6 sm:py-8 flex justify-center">
          <main className="sheet w-full max-w-3xl p-3 sm:p-8">{children}</main>
        </div>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', () => {
                  navigator.serviceWorker.register('/sw.js').catch(() => {});
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}
