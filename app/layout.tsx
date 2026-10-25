import type { Metadata } from "next";
import { JetBrains_Mono, Onest, Unbounded } from "next/font/google";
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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: THEME_SCRIPT sets data-theme on <html> before
    // React hydrates, so the attribute differs from the server HTML by design.
    <html
      lang="ru"
      className={`${displayFont.variable} ${bodyFont.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body cz-shortcut-listen="true">
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
