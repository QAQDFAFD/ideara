import type { Metadata } from "next";
import Script from "next/script";
import "@excalidraw/excalidraw/index.css";
import "./globals.css";

import { AppProviders } from "@/components/providers/app-providers";

export const metadata: Metadata = {
  title: {
    default: "Ideara",
    template: "%s | Ideara",
  },
  description: "An open-source personal Excalidraw whiteboard workspace.",
  icons: {
    icon: "/icon.png",
    apple: "/apple-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">
        <Script id="excalidraw-assets" strategy="beforeInteractive">
          {`window.EXCALIDRAW_ASSET_PATH = "/excalidraw-assets/";`}
        </Script>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
