"use client";

import { useState } from "react";

export default function Home() {
  const [ticker, setTicker] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string>("");

  const handleDownload = (base64Data: string, filename: string) => {
    const byteCharacters = atob(base64Data);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: "application/pdf" });

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticker.trim()) return;

    setLoading(true);
    setError(null);
    setStatus("Connecting to AI agent...");

    try {
      setStatus("Generating report (this may take 1-2 minutes)...");

      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticker: ticker.trim().toUpperCase() }),
      });

      const data = await response.json();

      if (data.success && data.pdfBase64) {
        setStatus("Download starting...");
        handleDownload(data.pdfBase64, `${data.ticker}-analysis-report.pdf`);
        setStatus("Report generated successfully!");
      } else {
        setError(data.error || "Failed to generate report");
        setStatus("");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      setStatus("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-linear-to-b from-zinc-50 to-zinc-100 dark:from-zinc-900 dark:to-black">
      <main className="flex flex-col items-center gap-8 p-8 max-w-lg w-full">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-zinc-900 dark:text-white mb-2">
            Stock Report Generator
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400">
            Enter a stock ticker to generate a PDF analysis report
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 w-full max-w-md"
        >
          <input
            type="text"
            value={ticker}
            onChange={(e) => setTicker(e.target.value.toUpperCase())}
            placeholder="Enter ticker (e.g., AAPL)"
            className="px-4 py-3 rounded-lg border border-zinc-300 dark:border-zinc-700
                     bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white
                     focus:outline-none focus:ring-2 focus:ring-blue-500
                     text-center text-xl font-mono uppercase"
            maxLength={10}
            disabled={loading}
          />

          <button
            type="submit"
            disabled={loading || !ticker.trim()}
            className="px-6 py-3 rounded-lg bg-blue-600 text-white font-medium
                     hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed
                     transition-colors flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <svg
                  className="animate-spin h-5 w-5"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                Generating...
              </>
            ) : (
              "Generate PDF Report"
            )}
          </button>
        </form>

        {status && !error && (
          <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 max-w-md text-center">
            {status}
          </div>
        )}

        {error && (
          <div className="p-4 rounded-lg bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 max-w-md text-center">
            {error}
          </div>
        )}

        <div className="text-sm text-zinc-500 dark:text-zinc-500 text-center">
          <p className="mb-2">Popular tickers:</p>
          <div className="flex flex-wrap gap-2 justify-center">
            {["AAPL", "MSFT", "GOOGL", "AMZN", "TSLA", "NVDA", "META"].map(
              (t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTicker(t)}
                  className="px-3 py-1 rounded-full bg-zinc-200 dark:bg-zinc-800
                           hover:bg-zinc-300 dark:hover:bg-zinc-700
                           text-zinc-700 dark:text-zinc-300 text-xs font-mono
                           transition-colors"
                  disabled={loading}
                >
                  {t}
                </button>
              )
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
