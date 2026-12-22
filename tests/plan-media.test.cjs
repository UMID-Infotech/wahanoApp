const ts = require("typescript"),
  fs = require("fs"),
  assert = require("node:assert/strict");
function read(path, mocks) {
  const exp = {};
  new Function(
    "exports",
    "require",
    ts.transpileModule(fs.readFileSync(path, "utf8"), {
      compilerOptions: { target: 9, module: 1, esModuleInterop: true },
    }).outputText,
  )(exp, (key) => mocks[key] ?? require(key));
  return exp;
}
let tickets = [],
  files = {},
  sent = 0,
  calls = 0;
const { uploadPlanImages } = read("server/middleware/planUploadMiddleware.ts", {
  mongoose: {
    Schema: class {},
    model: () => ({
      create: (t) => tickets.push(t),
      findOneAndDelete: (q) => {
        const i = tickets.findIndex(
          (t) =>
            t.nonce === q.nonce && q.owner === t.owner && q.slot === t.slot,
        );
        return i < 0 ? null : tickets.splice(i, 1)[0];
      },
    }),
  },
  "../config/env.js": {
    env: {
      IMAGEKIT_PRIVATE_KEY: "mock-private",
      IMAGEKIT_PUBLIC_KEY: "mock-public",
    },
  },
  "../modules/safar-suraksha/planContent.js": require("../server/modules/safar-suraksha/planContent.ts"),
  "@imagekit/nodejs": class {
    helper = {
      getAuthenticationParameters: (token, expire) => ({
        token,
        expire,
        signature: "mock",
      }),
    };
    files = { get: (id) => files[id] };
  },
});
global.fetch = async (url, opts) => {
  assert.equal(url, "https://upload.imagekit.io/api/v1/files/upload");
  const form = opts.body;
  assert.ok(form.get("file") instanceof File);
  assert.equal(form.get("publicKey"), "mock-public");
  assert.equal(opts.credentials, "omit");
  const fileId = "id" + ++sent;
  files[fileId] = {
    fileId,
    filePath: form.get("folder") + "/" + form.get("fileName"),
    fileType: "image",
    mime: "image/jpeg",
    size: 21,
    url: "https://example.org/test",
  };
  return { ok: true, json: () => ({ fileId }) };
};
let saved;
async function apiRequest(path, { body }, type = true) {
  assert.ok(path.startsWith("/api/admin/"));
  assert.ok(!(body instanceof FormData));
  assert.ok(!JSON.stringify(body).includes("file-bytes"));
  calls++;
  let out;
  const req = { body, is: () => type, user: { _id: "admin" } };
  await uploadPlanImages(
    req,
    {
      set() {
        return this;
      },
      status(n) {
        out = n;
        return this;
      },
      json(v) {
        out ??= v;
      },
    },
    () => {
      saved = body;
      out = { plan: req.verifiedPlanImages };
    },
  );
  assert.ok(!JSON.stringify(out).includes("mock-private"));
  return out;
}
const api = read(
  "apps/web/src/services/third-party/safar-suraksha/api/safarSurakshaPlanService.ts",
  { "@/shared/api/api": { apiRequest } },
);
require("node:test")(
  "Plans send files only to ImageKit and verify references",
  async (t) => {
    const file = new File(["file-bytes"], "test.jpg", { type: "image/jpeg" });
    const plan = await api.createSafarSurakshaPlan(
      {
        mediaFiles: {
          mobileThumbnail: file,
          webThumbnail: file,
          mobileCard: file,
          mobileBanner: file,
        },
      },
      file,
      file,
    );
    assert.equal(Object.keys(plan).length, 6);
    assert.equal(sent, 6);
    assert.equal(calls, 7);
    assert.equal(await apiRequest("/api/admin/test", { body: saved }), 400);
    assert.equal(await apiRequest("/api/admin/test", { body: {} }, false), 415);
    await api.updateSafarSurakshaPlan(
      "test",
      { webVideo: "https://youtu.be/abcdefghijk" },
      null,
      null,
    );
    assert.equal(sent, 6);
    console.log(
      "6 direct uploads, JSON only, replay and multipart rejected, link-only edit passed",
    );
  },
);
