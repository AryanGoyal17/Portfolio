// Generates src/styles/tokens.css from docs/design-system/tokens.json.
// No dependencies. Run with `npm run tokens` (also runs before dev and build).

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const tokensPath = resolve(root, 'docs/design-system/tokens.json');
const claudePath = resolve(root, 'CLAUDE.md');
const outPath = resolve(root, 'src/styles/tokens.css');

function fail(message) {
  console.error(`build-tokens: ${message}`);
  process.exit(1);
}

function readText(path) {
  try {
    return readFileSync(path, 'utf8');
  } catch (error) {
    return fail(`cannot read ${path} (${error.code ?? error.message})`);
  }
}

let tokens;
try {
  tokens = JSON.parse(readText(tokensPath));
} catch (error) {
  fail(`docs/design-system/tokens.json is not valid JSON (${error.message})`);
}

// ---------------------------------------------------------------------------
// Collect every token name so aliases like "{accent}" can be validated.
// ---------------------------------------------------------------------------
const colorTokens = tokens.color?.tokens ?? [];
const shadowTokens = tokens.shadow?.tokens ?? [];
const spacingTokens = tokens.spacing?.tokens ?? [];
const radiusTokens = tokens.radius?.tokens ?? [];
const sizeTokens = tokens.size?.tokens ?? [];

const themes = tokens.color?.themes ?? [];
if (themes.length < 2) fail('tokens.json needs at least two themes under color.themes');
const [darkTheme, lightTheme] = themes;

const allNames = new Set(
  [colorTokens, shadowTokens, spacingTokens, radiusTokens, sizeTokens].flatMap((list) =>
    list.map((token) => token.name),
  ),
);

const ALIAS = /^\{([\w-]+)\}$/;

// Turns a raw token value into CSS. "{accent}" becomes var(--accent).
function toCss(tokenName, rawValue) {
  if (typeof rawValue !== 'string') {
    return fail(`token "${tokenName}" has a value that is not a string`);
  }
  const match = ALIAS.exec(rawValue.trim());
  if (!match) return rawValue;
  if (!allNames.has(match[1])) {
    return fail(`token "${tokenName}" is an alias to "${match[1]}", which does not exist`);
  }
  return `var(--${match[1]})`;
}

// A themed token has { dark: ..., light: ... }; a plain string applies to every theme.
function valueForTheme(token, themeId) {
  const { value } = token;
  if (value !== null && typeof value === 'object') {
    if (!(themeId in value)) {
      return fail(`token "${token.name}" has no "${themeId}" value`);
    }
    return toCss(token.name, value[themeId]);
  }
  return toCss(token.name, value);
}

function declarations(list, themeId) {
  return list.map((token) => `  --${token.name}: ${valueForTheme(token, themeId)};`);
}

// ---------------------------------------------------------------------------
// Font families: the Fontsource name from CLAUDE.md first, then the stack from tokens.json,
// with "<first family> Fallback" (a metric-matched local face, src/styles/fonts.css) inserted
// after that stack's first family.
// ---------------------------------------------------------------------------
const fontsLine = readText(claudePath)
  .split(/\r?\n/)
  .find((line) =>
    /\bdisplay\s*=\s*"[^"]+"\s*,\s*sans\s*=\s*"[^"]+"\s*,\s*mono\s*=\s*"[^"]+"/.test(line),
  );
if (!fontsLine) {
  fail('could not find the Fonts line in CLAUDE.md (display = "...", sans = "...", mono = "...")');
}
const fontNames = {};
for (const role of ['display', 'sans', 'mono']) {
  fontNames[role] = new RegExp(`\\b${role}\\s*=\\s*"([^"]+)"`).exec(fontsLine)[1];
}

const families = tokens.type?.families ?? {};
const fontLines = ['display', 'sans', 'mono'].map((role) => {
  if (typeof families[role] !== 'string') {
    return fail(`tokens.json has no type.families.${role}`);
  }
  const [first, ...rest] = families[role].split(',').map((family) => family.trim());
  const fallback = `"${first.replace(/^"|"$/g, '')} Fallback"`;
  return `  --font-${role}: "${fontNames[role]}", ${[first, fallback, ...rest].join(', ')};`;
});

// ---------------------------------------------------------------------------
// Assemble the file.
// ---------------------------------------------------------------------------
const themeBlock = (theme, selector) =>
  [
    `${selector} {`,
    `  color-scheme: ${theme.id};`,
    '',
    '  /* Colours */',
    ...declarations(colorTokens, theme.id),
    '',
    '  /* Shadows */',
    ...declarations(shadowTokens, theme.id),
    '}',
  ].join('\n');

const rootBlock = [
  ':root {',
  '  /* Spacing */',
  ...declarations(spacingTokens, darkTheme.id),
  '',
  '  /* Radius */',
  ...declarations(radiusTokens, darkTheme.id),
  '',
  '  /* Sizes */',
  ...declarations(sizeTokens, darkTheme.id),
  '',
  '  /* Font families (Fontsource name, then the tokens.json stack with a metric-matched fallback) */',
  ...fontLines,
  '',
  '  /* Motion: not in tokens.json. See the Motion table in docs/design-system/README.md. */',
  '  --dur-fast: 150ms;',
  '  --dur-base: 250ms;',
  '  --dur-slow: 400ms;',
  '  --dur-scan: 1200ms;',
  '  --ease-standard: cubic-bezier(0.2, 0, 0, 1);',
  '  --ease-snap: cubic-bezier(0.34, 1.4, 0.64, 1);',
  '}',
].join('\n');

const css =
  [
    '/* GENERATED from docs/design-system/tokens.json — do not edit. Run npm run tokens. */',
    '',
    themeBlock(darkTheme, `:root,\n[data-theme="${darkTheme.id}"]`),
    '',
    themeBlock(lightTheme, `[data-theme="${lightTheme.id}"]`),
    '',
    rootBlock,
  ].join('\n') + '\n';

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, css, 'utf8');
console.log(`build-tokens: wrote src/styles/tokens.css (${css.split('\n').length - 1} lines)`);
