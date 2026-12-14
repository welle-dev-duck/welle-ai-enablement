import { NuqsAdapter } from "nuqs/adapters/next/app";
import { BrowserNavigation } from "@/providers/browser-navigation";
import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";
import { appName } from "@/lib/app-identity";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";

const monoFont = localFont({
  src: "./fonts/geist-mono-latin.woff2",
  variable: "--font-numeric",
  display: "swap",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: appName,
  applicationName: appName,
  description: "Welle Framework — AI a napi munkában.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  return (
    <html
      lang={locale}
      className={cn(
        "h-full",
        "antialiased",

        monoFont.variable,
        "font-sans",
      )}
    >
      <body className="min-h-full flex flex-col">
        <NuqsAdapter>
          <BrowserNavigation>
            <NextIntlClientProvider>
              {children}
              <Toaster />
            </NextIntlClientProvider>
          </BrowserNavigation>
        </NuqsAdapter>
      </body>
    </html>
  );
}
