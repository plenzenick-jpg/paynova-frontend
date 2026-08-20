import type { Metadata } from "next";
import "./globals.css";
import { PWAInstallProvider } from "@/components/pwa/PWAInstallProvider";
import PWARegistration from "@/components/PWARegistration";
export const metadata: Metadata = {
  title: {
    default: "PayNova",
    template: "%s | PayNova",
  },
  description:
    "PayNova — your modern digital finance platform.",
  applicationName: "PayNova",
  appleWebApp: {
    capable: true,
    title: "PayNova",
    statusBarStyle: "default",
  },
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
    <html lang="en">
      <body>
        <PWAInstallProvider>
        <PWARegistration />
        {children}
        </PWAInstallProvider>
        </body>
    </html>
  );
}