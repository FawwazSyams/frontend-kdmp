import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeProvider";
import { AuthProvider } from "@/context/AuthContext";
import { EchoProvider } from "@/context/EchoContext";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata = {
  title: "Sistem Informasi Koperasi Desa Merah Putih",
  description: "Aplikasi pengelola koperasi dengan Laravel dan Next.js",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning className="min-h-full flex flex-col font-sans transition-colors duration-300 dark:bg-slate-900 bg-gradient-to-br from-[#f6f9ff] to-[#f1f5fb] text-slate-800 dark:text-slate-200">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          <EchoProvider>
            <AuthProvider>
              {children}
            </AuthProvider>
          </EchoProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
