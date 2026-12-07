# Como consultar as docs e ferramentas de IA para LightningJS

Levantamento de 07/12/2026.

## 1. Context7 (MCP já conectado: `claude_ai_Context7`)

| ID | Conteúdo |
|---|---|
| `/lightning-js/blits` | Docs + exemplos do Blits (repo oficial, ~760 trechos). **Usar primeiro.** |
| `/websites/deepwiki_lightning-js_blits` | Wiki gerada pelo DeepWiki (arquitetura interna; menos confiável que a oficial) |
| `/lightning-js/msdf-generator` | Gerador de fontes SDF/MSDF do Lightning 3 |
| `/rdkcentral/lightning` | **Lightning 2** (antigo) — não usar para Blits |

Não há no Context7 (12/2026): Lightning 3 Renderer, SolidTV.

Uso: `query-docs` com `libraryId: "/lightning-js/blits"` e uma pergunta por assunto (ex.: "router hooks", "focus and key handling").
Versão: passe `version` igual à do `package.json` do projeto.
Também existe um `llms.txt` gerado pelo Context7 (~49 KB): https://context7.com/lightning-js/blits/llms.txt

## 2. GitHub CLI (`gh`, já autenticado nesta máquina)

```bash
# Ler um arquivo de doc do Blits
gh api repos/lightning-js/blits/contents/docs/router/basics.md --jq .content | base64 -d

# Listar todos os .md da doc
gh api "repos/lightning-js/blits/git/trees/HEAD?recursive=1" --jq '.tree[].path|select(startswith("docs/") and endswith(".md"))'

# Versão atual do Blits no repo
gh api repos/lightning-js/blits/contents/package.json --jq .content | base64 -d | grep '"version"'

# Procurar código de exemplo (limite: 10 buscas de código por minuto)
gh search code "Blits.Component" --limit 20
```

Alternativa sem `gh`: `curl -s https://raw.githubusercontent.com/lightning-js/blits/master/docs/<caminho>.md`

## 3. npm

```bash
npm view @lightningjs/blits version
npm view @lightningjs/renderer version
```
Preferir `npm view`/GitHub a resumos de busca na web para versões (a busca web já trouxe versão desatualizada).

## 4. O que existe de IA / agentes para LightningJS

**Não existe** (verificado em 12/2026): MCP server para LightningJS/Blits (registro oficial de MCP, npm, GitHub; Glama e Smithery só por busca web), skills `SKILL.md` (skills.sh, GitHub), `.cursorrules`, `llms.txt` oficial (404 em lightningjs.io, solidtv.dev, lightningtv.dev).
Resultados com "Lightning" em registros de MCP/skills são de outros produtos (Bitcoin Lightning Network, Lightning AI, LightningChart JS, Salesforce Lightning).

**Existe e serve de modelo:**

| Arquivo | Onde | Observação |
|---|---|---|
| `AGENTS.md` | `lightning-js/blits` | Oficial; regras para desenvolver **o framework** (desempenho, sem `forEach`, sem classes) |
| `CLAUDE.md` | `solid-tv/solid` | Bom modelo de estrutura (o quê é, comandos, arquitetura), mas é SolidTV |
| `.github/copilot-instructions.md` | `froma-dev/followme` | App Blits real; descreve componentes, templates, props `as const` |
| `CLAUDE.md` | `plexinc/react-lightning` | React sobre Lightning 3 |

**Ferramentas de editor:** extensão VS Code "Lightning Blits" (`lightningjs.lightning-blits`, v1.6.0): realce de templates, autocompletar, IntelliSense.

## 5. Reavaliar no futuro

Para ver se surgiu algo novo:
```bash
gh api "repos/lightning-js/blits/git/trees/HEAD?recursive=1" --jq '.tree[].path' | grep -iE "agents|claude|llms|skill|mcp"
curl -s -o /dev/null -w "%{http_code}\n" https://lightningjs.io/llms.txt
curl -s "https://registry.modelcontextprotocol.io/v0/servers?search=blits"
npm view @lightningjs/eslint-plugin-blits version
```
