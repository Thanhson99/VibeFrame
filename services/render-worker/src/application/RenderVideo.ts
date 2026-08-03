import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import type { RenderInput } from "../domain/RenderInput.js";
import type { RenderResult } from "../domain/RenderResult.js";
import { TemporaryWorkspace } from "../infrastructure/filesystem/TemporaryWorkspace.js";
import type { Logger } from "../logging/Logger.js";
import type { RenderEngine } from "../engines/RenderEngine.js";

export class RenderVideo {
  public constructor(
    private readonly engine: RenderEngine,
    private readonly logger: Logger
  ) {}

  public async execute(input: RenderInput, outputPath: string): Promise<RenderResult> {
    const workspace = await TemporaryWorkspace.create(input.renderJobId);
    this.logger.info("render workspace created", { renderJobId: input.renderJobId, workspace: workspace.path });

    try {
      await mkdir(dirname(outputPath), { recursive: true });
      const result = await this.engine.render(input, outputPath);
      this.logger.info("render completed", { renderJobId: input.renderJobId, outputPath: result.outputPath });
      return result;
    } finally {
      await workspace.cleanup();
      this.logger.info("render workspace cleaned", { renderJobId: input.renderJobId });
    }
  }
}
