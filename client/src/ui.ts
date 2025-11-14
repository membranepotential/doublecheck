import blessed from "blessed";
import chalk from "chalk";
import { POLL_INTERVALS } from "./constants.js";
import type { FactualStatus } from "./types.js";

export class DoubleCheckUI {
  private screen: blessed.Widgets.Screen;
  private captionsBox: blessed.Widgets.Log;
  private statementsBox: blessed.Widgets.Log;
  private statusBox: blessed.Widgets.BoxElement;
  private renderInterval: NodeJS.Timeout;
  private statementLines: Map<string, number> = new Map(); // Track line numbers for each statement
  private onExitCallback?: () => void;

  constructor(onExitCallback?: () => void) {
    this.onExitCallback = onExitCallback;

    // Create screen
    this.screen = blessed.screen({
      smartCSR: true,
      title: "DoubleCheck Client",
      forceUnicode: true,
      fullUnicode: true,
      dockBorders: true,
      ignoreLocked: ["C-c"],
    });

    // Status
    this.statusBox = blessed.box({
      top: 0,
      left: 0,
      width: "100%",
      height: 3,
      content: "",
      border: {
        type: "line",
      },
      style: {
        border: {
          fg: "yellow",
        },
      },
    });

    // Captions box (top half)
    this.captionsBox = blessed.log({
      top: 3,
      left: 0,
      width: "100%",
      height: "50%-1",
      label: chalk.bold(" 💬 Captions "),
      border: {
        type: "line",
      },
      style: {
        border: {
          fg: "green",
        },
      },
      scrollable: true,
      alwaysScroll: true,
      scrollbar: {
        ch: " ",
        style: {
          bg: "blue",
        },
      },
      mouse: true,
      keys: true,
    });

    // Statements box (bottom half)
    this.statementsBox = blessed.log({
      top: "50%+2",
      left: 0,
      width: "100%",
      height: "50%-2",
      label: chalk.bold(" 📋 Statements "),
      border: {
        type: "line",
      },
      style: {
        border: {
          fg: "magenta",
        },
      },
      scrollable: true,
      alwaysScroll: true,
      scrollbar: {
        ch: " ",
        style: {
          bg: "blue",
        },
      },
      mouse: true,
      keys: true,
      tags: true,
    });

    // Append to screen
    this.screen.append(this.statusBox);
    this.screen.append(this.captionsBox);
    this.screen.append(this.statementsBox);

    // Quit on Escape, q, or Control-C
    this.screen.key(["escape", "q", "C-c"], () => {
      if (this.onExitCallback) {
        this.onExitCallback();
      }
      this.destroy();
      process.exit(0);
    });

    // Auto-render to avoid blocking
    this.renderInterval = setInterval(() => {
      this.screen.render();
    }, POLL_INTERVALS.UI_RENDER);

    // Initial render
    this.screen.render();
  }

  setStatus(
    status: string,
    color: "green" | "yellow" | "red" | "cyan" = "yellow",
  ) {
    const colorFn = chalk[color];
    this.statusBox.setContent(colorFn(status));
    // Don't render here, let interval handle it
  }

  addCaption(text: string) {
    this.captionsBox.log(chalk.white(text));
    // Don't render here, let interval handle it
  }

  addStatement(id: string, topic: string, claim: string) {
    const line = `${chalk.gray(`[${id}]`)} ${chalk.bold(topic)} - ${claim}`;
    this.statementsBox.log(line);

    // Track the line number where we added the status
    const currentLineCount = this.statementsBox.getLines().length;
    this.statementLines.set(id, currentLineCount);

    this.statementsBox.log(chalk.yellow("   ⏳ Processing..."));
    // Don't render here, let interval handle it
  }

  updateStatementCheck(id: string, factual: FactualStatus) {
    const icon =
      factual === "confirmed" ? "✅" : factual === "refuted" ? "❌" : "❓";
    const color =
      factual === "confirmed"
        ? chalk.green
        : factual === "refuted"
          ? chalk.red
          : chalk.yellow;

    const statusLine = color(`   ${icon} ${factual.toUpperCase()}`);

    // Get the line number for this statement's status
    const lineNum = this.statementLines.get(id);

    if (lineNum !== undefined) {
      // Update the line in place
      const lines = this.statementsBox.getLines();
      if (lineNum < lines.length) {
        // Replace the processing line with the result
        this.statementsBox.setLine(lineNum, statusLine);
      } else {
        // Fallback: just append
        this.statementsBox.log(statusLine);
      }
    } else {
      // Fallback: just append
      this.statementsBox.log(statusLine);
    }
    // Don't render here, let interval handle it
  }

  destroy() {
    clearInterval(this.renderInterval);
    this.screen.destroy();
  }
}
