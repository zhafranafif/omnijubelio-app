import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { Instrument_Sans, Red_Hat_Display, Source_Code_Pro } from "next/font/google";
import "./globals.css";

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

const redHatDisplay = Red_Hat_Display({
  subsets: ["latin"],
  variable: "--font-heading",
});

const sourceCodePro = Source_Code_Pro({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "OmniJubelio",
  description: "Inventory and sales operations workspace",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${instrumentSans.variable} ${redHatDisplay.variable} ${sourceCodePro.variable} h-full antialiased`}
    >
      <body className="h-full overflow-hidden flex flex-col bg-background font-body">
        <Suspense fallback={null}>{children}</Suspense>
      </body>
    </html>
  );
}
