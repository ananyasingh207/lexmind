import type { Metadata } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/ui/Toast";

export const metadata: Metadata = {
  title: "LexMind — Legal Workflow & AI Chamber Management",
  description:
    "AI-assisted legal workflow management prototype for solo advocates and small law firms in India.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-[#F7F9FC] text-[#0F1B33]">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
