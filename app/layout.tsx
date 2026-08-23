import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "PayNova",
    template: "%s | PayNova",
  },

  description:
    "PayNova is a modern digital finance platform for payments, earnings, investments, tasks, and everyday financial activity.",

  applicationName: "PayNova",

  generator: "Next.js",

  keywords: [
    "PayNova",
    "digital finance",
    "payments",
    "wallet",
    "earnings",
    "investments",
    "task wallet",
    "Nigeria fintech",
  ],

  authors: [
    {
      name: "PayNova",
    },
  ],

  creator: "PayNova",
  publisher: "PayNova",

  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  ),

  icons: {
    icon: [
      {
        url: "/icon.png",
        type: "image/png",
      },
    ],

    apple: [
      {
        url: "/apple-icon.png",
        type: "image/png",
      },
    ],
  },

  robots: {
    index: true,
    follow: true,
  },

  openGraph: {
    type: "website",
    siteName: "PayNova",
    title: "PayNova",
    description:
      "Your modern digital finance platform.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "PayNova",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "PayNova",
    description:
      "Your modern digital finance platform.",
    images: ["/og-image.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",

  // New PayNova navy design
  themeColor: "#0B1F3A",

  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}