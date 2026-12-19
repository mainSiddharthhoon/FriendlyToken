import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans, JetBrains_Mono, Newsreader } from "next/font/google";
import { getMetadataBaseUrl } from "@/lib/reports/public-report";
import "./globals.css";

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  display: "swap",
  axes: ["opsz"],
});

const ibmPlexSans = IBM_Plex_Sans({
  variable: "--font-ibm-plex-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: getMetadataBaseUrl(),
  title: {
    default: "FriendlyToken — AI Cost Analysis & Optimisation",
    template: "%s | FriendlyToken",
  },
  description:
    "Compare AI models and discover where your AI workloads could cost less.",
};

export const viewport: Viewport = {
  themeColor: "#FAF7F2",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${ibmPlexSans.variable} ${jetbrainsMono.variable} h-full scroll-smooth`}
    >
      <body className="min-h-full bg-[#FAF7F2] text-[#1C1216] antialiased selection:bg-[#B5174D] selection:text-[#FAF7F2]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[#2A0818] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[#FAF7F2] focus:outline-none focus:ring-2 focus:ring-[#B5174D] focus:ring-offset-2 focus:ring-offset-[#FAF7F2]"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
