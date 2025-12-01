import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { Sandbox } from "@e2b/code-interpreter";
import { getPythonCode } from "@/lib/python-code";

export const generateReportTool = createTool({
  id: "generate-stock-report",
  description: `Generates a PDF stock analysis report for a given ticker symbol.
    The report includes a 1-year price chart, key statistics like current price,
    market cap, P/E ratio, 52-week high/low, and 1-year price change.
    Returns a base64-encoded PDF.`,
  inputSchema: z.object({
    ticker: z
      .string()
      .describe("Stock ticker symbol (e.g., AAPL, MSFT, GOOGL)"),
  }),
  outputSchema: z.object({
    success: z.boolean(),
    pdfBase64: z.string().optional(),
    error: z.string().optional(),
    ticker: z.string(),
  }),
  execute: async ({ context }) => {
    const { ticker } = context;

    let sandbox: Sandbox | null = null;

    try {
      // Create E2B sandbox
      sandbox = await Sandbox.create({
        timeoutMs: 300000, // 5 minutes
      });

      // Install required packages
      await sandbox.runCode(`
import subprocess
subprocess.run(['pip', 'install', '-q', 'yfinance', 'matplotlib', 'fpdf2'],
              capture_output=True, check=True)
print("Packages installed successfully")
      `);

      // Run the report generation code
      const pythonCode = getPythonCode(ticker);
      const execution = await sandbox.runCode(pythonCode);

      // Extract base64 PDF from output
      const stdout = execution.logs.stdout.join("");
      const stderr = execution.logs.stderr.join("");

      const match = stdout.match(/PDF_BASE64_START(.+)PDF_BASE64_END/);

      if (match && match[1]) {
        return {
          success: true,
          pdfBase64: match[1],
          ticker: ticker.toUpperCase(),
        };
      } else {
        return {
          success: false,
          error: stderr || "Failed to generate PDF - no output received",
          ticker: ticker.toUpperCase(),
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error occurred",
        ticker: ticker.toUpperCase(),
      };
    } finally {
      if (sandbox) {
        await sandbox.kill();
      }
    }
  },
});
