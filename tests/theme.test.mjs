import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { tokens, colors } from "../packages/theme/colors.ts";

test("web colors come from the shared theme", () => {
  const root = "apps/web/src";
  for (const file of readdirSync(root, { recursive: true })) {
    if (!/\.(css|tsx?)$/.test(file) || file.endsWith("routeTree.gen.ts"))
      continue;
    const source = readFileSync(join(root, file), "utf8");
    assert.doesNotMatch(
      source,
      /#[a-f\d]{3,8}\b|\b(?:rgba?|hsla?|oklch)\(/i,
      file,
    );
    assert.doesNotMatch(
      source,
      /\b(?:bg|text|border|ring|from|via|to|shadow|outline|fill|stroke)-(?:white\b|black\b|(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d+)/,
      file,
    );
  }
});

function luminance(hex) {
  const channels = hex
    .slice(1)
    .match(/../g)
    .map((part) => {
      const n = parseInt(part, 16) / 255;
      return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
    });
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

test("core text and button pairs meet 4.5:1 contrast", () => {
  for (const [fg, bg] of [
    [tokens.foreground, tokens.background],
    [tokens["muted-foreground"], colors.canvas],
    [tokens["sidebar-label"], tokens.sidebar],
    [tokens["primary-foreground"], tokens.primary],
    [tokens["brand-foreground"], tokens["brand-hover"]],
    [tokens["destructive-foreground"], tokens.destructive],
    [tokens.brand, tokens.section],
  ]) {
    const a = luminance(fg),
      b = luminance(bg);
    assert.ok(
      (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= 4.5,
      fg + " on " + bg,
    );
  }
});
