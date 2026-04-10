import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ScopeAI — Restoration Scope & Estimate Generator",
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
        <header className="bg-charcoal text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <a href="/" className="flex items-center gap-3">
                <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z"
                    />
                  </svg>
                </div>
                <span className="text-xl font-bold tracking-tight">
                  Scope<span className="text-amber-500">AI</span>
                </span>
              </a>
              <div className="hidden sm:flex items-center gap-6">
                <span className="text-xs text-gray-500 border-l border-gray-600 pl-4">
                  Powered by <span className="text-gray-300 font-medium">Kustom US</span> Restoration
                </span>
                <a href="/" className="text-sm font-medium text-gray-300 hover:text-white transition-colors">
                  New Job
                </a>
              </div>
            </div>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="bg-charcoal text-gray-400 text-xs py-4 text-center">
          <div>ScopeAI &mdash; Powered by Kustom US Restoration</div>
          <div className="text-gray-500 mt-1">AI-powered scope generation. Not a substitute for on-site inspection.</div>
        </footer>
      </body>
    </html>
  );
}
