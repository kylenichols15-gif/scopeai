import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KoverageAI — Restoration Scope & Estimate Generator",
  description:
    "Upload a walkthrough video. Get an insurance-defensible scope of work, cost estimate, job plan, and documentation package.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <header className="bg-kustom-black text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <a href="/" className="flex items-center gap-3">
                <div className="w-9 h-9 bg-kustom-red rounded-lg flex items-center justify-center">
                  <span className="text-white font-extrabold text-xl italic tracking-tighter" style={{ fontFamily: "Georgia, serif" }}>K</span>
                </div>
                <span className="text-xl font-bold tracking-tight">
                  Koverage<span className="text-kustom-red">AI</span>
                </span>
              </a>
              <div className="hidden sm:flex items-center gap-6">
                <span className="text-xs text-gray-500 border-l border-gray-700 pl-4">
                  Powered by <span className="text-gray-300 font-medium">Kustom US</span>
                </span>
                <a href="/" className="text-sm font-medium text-gray-300 hover:text-white transition-colors">
                  New Job
                </a>
              </div>
            </div>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="bg-kustom-black text-gray-400 text-xs py-4 text-center">
          <div>KoverageAI &mdash; Powered by Kustom US</div>
          <div className="text-gray-600 mt-1">AI-powered scope generation. Not a substitute for on-site inspection.</div>
        </footer>
      </body>
    </html>
  );
}
