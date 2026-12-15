import { getLocale } from "next-intl/server";
import "../site-frame.css";
import "./landing.css";

export const viewport = { themeColor: "#f3f6fa" };

export default async function LandingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang={await getLocale()}>
      <head>
        {["albert", "instrument"].map((font) => (
          <link
            key={font}
            rel="preload"
            href={"/assets/" + font + ".ttf"}
            as="font"
            type="font/ttf"
            crossOrigin="anonymous"
          />
        ))}
      </head>
      <body>{children}</body>
    </html>
  );
}
