const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");

function unit(path, mocks = {}) {
  const exports = {};
  const js = ts.transpileModule(fs.readFileSync(path, "utf8"), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
  }).outputText;
  new Function("exports", "require", js)(exports, (key) => Object.assign({ __esModule: true }, mocks[key]));
  return exports;
}

test("Mobile tutorials follow the service list, one complete video per service", async () => {
  const media = { mobileVideo: "https://youtu.be/Hbb_EVqPiaE", mobileThumbnail: "https://cdn.test/t.png" };
  const plans = ["A","B","A","C","D"].map(serviceCode => ({ serviceCode, media }));
  plans[3].media = { mobileThumbnail: media.mobileThumbnail };
  plans[4].media = { mobileVideo: media.mobileVideo };
  const controller = unit("server/modules/services/serviceController.ts", {
    "./Service.js": {
      visible: mobile => { assert.equal(mobile, true); return {}; },
      default: { find: () => ({ select: () => ({ sort: order => {
        assert.equal(order.displayOrder, 1);
        return ["B","A","C","D"].map(code => ({ code, _id: code, name: code }));
      } }) }) },
    },
    "../safar-suraksha/SafarSurakshaPlan.js": { default: { find: filter => {
      assert.equal(filter.status, "active");
      assert.equal(filter.featured, undefined);
      return { select: () => ({ lean: () => plans }) };
    } } },
  });
  let result;
  await controller.listServices()({ query: { channel: "mobile", include: "tutorials" } },
    { json: body => { result = body; } });
  assert.deepEqual(result.tutorials.map(t => t.id), ["B","A"]);
  assert.equal(result.tutorials[0].imageUri, media.mobileThumbnail);
  const client = unit("apps/mobile/src/api/tutorials.ts", {
    "./apiClient": { apiRequest: async () => result },
    "../utils/linkUtils": unit("apps/mobile/src/utils/linkUtils.ts"),
  });
  assert.equal(client.youtubeId("https://www.youtube.com/watch?v=Hbb_EVqPiaE"), "Hbb_EVqPiaE");
  assert.equal(client.youtubeId("https://youtube.com.fake.org/watch?v=Hbb_EVqPiaE"), null);
  assert.equal(client.youtubeId("https://youtu.be/short"), null);
  assert.equal((await client.fetchTutorials()).length, 2);
  result.tutorials = [];
  assert.deepEqual(await client.fetchTutorials(), []);
});
