import type { RenderInput } from "../domain/RenderInput.js";
import type { RenderResult } from "../domain/RenderResult.js";

export interface RenderEngine {
  render(input: RenderInput, outputPath: string): Promise<RenderResult>;
}
