import type { Metadata } from "next";
import { Noto_Sans_Devanagari } from "next/font/google";
import { translator } from "../lib/domain";
import { getLang } from "../lib/lang";
import "./style.css";
// Served with the app, so Hindi renders on devices without a Devanagari font.
const font = Noto_Sans_Devanagari({
  subsets: ["devanagari", "latin"],
  display: "swap",
  variable: "--font",
});
export const metadata: Metadata = {
  title: "अंचल साथी · सारण",
  description: "आय प्रमाणपत्र आवेदन की जाँच और स्थानीय सत्यापन",
};
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const lang = await getLang(),
    t = translator(lang);
  return (
    <html lang={lang} className={font.variable}>
      <body>
        {children}
        <footer>
          {t("अंचल साथी · सारण", "Anchal Saathi · Saran")}{" "}
          <span>
            {t("अभ्यास संस्करण · काल्पनिक आवेदन", "Demo · fictional applications")}
          </span>
        </footer>
      </body>
    </html>
  );
}
