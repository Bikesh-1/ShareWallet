import type { Metadata } from "next";

import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import QueryProvider from "@/providers/QueryProvider";
import RouteTransition from "@/components/RouteTransition";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://sharewallet.live"),
  title: {
    default: "ShareWallet - Make room for better tomorrows",
    template: "%s | ShareWallet",
  },
  description:
    "Bring people together around shared savings goals. Organise contributions, follow group progress and make plans happen with ShareWallet.",
  applicationName: "ShareWallet",
  openGraph: {
    title: "ShareWallet - Make room for better tomorrows",
    description:
      "A clearer, simpler place to organise group savings and work towards shared goals.",
    siteName: "ShareWallet",
    type: "website",
    url: "https://sharewallet.live",
  },
  twitter: {
    card: "summary_large_image",
    title: "ShareWallet - Make room for better tomorrows",
    description:
      "Organise shared savings goals and keep your group moving together.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={plusJakartaSans.className}>
        <QueryProvider>
          <RouteTransition>{children}</RouteTransition>
          <Toaster position="top-right" richColors closeButton duration={3000} />
        </QueryProvider>
      </body>
    </html>
  );
}
