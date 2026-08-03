export interface Logger {
  info(message: string, context?: Record<string, string | number | boolean>): void;
  error(message: string, context?: Record<string, string | number | boolean>): void;
}

export class JsonConsoleLogger implements Logger {
  public info(message: string, context: Record<string, string | number | boolean> = {}): void {
    console.log(JSON.stringify({ level: "info", message, ...context }));
  }

  public error(message: string, context: Record<string, string | number | boolean> = {}): void {
    console.error(JSON.stringify({ level: "error", message, ...context }));
  }
}
