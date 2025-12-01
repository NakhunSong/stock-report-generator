import { Mastra } from "@mastra/core";
import { stockAnalystAgent } from "./agents/stock-analyst";

export const mastra = new Mastra({
  agents: { stockAnalystAgent },
});
