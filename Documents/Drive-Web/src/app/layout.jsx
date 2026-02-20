import "./globals.css";
import { Providers } from "./providers";

export const metadata = {
  title: "Drive Net",
  description: "Drive Net - მართვის სკოლის პლატფორმა",
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="ka">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
