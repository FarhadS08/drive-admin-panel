import "./globals.css";

export const metadata = {
  title: "Drive Net",
  description: "Drive Net login"
};

export default function RootLayout({ children }) {
  return (
    <html lang="ka">
      <body>{children}</body>
    </html>
  );
}
