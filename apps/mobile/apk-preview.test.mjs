import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const resolveConfig = require("./app.config.js");
const app = JSON.parse(readFileSync(new URL("./app.json", import.meta.url))).expo;
const eas = JSON.parse(readFileSync(new URL("./eas.json", import.meta.url)));
const profile = eas.build.preview;
const keys = [...Object.keys(profile.env), "EAS_BUILD_PROFILE", "EAS_BUILD"];

function withEnv(values, fn) {
  const backup = Object.fromEntries(keys.map(k => [k, process.env[k]]));
  try {
    for (const key of keys) delete process.env[key];
    Object.assign(process.env, values);
    return fn();
  } finally {
    for (const key of keys) {
      if (backup[key] === undefined) delete process.env[key];
      else process.env[key] = backup[key];
    }
  }
}

test("preview and official Android APK profiles are configured", () => {
  assert.deepEqual(Object.keys(eas.build), ["preview", "production"]);
  assert.equal(profile.distribution, "internal");
  assert.equal(profile.android.buildType, "apk");
  assert.equal(profile.environment, "preview");
  assert.equal(app.android.package, "com.wahano.app.preview");
  assert.equal(app.owner, "umid-infotech");
  assert.equal(app.extra.eas.projectId, "1adc6b70-f5c7-4595-bd13-af554b9cc749");
  assert.match(app.name, /preview/i);
  assert.equal(app.android.versionCode, 1);
  assert.equal(profile.env.EXPO_PUBLIC_API_BASE_URL, "https://wahano.com");
  assert.equal(profile.env.EXPO_PUBLIC_WEB_BASE_URL, "https://wahano.com");
  assert.deepEqual(Object.keys(profile.env).sort(), [
    "EXPO_PUBLIC_API_BASE_URL", "EXPO_PUBLIC_WEB_BASE_URL",
    "IMAGEKIT_URL_ENDPOINT", "WAHANO_BUILD_TARGET"
  ].sort());
});

test("preview uses approved public media and preserves linked EAS project", () => {
  withEnv(profile.env, () => {
    const config = { ...app, extra: { eas: { projectId: "synthetic-test" } } };
    const result = resolveConfig({ config });
    assert.equal(result.extra.imageKitEndpoint, "https://ik.imagekit.io/wahano/");
    assert.equal(result.extra.eas.projectId, "synthetic-test");
  });
});

test("rejects incorrect or missing preview origins", () => {
  for (const key of ["EXPO_PUBLIC_API_BASE_URL", "EXPO_PUBLIC_WEB_BASE_URL"]) {
    for (const value of ["", "http://localhost:5000", "https://wahano.in", "https://wahano.com/api", "https://example.com"]) {
      withEnv({ ...profile.env, [key]: value }, () =>
        assert.throws(() => resolveConfig({ config: app }), /Preview requires/));
    }
  }
});

test("rejects wrong preview Android package or media", () => {
  withEnv(profile.env, () =>
    assert.throws(() => resolveConfig({ config: { ...app, android: { package: "com.wahano.app" } } }), /Android package/));
  withEnv({ ...profile.env, IMAGEKIT_URL_ENDPOINT: "https://example.com/" }, () =>
    assert.throws(() => resolveConfig({ config: app }), /media endpoint/));
});

test("unconfigured cloud release fails closed", () => {
  withEnv({ EAS_BUILD: "true" }, () =>
    assert.throws(() => resolveConfig({ config: app }), /Only the approved/));
  withEnv({ ...profile.env, EAS_BUILD_PROFILE: "production" }, () =>
    assert.throws(() => resolveConfig({ config: app }), /Only the approved/));
});

test("official production APK has its own package and launcher icon, with the same approved API and EAS project", () => {
  const production = eas.build.production;
  assert.equal(production.distribution, "internal");
  assert.equal(production.environment, "production");
  assert.equal(production.android.buildType, "apk");
  assert.deepEqual(production.env, { ...profile.env, WAHANO_BUILD_TARGET: "production" });
  withEnv({ ...production.env, EAS_BUILD_PROFILE: "production", EAS_BUILD: "true" }, () => {
    const result = resolveConfig({ config: app });
    assert.equal(result.name, "Wahano");
    assert.equal(result.android.package, "com.wahano.app");
    assert.equal(result.android.icon, "./assets/icon.png");
    assert.equal(result.android.adaptiveIcon, undefined);
    assert.equal(result.android.versionCode, 1);
    assert.equal(result.extra.eas.projectId, app.extra.eas.projectId);
    assert.ok(app.android.adaptiveIcon, "Preview adaptive configuration must remain unchanged");
  });
  for (const key of ["EXPO_PUBLIC_API_BASE_URL", "EXPO_PUBLIC_WEB_BASE_URL"]) {
    for (const value of ["", "https://wahano.in", "http://localhost:5000"]) {
      withEnv({ ...production.env, [key]: value }, () =>
        assert.throws(() => resolveConfig({ config: app }), /Production requires/));
    }
  }
  withEnv({ ...production.env, IMAGEKIT_URL_ENDPOINT: "https://example.com/" }, () =>
    assert.throws(() => resolveConfig({ config: app }), /media endpoint/));
  withEnv({ ...production.env, EAS_BUILD_PROFILE: "preview" }, () =>
    assert.throws(() => resolveConfig({ config: app }), /target and profile must match/));
});

test("local development retains configurable public media", () => {
  withEnv({ IMAGEKIT_URL_ENDPOINT: "https://example.com/" }, () => {
    assert.equal(resolveConfig({ config: app }).extra.imageKitEndpoint, "https://example.com/");
  });
});

test("Android autolinking resolves source builds for every previously failing prebuilt module", () => {
  const packageJson = JSON.parse(
    readFileSync(new URL("./package.json", import.meta.url)),
  );
  assert.deepEqual(packageJson.expo.autolinking.android.buildFromSource, [".*"]);
  assert.equal(packageJson.expo.autolinking.ios, undefined);

  const result = JSON.parse(execFileSync(process.execPath, [
    require.resolve("expo-modules-autolinking/bin/expo-modules-autolinking.js"),
    "resolve", "--platform", "android", "--json",
  ], {
    cwd: fileURLToPath(new URL(".", import.meta.url)),
    encoding: "utf8",
  }));

  assert.deepEqual(result.configuration.buildFromSource, [".*"]);
  const projects = result.modules.flatMap(module => module.projects ?? []);
  for (const name of [
    "expo-asset", "expo-file-system", "expo-font", "expo-image",
    "expo-keep-awake", "expo-linking", "expo-location", "expo-router",
    "expo-status-bar",
  ]) {
    const project = projects.find(project => project.name === name);
    assert.ok(project, `Missing Android native project: ${name}`);
    assert.ok(project.publication, `Expected prebuilt module: ${name}`);
    assert.ok(
      result.configuration.buildFromSource.some(pattern => new RegExp(pattern).test(name)),
      `Missing source-build match: ${name}`,
    );
    assert.ok(
      existsSync(join(project.sourceDir, "build.gradle")) ||
        existsSync(join(project.sourceDir, "build.gradle.kts")),
      `Native Gradle source missing: ${name}`,
    );
  }
});

test("Expo SDK native animation dependencies are explicitly pinned and installed at the recommended versions", () => {
  const packageJson = JSON.parse(readFileSync(new URL("./package.json", import.meta.url)));
  const lock = JSON.parse(readFileSync(new URL("./package-lock.json", import.meta.url)));
  const recommended = require("expo/bundledNativeModules.json");
  for (const name of ["react-native-reanimated", "react-native-worklets"]) {
    const version = recommended[name];
    assert.match(version, /^\d+\.\d+\.\d+$/);
    assert.equal(packageJson.dependencies[name], version);
    assert.equal(lock.packages[""].dependencies[name], version);
    assert.equal(lock.packages[`node_modules/${name}`].version, version);
    assert.equal(require(`${name}/package.json`).version, version);
  }
});
