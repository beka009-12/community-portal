import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Onest, Unbounded } from "next/font/google";
import { ACCENT_SCRIPT } from "@/src/lib/accent";
import { SNOW_SCRIPT } from "@/src/lib/snow";
import { THEME_SCRIPT } from "@/src/lib/theme";
import { Provider } from "@/src/provider/Provider";
import "./globals.scss";

const displayFont = Unbounded({
  variable: "--font-unbounded",
  subsets: ["latin", "cyrillic"],
  weight: ["600", "700", "800"],
});

// Same pair as the public site (community-client).
const bodyFont = Onest({
  variable: "--font-onest",
  subsets: ["latin", "cyrillic"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

// Members and admin only: nothing here should be indexed.
export const metadata: Metadata = {
  title: "Motion Community",
  robots: { index: false, follow: false },
};

// cover: the page runs under the notch and the home bar, and the phone
// frame pads itself with env(safe-area-inset-*).
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the <head> scripts set data-theme,
    // data-accent and data-snow on <html> before React hydrates, so the attributes differ
    // from the server HTML by design.
    <html
      lang="ru"
      className={`${displayFont.variable} ${bodyFont.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT + ACCENT_SCRIPT + SNOW_SCRIPT }} />
      </head>
      <body cz-shortcut-listen="true">
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
