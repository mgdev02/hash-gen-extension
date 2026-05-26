# Hash Gen

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![VS Code](https://img.shields.io/badge/VS%20Code-^1.85-007ACC?logo=visualstudiocode)](https://code.visualstudio.com/)
[![Cursor](https://img.shields.io/badge/Cursor-compatible-000000)](https://cursor.com/)

Extensión para **VS Code** y **Cursor** que genera identificadores y hashes aleatorios desde un panel en el Explorador, con un clic para copiar al portapapeles.

## Características

- Panel **Hash Gen** en el Explorador, separado de Esquema y Línea de tiempo
- Selector de tipo de hash y botones **Generar** / **Copiar**
- Atajos en la barra del panel y comandos en la paleta
- Generación criptográficamente aleatoria con el módulo `crypto` de Node.js

## Tipos soportados

| Tipo | Salida | Uso habitual |
|------|--------|----------------|
| UUID v4 | `xxxxxxxx-xxxx-4xxx-...` | IDs de entidades, registros |
| UUID v7 | UUID ordenable por tiempo | IDs cronológicos |
| MD5 | 32 hex | Mocks, pruebas |
| SHA-1 | 40 hex | Checksums legacy |
| SHA-256 | 64 hex | Tokens, huellas |
| SHA-512 | 128 hex | Secrets largos |
| Hex 16 bytes | 32 hex | Nonces cortos |
| Hex 32 bytes | 64 hex | Secrets en hex |
| Base64 URL-safe | ~43 caracteres | Tokens en URLs |
| Nano ID | 21 caracteres | IDs cortos URL-safe |
| API key | 32 alfanuméricos | Claves de API |

> Los hashes MD5/SHA se calculan sobre bytes aleatorios, no sobre texto que introduzcas.

## Instalación

### Desde VSIX (recomendado por ahora)

```bash
git clone https://github.com/mgdev02/hash-gen-extension.git
cd hash-gen-extension
npm install
npm run package
```

En VS Code o Cursor: **Extensions: Install from VSIX…** y selecciona `hash-gen-0.3.0.vsix`.

O con la CLI:

```bash
cursor --install-extension hash-gen-0.3.0.vsix
# o: code --install-extension hash-gen-0.3.0.vsix
```

### Desarrollo local

```bash
npm install
npm run compile
```

Abre la carpeta en VS Code/Cursor y pulsa **F5** para lanzar una ventana de extensión.

## Uso

1. Abre el panel **Explorador** (barra lateral).
2. Expande la sección **Hash Gen**.
3. Elige el tipo en el desplegable.
4. Pulsa **Generar** y luego **Copiar**.

También puedes usar la paleta de comandos (`Cmd+Shift+P` / `Ctrl+Shift+P`) y buscar **Hash Gen**.

## Estructura del proyecto

```
src/
  extension.ts      # Activación y comandos
  generators.ts     # Modos y lógica de generación
  hashService.ts    # Estado y portapapeles
  webviewPanel.ts   # UI del panel
```

## Scripts

| Comando | Descripción |
|---------|-------------|
| `npm run compile` | Compila TypeScript a `dist/` |
| `npm run watch` | Compila en modo watch |
| `npm run package` | Genera el `.vsix` |
| `npm run lint` | Verificación de tipos |

## Licencia

[MIT](LICENSE) © [mgdev02](https://github.com/mgdev02)
