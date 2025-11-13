import { iterStatements } from "../data";
import { AnthropicUsageAccumulator, inspect } from "../util";
import { factCheck, getFactCheckResult } from "./llm";

async function main() {
  const usages = new AnthropicUsageAccumulator();

  for (const statement of iterStatements("data/lina-khan.json")) {
    console.log("Processing statement:", statement.claim);

    const response = await factCheck(statement.claim);
    const check = getFactCheckResult(response);

    usages.addResponse(response);

    inspect("Fact Check", check);
    inspect("Response", response);
    console.log("\n");

    break;
  }

  console.log("\n\nSummary:");
  inspect("Total usage:", usages.usage);
}

await main();
