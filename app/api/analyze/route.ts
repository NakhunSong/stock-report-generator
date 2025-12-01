import { mastra } from "@/mastra";
import { NextResponse } from "next/server";

export const maxDuration = 300; // 5 minutes timeout for Vercel

export async function POST(req: Request) {
  try {
    const { ticker } = await req.json();

    if (!ticker || typeof ticker !== "string") {
      return NextResponse.json(
        { error: "Ticker symbol is required" },
        { status: 400 }
      );
    }

    const agent = mastra.getAgent("stockAnalystAgent");

    const result = await agent.generate(
      `Generate a stock analysis PDF report for ticker: ${ticker}`
    );

    // Extract tool results from payload
    const toolResults = result.toolResults;

    if (toolResults && toolResults.length > 0) {
      const firstResult = toolResults[0];
      const reportResult = firstResult.payload.result as {
        success: boolean;
        pdfBase64?: string;
        error?: string;
        ticker: string;
      };

      if (reportResult.success && reportResult.pdfBase64) {
        return NextResponse.json({
          success: true,
          pdfBase64: reportResult.pdfBase64,
          ticker: reportResult.ticker,
          message: result.text,
        });
      } else {
        return NextResponse.json(
          {
            success: false,
            error: reportResult.error || "Failed to generate report",
            ticker: reportResult.ticker,
          },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ error: "No report generated" }, { status: 500 });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}
