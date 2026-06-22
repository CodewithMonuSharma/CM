import type { Metadata } from "next";
import { Inter } from 'next/font/google';
import "./globals.css";
import { Providers } from "./providers";
import { Toaster } from "react-hot-toast";

const inter = Inter({ subsets: ['latin'] });
export const metadata: Metadata = {
  title: "CM Grievance Intelligence Dashboard | Delhi Government",
  description: "Centralized grievance management platform for Delhi — citizens, officers, managers, and the Chief Minister's Office.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#111827',
                color: '#f1f5f9',
                border: '1px solid #1e2d45',
                borderRadius: '10px',
                fontSize: '13px',
              },
              success: { iconTheme: { primary: '#10b981', secondary: '#111827' } },
              error: { iconTheme: { primary: '#ef4444', secondary: '#111827' } },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
