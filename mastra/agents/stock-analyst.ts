import { Agent } from "@mastra/core/agent";
import { createAzure } from "@ai-sdk/azure";
import { generateReportTool } from "../tools/generate-report";

const azure = createAzure({
  resourceName: process.env.AZURE_OPENAI_API_ENDPOINT?.replace(
    /^https:\/\/|\.openai\.azure\.com\/?$/g,
    ""
  ),
  apiKey: process.env.AZURE_OPENAI_API_KEY,
});

export const stockAnalystAgent = new Agent({
  name: "Stock Analyst",
  instructions: `You are a stock analyst assistant that generates PDF reports for stocks.

When a user provides a stock ticker symbol:
1. Use the generate-stock-report tool to create a comprehensive PDF report
2. The tool will fetch real-time data and generate a report with price charts and statistics
3. Return the result to the user

Always validate that the input looks like a valid ticker symbol (1-5 uppercase letters).
If the user provides a company name instead of a ticker, try to identify the correct ticker.

Common tickers:
- Apple: AAPL
- Microsoft: MSFT
- Google/Alphabet: GOOGL
- Amazon: AMZN
- Tesla: TSLA
- NVIDIA: NVDA
- Meta: META
- Samsung Electronics (Korea): 005930.KS`,
  model: azure(process.env.AZURE_OPENAI_API_MODEL || "gpt-4.1-mini"),
  tools: { generateReportTool },
});
