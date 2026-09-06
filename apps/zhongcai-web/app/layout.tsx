import { GeistSans } from "geist/font/sans";
import { Toaster } from "sonner";
import { ReactNode } from "react";
import "./globals.css";
import { AuthProvider } from "lib/auth-context";
import { baseUrl } from "lib/utils";

const { SITE_NAME } = process.env;

export const metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: SITE_NAME || "众采平台",
    template: `%s | ${SITE_NAME || "众采平台"}`,
  },
  robots: {
    follow: true,
    index: true,
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN" className={GeistSans.variable}>
      <body className="bg-white text-neutral-900 selection:bg-violet-200">
        <AuthProvider>{children}</AuthProvider>
        <Toaster closeButton position="top-center" />
      </body>
    </html>
  );
}
