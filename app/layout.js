// src/app/layout.js
import "./globals.css";
import { SupabaseProvider } from "./supabase-provider";

export const metadata = {
  title: "Amrit Dairy Management",
  description: "Dashboard for Amrit Dairy Farm",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {/* This provider now wraps every page in your application */}
        <SupabaseProvider>{children}</SupabaseProvider>
      </body>
    </html>
  );
}