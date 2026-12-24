const assert = require("node:assert/strict");
const test = require("node:test");
const { readFileSync } = require("node:fs");
const ts = require("typescript");

const source = readFileSync("packages/theme/cards.ts", "utf8");
const theme = {};
new Function("exports", ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
}).outputText)(theme);

test("Card frame and gradient repeat across row boundaries", () => {
  const { cardFrame, cardGradients, getCardStyle } = theme;
  assert.ok(cardGradients.length);
  for (let i = 0; i < cardGradients.length * 3; i++) {
    const style = getCardStyle(i);
    assert.equal(style.backgroundImage, cardGradients[i % cardGradients.length]);
    assert.equal(style.borderRadius, cardFrame.borderRadius);
    assert.equal(style.borderWidth, cardFrame.borderWidth);
  }
});

test("Compact cards stay smaller and feature cards have a positive width", () => {
  const { service, compact, feature } = theme.cardVariants;
  assert.ok(compact.minHeight > 0 && compact.minHeight < service.minHeight);
  assert.ok(feature.width > 0);
  assert.ok(theme.serviceGrid.columns > 0);
});
