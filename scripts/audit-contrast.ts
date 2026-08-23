import { hex } from "wcag-contrast";
import { mkdirSync, writeFileSync } from "fs";
import { lightTheme } from "../shared/theme/constants/light";
import { darkTheme } from "../shared/theme/constants/dark";

type Theme = Record<string, string>;

const PAIRS: Array<[string, string, "regular" | "large"]> = [
  ["textPrimary", "surface", "regular"],
  ["textPrimary", "surfaceAlt", "regular"],
  ["textSecondary", "surface", "regular"],
  ["textMuted", "surface", "large"],
  ["textInverse", "primary", "regular"],
  ["primaryText", "primarySubtle", "regular"],
  ["accentText", "accentSubtle", "regular"],
  ["successText", "successSubtle", "regular"],
  ["warningText", "warningSubtle", "regular"],
  ["dangerText", "dangerSubtle", "regular"],
];

const MIN = { regular: 4.5, large: 3.0 };

function flatten(over: string, bg: string): string {
  // Composites an 8-digit hex (with alpha) over an opaque background.
  // Returns a 6-digit hex. If `over` has no alpha channel, returns it unchanged.
  if (over.length !== 9) return over;
  const ar = parseInt(over.slice(1, 3), 16) / 255;
  const ag = parseInt(over.slice(3, 5), 16) / 255;
  const ab = parseInt(over.slice(5, 7), 16) / 255;
  const a = parseInt(over.slice(7, 9), 16) / 255;
  const br = parseInt(bg.slice(1, 3), 16) / 255;
  const bgg = parseInt(bg.slice(3, 5), 16) / 255;
  const bb = parseInt(bg.slice(5, 7), 16) / 255;
  const r = ar * a + br * (1 - a);
  const g = ag * a + bgg * (1 - a);
  const b = ab * a + bb * (1 - a);
  const toHex = (v: number) => Math.round(v * 255).toString(16).padStart(2, "0").toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function describe(token: string, raw: string, flat: string): string {
  return raw === flat ? `\`${token}\` ${raw}` : `\`${token}\` ${raw} → ${flat}`;
}

function audit(name: string, theme: Theme): string {
  const lines = [
    `## Tema ${name}`,
    "",
    "| Texto | Fundo | Ratio | Mínimo WCAG AA | Resultado |",
    "|-------|-------|-------|----------------|-----------|",
  ];
  for (const [fg, bg, size] of PAIRS) {
    const bgFlat = flatten(theme[bg], theme.surface);
    const fgFlat = flatten(theme[fg], bgFlat);
    const ratio = hex(fgFlat, bgFlat);
    const pass = ratio >= MIN[size];
    lines.push(
      `| ${describe(fg, theme[fg], fgFlat)} | ${describe(bg, theme[bg], bgFlat)} | ${ratio.toFixed(2)} | ${MIN[size]} (${size}) | ${pass ? "PASS" : "FAIL"} |`
    );
  }
  return lines.join("\n");
}

mkdirSync("docs/rnf/RNF07", { recursive: true });
const out = [
  "# RNF07 — Relatório de Contraste WCAG 2.1 AA",
  "",
  `Gerado em: ${new Date().toISOString()}`,
  "",
  "Script: `npm run audit:contrast`",
  "",
  audit("Claro", lightTheme),
  "",
  audit("Escuro", darkTheme),
  "",
].join("\n");
writeFileSync("docs/rnf/RNF07/contrast-report.md", out);
console.log("Wrote docs/rnf/RNF07/contrast-report.md");
