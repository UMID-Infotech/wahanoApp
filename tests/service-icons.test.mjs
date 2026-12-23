import { test } from "node:test";
import assert from "node:assert/strict";
import { deflateSync, crc32 } from "node:zlib";
import express from "express";
import { once } from "node:events";
import { reviewAccess } from "../server/modules/reviews/access.ts";
import {
  serviceIcons,
  iconPng,
  validIcon,
} from "../server/modules/services/serviceIcons.ts";

function chunk(type, data) {
  const bytes = Buffer.alloc(data.length + 12);
  bytes.writeUInt32BE(data.length);
  bytes.write(type, 4);
  data.copy(bytes, 8);
  bytes.writeUInt32BE(crc32(bytes.subarray(4, -4)), bytes.length - 4);
  return bytes;
}
const png = Buffer.concat([
  Buffer.from("89504e470d0a1a0a", "hex"),
  chunk("IHDR", Buffer.from("00000200000002000806000000", "hex")),
  chunk("IDAT", deflateSync(Buffer.alloc(512 * 2049))),
  chunk("IEND", Buffer.alloc(0)),
]);
test("HTTPS only, including signed URLs", () => {
  assert.ok(validIcon("https://cdn.example/icons/star.svg?x=42"));
  for (const s of [
    "javascript:alert(1)",
    "data:image/png,1",
    "https://user:secret@x.com",
    "http://x",
    "https://example.com/" + "a".repeat(500),
  ])
    assert.equal(validIcon(s), false);
});
test("rejects corrupt, mislabeled and truncated images", () => {
  assert.ok(iconPng(png));
  const corrupt = Buffer.from(png);
  corrupt[45] ^= 1;
  for (const b of [corrupt, Buffer.from("<svg/>"), png.subarray(0, -2)])
    assert.equal(iconPng(b), false);
});
test("sub-admin needs service management rights", () => {
  for (const method of ["GET", "POST"])
    for (const permissions of [
      [],
      ["services"],
      ["services", "editServices"],
      ["services", "createServices"],
    ]) {
      let passed = false;
      reviewAccess(
        {
          method,
          path: "/service-icons",
          user: { role: "sub_admin", reviewPermissions: permissions },
        },
        {
          status(n) {
            assert.equal(n, 403);
            return this;
          },
          json() {},
        },
        () => {
          passed = true;
        },
      );
      assert.equal(passed, permissions.length === 2);
    }
});
for (const scope of ["services", "plans"]) {
  const folder =
    scope === "plans"
      ? "/wahano/icons/services/plans"
      : "/wahano/icons/services";
  test("upload and library stay scoped to " + scope, async (t) => {
    const nativeFetch = globalThis.fetch;
    const url = "https://ik.imagekit.io/wahano" + folder + "/new.png";
    const calls = [];
    t.mock.method(globalThis, "fetch", async (input, opts) => {
      const path = new URL(input.url ?? input);
      if (path.protocol === "data:") return nativeFetch(input, opts);
      calls.push(path);
      if (path.pathname.endsWith("/upload")) {
        const data = await new Request(input, opts).formData();
        assert.equal(data.get("folder"), folder);
        return Response.json({ url, fileType: "image" });
      }
      assert.equal(path.searchParams.get("path"), folder + "/");
      return Response.json([
        { url, name: "new.png", filePath: folder + "/new.png" },
        { url, filePath: "/private/x" },
        { url, filePath: folder + "/subfolder/example.png" },
      ]);
    });
    const app = express();
    app.use("/icons", serviceIcons("mock", scope));
    app.use("/disabled", serviceIcons(""));
    const server = app.listen(0, "127.0.0.1");
    t.after(() => server.close());
    await once(server, "listening");
    const base = "http://127.0.0.1:" + server.address().port;
    const upload = (bytes) => {
      const body = new FormData();
      body.append("icon", new Blob([bytes], { type: "image/png" }), "test.png");
      return nativeFetch(base + "/icons", { method: "POST", body });
    };
    assert.equal((await nativeFetch(base + "/disabled")).status, 503);
    assert.equal((await upload(Buffer.alloc(513000))).status, 400);
    assert.equal((await upload(Buffer.from("bad"))).status, 400);
    assert.equal(calls.length, 0);
    assert.deepEqual(await (await upload(png)).json(), { url });
    assert.deepEqual(await (await nativeFetch(base + "/icons")).json(), {
      icons: [{ url, name: "new.png" }],
      more: false,
    });
    assert.equal(calls.length, 2);
  });
}
