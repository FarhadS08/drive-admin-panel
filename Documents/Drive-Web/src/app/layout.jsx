import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";

export const metadata = {
  title: "Drive Net",
  description: "Drive Net login"
};

export default function RootLayout({ children }) {
  return (
    <html lang="ka">
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
