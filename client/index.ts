#!/usr/bin/env node
import { readFile } from "fs/promises";
import { resolve } from "path";
import { program } from "commander";
import { DoubleCheckClient } from "./src/client.js";
import { DoubleCheckUI } from "./src/ui.js";
import { SPEED } from "./src/constants.js";

program
  .name("doublecheck-client")
  .description("Live fact-checking client for DoubleCheck")
  .version("1.0.0")
  .argument("<audio-file>", "Path to audio file to process")
  .argument(
    "[output-file]",
    "Path to output JSON file (auto-generated if not provided)",
  )
  .option("-s, --speed <number>", "Streaming speed multiplier (0.1-10)", "1.0")
  .option(
    "--email <email>",
    "Authentication email (or set EMAIL env var)",
    process.env.EMAIL,
  )
  .option(
    "--password <password>",
    "Authentication password (or set PASSWORD env var)",
    process.env.PASSWORD,
  )
  .option("--no-ui", "Disable terminal UI (use simple console output)");

program.parse();

const options = program.opts();
const [audioFilePath, outputPath] = program.args;

const main = async () => {
  const speed = parseFloat(options.speed);

  // Validate speed
  if (speed < SPEED.MIN || speed > SPEED.MAX) {
    console.error(`❌ Speed must be between ${SPEED.MIN} and ${SPEED.MAX}`);
    process.exit(1);
  }

  // Validate credentials
  if (!options.email || !options.password) {
    console.error("❌ Email and password are required");
    console.error(
      "   Set them via --email/--password options or EMAIL/PASSWORD environment variables",
    );
    process.exit(1);
  }

  // Check if file exists
  try {
    await readFile(audioFilePath);
  } catch (error) {
    console.error(`❌ Audio file not found: ${audioFilePath}`);
    process.exit(1);
  }

  let client: DoubleCheckClient | null = null;

  // Global cleanup handler
  const cleanup = () => {
    if (client) {
      client.cleanup();
    }
  };

  // Create UI with cleanup callback
  const ui = options.ui !== false ? new DoubleCheckUI(cleanup) : undefined;

  // Register cleanup on exit signals
  process.on("SIGINT", () => {
    cleanup();
    if (ui) {
      ui.destroy();
    }
    process.exit(0);
  });

  process.on("SIGTERM", () => {
    cleanup();
    if (ui) {
      ui.destroy();
    }
    process.exit(0);
  });

  try {
    client = new DoubleCheckClient(ui);

    await client.authenticate(options.email, options.password);
    await client.run(audioFilePath, outputPath, speed);

    // Keep UI open if in UI mode
    if (ui) {
      ui.setStatus("✅ Complete! Press Escape, q, or Ctrl-C to exit.", "green");
      // Wait for user to exit manually
      await new Promise(() => {}); // Never resolves, user must exit
    }
  } catch (error) {
    if (ui) {
      ui.setStatus(`❌ Error: ${error}`, "red");
      // Keep UI open to show error
      await new Promise((resolve) => setTimeout(resolve, 5000));
      ui.destroy();
    }
    console.error("Fatal error:", error);
    process.exit(1);
  }
};

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
