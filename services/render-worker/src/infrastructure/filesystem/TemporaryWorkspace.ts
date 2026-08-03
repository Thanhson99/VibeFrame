import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";

export class TemporaryWorkspace {
  public readonly path: string;

  private constructor(path: string) {
    this.path = path;
  }

  public static async create(renderJobId: string): Promise<TemporaryWorkspace> {
    const safeId = renderJobId.replace(/[^a-zA-Z0-9-]/g, "");
    const path = await mkdtemp(join(tmpdir(), `frameflow-${safeId}-`));
    return new TemporaryWorkspace(path);
  }

  public async cleanup(): Promise<void> {
    await rm(this.path, { recursive: true, force: true });
  }
}
