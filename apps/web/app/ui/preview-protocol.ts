export const PREVIEW_CONSOLE_MESSAGE = "__preview_console__";
export const PREVIEW_CONSOLE_RESET = "__preview_console_reset__";

export type ConsoleLevel = "log" | "info" | "warn" | "error" | "debug";

export const CONSOLE_LEVELS: readonly ConsoleLevel[] = [
  "log",
  "info",
  "warn",
  "error",
  "debug",
];

export type IncomingMessage =
  | {
      type: typeof PREVIEW_CONSOLE_MESSAGE;
      level: ConsoleLevel;
      args: string[];
    }
  | { type: typeof PREVIEW_CONSOLE_RESET };
