export class RenderError extends Error {
  public readonly code: string;

  public constructor(code: string, message: string) {
    super(message);
    this.name = "RenderError";
    this.code = code;
  }
}
