import * as vscode from "vscode";
import { HASH_MODES, HashModeId } from "./generators";
import { HashService } from "./hashService";

type WebviewInMessage =
  | { type: "ready" }
  | { type: "generate"; modeId: HashModeId }
  | { type: "copy"; value: string };

export class HashGenWebviewProvider implements vscode.WebviewViewProvider {
  private view?: vscode.WebviewView;

  constructor(
    private readonly extensionUri: vscode.Uri,
    private readonly service: HashService
  ) {}

  resolveWebviewView(
    webviewView: vscode.WebviewView,
    _context: vscode.WebviewViewResolveContext,
    _token: vscode.CancellationToken
  ): void {
    this.view = webviewView;

    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: [this.extensionUri],
    };

    webviewView.webview.html = this.getHtml(webviewView.webview);

    webviewView.webview.onDidReceiveMessage(async (msg: WebviewInMessage) => {
      switch (msg.type) {
        case "ready":
          this.postState();
          break;
        case "generate": {
          const value = this.service.generate(msg.modeId);
          this.postState(value);
          break;
        }
        case "copy":
          await this.service.copy(msg.value);
          webviewView.webview.postMessage({ type: "copied" });
          break;
      }
    });

    webviewView.onDidChangeVisibility(() => {
      if (webviewView.visible) {
        this.postState();
      }
    });
  }

  generateCurrent(): void {
    const value = this.service.generate(this.service.getLastModeId());
    this.postState(value);
  }

  copyCurrent(): void {
    void this.service.copy(this.service.getLastValue());
    this.view?.webview.postMessage({ type: "copied" });
  }

  private postState(value?: string): void {
    if (!this.view?.visible) {
      return;
    }
    const resolved = value ?? this.service.getLastValue();
    this.view.webview.postMessage({
      type: "state",
      modeId: this.service.getLastModeId(),
      value: resolved,
      modes: HASH_MODES.map((m) => ({
        id: m.id,
        label: m.label,
        description: m.description,
      })),
    });
  }

  private getHtml(webview: vscode.Webview): string {
    const nonce = getNonce();

    return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}';" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 12px;
      font-family: var(--vscode-font-family);
      font-size: var(--vscode-font-size);
      color: var(--vscode-foreground);
      background: var(--vscode-sideBar-background);
    }
    label {
      display: block;
      margin-bottom: 6px;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      opacity: 0.85;
    }
    select, textarea {
      width: 100%;
      border: 1px solid var(--vscode-input-border, transparent);
      background: var(--vscode-input-background);
      color: var(--vscode-input-foreground);
      border-radius: 4px;
      font-family: var(--vscode-editor-font-family);
      font-size: var(--vscode-editor-font-size);
    }
    select {
      padding: 6px 8px;
      margin-bottom: 12px;
      cursor: pointer;
    }
    textarea {
      min-height: 72px;
      padding: 8px;
      resize: vertical;
      margin-bottom: 12px;
      word-break: break-all;
    }
    .actions {
      display: flex;
      gap: 8px;
    }
    button {
      flex: 1;
      padding: 8px 12px;
      border: none;
      border-radius: 4px;
      font-size: var(--vscode-font-size);
      font-family: var(--vscode-font-family);
      cursor: pointer;
    }
    #generate {
      background: var(--vscode-button-background);
      color: var(--vscode-button-foreground);
    }
    #generate:hover { background: var(--vscode-button-hoverBackground); }
    #copy {
      background: var(--vscode-button-secondaryBackground);
      color: var(--vscode-button-secondaryForeground);
    }
    #copy:hover:not(:disabled) { background: var(--vscode-button-secondaryHoverBackground); }
    #copy:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }
    .hint {
      margin-top: 10px;
      font-size: 11px;
      opacity: 0.65;
      line-height: 1.4;
    }
  </style>
</head>
<body>
  <label for="mode">Tipo de hash</label>
  <select id="mode" aria-label="Tipo de hash"></select>

  <label for="output">Resultado</label>
  <textarea id="output" readonly placeholder="Pulsa Generar…" aria-label="Hash generado"></textarea>

  <div class="actions">
    <button id="generate" type="button">Generar</button>
    <button id="copy" type="button" disabled>Copiar</button>
  </div>
  <p class="hint">Genera un valor aleatorio del tipo elegido. Usa Copiar para llevarlo al portapapeles.</p>

  <script nonce="${nonce}">
    const vscode = acquireVsCodeApi();
    const modeEl = document.getElementById('mode');
    const outputEl = document.getElementById('output');
    const generateBtn = document.getElementById('generate');
    const copyBtn = document.getElementById('copy');

    function setCopyEnabled() {
      copyBtn.disabled = !outputEl.value.trim();
    }

    function fillModes(modes, selectedId) {
      modeEl.innerHTML = '';
      for (const m of modes) {
        const opt = document.createElement('option');
        opt.value = m.id;
        opt.textContent = m.label;
        opt.title = m.description;
        if (m.id === selectedId) opt.selected = true;
        modeEl.appendChild(opt);
      }
    }

    window.addEventListener('message', (e) => {
      const msg = e.data;
      if (msg.type === 'state') {
        fillModes(msg.modes, msg.modeId);
        outputEl.value = msg.value || '';
        setCopyEnabled();
      }
      if (msg.type === 'copied') {
        copyBtn.textContent = '¡Copiado!';
        setTimeout(() => { copyBtn.textContent = 'Copiar'; }, 1200);
      }
    });

    generateBtn.addEventListener('click', () => {
      vscode.postMessage({ type: 'generate', modeId: modeEl.value });
    });

    copyBtn.addEventListener('click', () => {
      vscode.postMessage({ type: 'copy', value: outputEl.value });
    });

    outputEl.addEventListener('input', setCopyEnabled);
    vscode.postMessage({ type: 'ready' });
  </script>
</body>
</html>`;
  }
}

function getNonce(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let text = "";
  for (let i = 0; i < 32; i++) {
    text += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return text;
}
