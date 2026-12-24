import type { Metadata, Viewport } from "next";
import { Amiri, Nunito_Sans, Plus_Jakarta_Sans } from "next/font/google";
import { cookies } from "next/headers";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { THEME_COOKIE, parseTheme } from "@/lib/theme/theme";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });
// Hanya untuk ayat, jadi tidak ikut diunduh di halaman lain.
const amiri = Amiri({ subsets: ["arabic"], weight: "400", variable: "--font-amiri", preload: false });
const nunito = Nunito_Sans({ subsets: ["latin"], variable: "--font-nunito" });

export const metadata: Metadata = {
  title: { default: "BHAKTI", template: "%s | BHAKTI" },
  description: "Dari kebiasaan menjadi karakter. Bangun kebiasaan berbakti kepada orang tua bersama keluarga.",
};

const readTheme = async () => parseTheme((await cookies()).get(THEME_COOKIE)?.value);

// Warna bilah browser di HP. Nilainya harus sama dengan --bg di src/styles/tokens.css.
const CREAM = "#f8f5ee";
const DEEP_GREEN = "#17231d";

export async function generateViewport(): Promise<Viewport> {
  const theme = await readTheme();
  return {
    // Memakai area penuh layar berponi, dan form menyesuaikan saat keyboard terbuka.
    viewportFit: "cover",
    interactiveWidget: "resizes-content",
    themeColor:
      theme === "system"
        ? [
            { media: "(prefers-color-scheme: light)", color: CREAM },
            { media: "(prefers-color-scheme: dark)", color: DEEP_GREEN },
          ]
        : theme === "dark"
          ? DEEP_GREEN
          : CREAM,
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const theme = await readTheme();

  return (
    <html lang="id" data-theme={theme} className={`${jakarta.variable} ${nunito.variable} ${amiri.variable} antialiased`}>
      <body>
        <ThemeProvider initialTheme={theme}>{children}</ThemeProvider>
      </body>
    </html>
  );
}
