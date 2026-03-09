import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StockElabed - Warehouse Management System",
  description: "Complete mobile inventory management application for industrial warehouses",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
