import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";

export const metadata: Metadata = {
  title: "ClarityOne",
  description: "Dashboard application for insights, simulation, meetings, and document management",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <div className="flex">
          <Sidebar />
          {/* Responsive main content - no margin on mobile, left margin on desktop to account for sidebar */}
          <main className="flex-1 lg:ml-64 min-h-screen">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
