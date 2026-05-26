import * as vscode from "vscode";
import { HASH_MODES, HashModeId } from "./generators";
import { HashService } from "./hashService";
import { HashGenWebviewProvider } from "./webviewPanel";

export function activate(context: vscode.ExtensionContext): void {
  const service = new HashService(context);

  const webviewProvider = new HashGenWebviewProvider(
    context.extensionUri,
    service
  );

  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider("hashGen.panel", webviewProvider, {
      webviewOptions: { retainContextWhenHidden: true },
    }),
    vscode.commands.registerCommand("hashGen.generate", () =>
      webviewProvider.generateCurrent()
    ),
    vscode.commands.registerCommand("hashGen.copy", () =>
      webviewProvider.copyCurrent()
    )
  );

  const register = (id: HashModeId, command: string) => {
    context.subscriptions.push(
      vscode.commands.registerCommand(command, () => service.generateAndCopy(id))
    );
  };

  context.subscriptions.push(
    vscode.commands.registerCommand("hashGen.pick", async () => {
      const picked = await vscode.window.showQuickPick(
        HASH_MODES.map((m) => ({
          label: m.label,
          description: m.description,
          modeId: m.id,
        })),
        { placeHolder: "Elige el tipo de hash o identificador" }
      );
      if (picked) {
        await service.generateAndCopy(picked.modeId);
      }
    })
  );

  register("uuidV4", "hashGen.uuidV4");
  register("uuidV7", "hashGen.uuidV7");
  register("md5", "hashGen.md5");
  register("sha1", "hashGen.sha1");
  register("sha256", "hashGen.sha256");
  register("sha512", "hashGen.sha512");
  register("hex16", "hashGen.hex16");
  register("hex32", "hashGen.hex32");
  register("base64", "hashGen.base64");
  register("nanoid", "hashGen.nanoid");
  register("apiKey", "hashGen.apiKey");
}

export function deactivate(): void {}
