import chalk from "chalk";
import type { LogContext, LogLevel } from "../types/types.js";

const levelWeight: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  success: 20,
  warn: 30,
  error: 40,
};

const configuredLevel =
  (process.env.LOG_LEVEL?.toLowerCase() as LogLevel | undefined) ?? "info";

const minimumLevel = levelWeight[configuredLevel] ? configuredLevel : "info";

const jsonOutput =
  process.env.LOG_FORMAT === "json" || process.env.NODE_ENV === "production";

const sensitiveKeys = new Set([
  "authorization",
  "apikey",
  "api_key",
  "access_token",
  "token",
  "secret",
  "password",
  "private_key",
  "google_service_account_json",
  "whatsapp_token",
  "supabase_service_key",
  "anthropic_api_key",
  "wa_phone",
  "phone",
  "phonenumber",
  "recipient",
  "customerphone",
  "customername",
  "name",
  "text",
  "content",
  "message",
  "body",
  "payload",
  "params",
]);

function redact(value: unknown, key?: string, depth = 0): unknown {
  if (depth > 5) return "[TRUNCATED]";

  if (key && sensitiveKeys.has(key.toLowerCase())) {
    return "[REDACTED]";
  }

  if (value instanceof Error) {
    return {
      name: value.name,
      message: value.message.slice(0, 500),
    };
  }

  if (Array.isArray(value)) {
    return value.map((item) => redact(item, undefined, depth + 1));
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([childKey, childValue]) => [
        childKey,
        redact(childValue, childKey, depth + 1),
      ]),
    );
  }

  if (typeof value === "string") {
    return value.length > 500 ? `${value.slice(0, 500)}…` : value;
  }

  return value;
}

function shouldLog(level: LogLevel): boolean {
  return levelWeight[level] >= levelWeight[minimumLevel];
}

function write(level: LogLevel, message: string, context?: LogContext): void {
  if (!shouldLog(level)) return;

  const timestamp = new Date().toISOString();
  const safeContext = context ? redact(context) : undefined;

  if (jsonOutput) {
    const entry = {
      timestamp,
      level: level === "success" ? "info" : level,
      message,
      ...(safeContext ? { context: safeContext } : {}),
    };

    const output = JSON.stringify(entry);
    if (level === "error") console.error(output);
    else console.log(output);
    return;
  }

  const prefix: Record<LogLevel, string> = {
    debug: chalk.magenta("[DEBUG]"),
    info: chalk.blueBright("[INFO]"),
    success: chalk.green("[SUCCESS]"),
    warn: chalk.yellow("[WARN]"),
    error: chalk.red("[ERROR]"),
  };

  const output = `${chalk.gray(timestamp)} ${prefix[level]} ${message}`;

  if (level === "error") {
    console.error(output, safeContext ?? "");
  } else {
    console.log(output, safeContext ?? "");
  }
}

export const logger = {
  debug: (message: string, context?: LogContext) =>
    write("debug", message, context),

  info: (message: string, context?: LogContext) =>
    write("info", message, context),

  success: (message: string, context?: LogContext) =>
    write("success", message, context),

  warn: (message: string, context?: LogContext) =>
    write("warn", message, context),

  error: (message: string, context?: LogContext) =>
    write("error", message, context),
};
