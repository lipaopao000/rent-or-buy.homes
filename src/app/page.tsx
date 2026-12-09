import CalculatorClient from "./CalculatorClient";

export default function HomePage() {
  const webApplicationSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "买房还是租房计算器（中国及成都版）",
    applicationCategory: "FinanceApplication",
    operatingSystem: "Web",
    inLanguage: ["zh-CN", "en"],
    description:
      "面向中国购房者的买房 vs 租房长期净资产对比计算器，内置成都全市及 7 大主城区、北京、上海、深圳、广州、杭州、重庆等城市预设。",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "CNY",
    },
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "计算器如何公平比较买房和租房？",
        acceptedAnswer: {
          "@type": "Answer",
          text: "采用相同现金投入原则：逐年对比买房与租房现金流支出，将支出更低一方省下的差额自动投入理财或指数资产，确保两条路径总投入完全一致。",
        },
      },
      {
        "@type": "Question",
        name: "是否适配中国房贷与税费规则？",
        acceptedAnswer: {
          "@type": "Answer",
          text: "是的，支持等额本息与等额本金、公积金/首套/二套房贷利率预设、契税与中介费、年度物业费、房产税（默认0%）及满五唯一免个税设置。",
        },
      },
      {
        "@type": "Question",
        name: "包含哪些成都和国内城市数据？",
        acceptedAnswer: {
          "@type": "Answer",
          text: "内置成都全市均值及高新区、锦江区、天府新区、武侯区、青羊区、成华区、金牛区 7 大主城区，以及北京、上海、深圳、广州、杭州、重庆、南京、武汉、西安。",
        },
      },
    ],
  };

  return (
    <>
      <CalculatorClient />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webApplicationSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
    </>
  );
}
