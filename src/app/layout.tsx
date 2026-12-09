import type { Metadata } from "next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";

const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "https://rent-or-buy.homes");

export const metadata: Metadata = {
  metadataBase: new URL(rawSiteUrl),
  title: {
    default: "买房还是租房计算器（中国及成都版）| rent-or-buy.homes",
    template: "%s | 买房还是租房计算器",
  },
  description:
    "基于中国房贷利率（LPR/公积金/等额本息与等额本金）、契税、满五唯一免税及成都与主要城市参考数据，对比买房与租房长期净资产。",
  applicationName: "买房还是租房计算器",
  keywords: [
    "买房还是租房计算器",
    "成都买房租房对比",
    "租售比计算器",
    "房贷计算器",
    "等额本息",
    "等额本金",
    "成都房价",
    "财务规划",
  ],
  openGraph: {
    type: "website",
    siteName: "买房还是租房计算器（中国版）",
    title: "买房还是租房计算器（中国及成都版）",
    description: "一键对比成都及国内主要城市买房与租房投资在 10–40 年后的真实净资产差异。",
    images: [
      {
        url: "/title3.png",
        alt: "买房还是租房计算器预览",
      },
    ],
    locale: "zh_CN",
  },
  twitter: {
    card: "summary_large_image",
    title: "买房还是租房计算器（中国及成都版）",
    description: "基于中国与成都房产市场数据，算清 10–40 年后买房还是租房让你更富有。",
    images: ["/title3.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
    apple: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.2.0/css/all.min.css"
        />
      </head>
      <body>
        {children}
        <SpeedInsights />
      </body>
    </html>
  );
}
