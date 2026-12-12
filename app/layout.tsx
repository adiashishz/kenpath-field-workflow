import type { Metadata } from "next";
import "./style.css";
export const metadata: Metadata = {
  title: "अंचल साथी · सारण",
  description: "आय प्रमाणपत्र आवेदन की जाँच और स्थानीय सत्यापन",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hi">
      <body>
        {children}
        <footer>
          अंचल साथी · सारण{" "}
          <span>
            अभ्यास संस्करण · काल्पनिक आवेदन (Demo · fictional applications)
          </span>
        </footer>
      </body>
    </html>
  );
}
