import * as vscode from "vscode";
import { HashModeId, getModeById } from "./generators";

const LAST_MODE_KEY = "hashGen.lastModeId";
const LAST_VALUE_KEY = "hashGen.lastValue";

export class HashService {
  constructor(private readonly context: vscode.ExtensionContext) {}

  getLastModeId(): HashModeId {
    return (
      this.context.globalState.get<HashModeId>(LAST_MODE_KEY) ?? "uuidV4"
    );
  }

  getLastValue(): string {
    return this.context.globalState.get<string>(LAST_VALUE_KEY) ?? "";
  }

  generate(modeId: HashModeId): string | undefined {
    const mode = getModeById(modeId);
    if (!mode) {
      return undefined;
    }
    const value = mode.generate();
    void this.context.globalState.update(LAST_MODE_KEY, modeId);
    void this.context.globalState.update(LAST_VALUE_KEY, value);
    return value;
  }

  async copy(value: string, label?: string): Promise<void> {
    if (!value.trim()) {
      vscode.window.showWarningMessage(
        "No hay hash para copiar. Genera uno primero."
      );
      return;
    }
    await vscode.env.clipboard.writeText(value);
    const msg = label
      ? `${label} copiado al portapapeles`
      : "Hash copiado al portapapeles";
    vscode.window.showInformationMessage(msg);
  }

  async generateAndCopy(modeId: HashModeId): Promise<string | undefined> {
    const mode = getModeById(modeId);
    const value = this.generate(modeId);
    if (value && mode) {
      await this.copy(value, mode.label);
    }
    return value;
  }
}
