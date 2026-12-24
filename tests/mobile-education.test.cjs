const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");

function load(path, mocks = {}) {
  const code = ts.transpileModule(
    fs.readFileSync("apps/mobile/src/" + path + ".ts", "utf8"),
    {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.CommonJS,
      },
    },
  ).outputText;
  const exp = {};
  new Function("exports", "require", code)(exp, (key) => {
    assert.ok(Object.hasOwn(mocks, key), key);
    return mocks[key];
  });
  return exp;
}

test("Mobile education uses public video and category feeds in server order", async () => {
  const video = {
    category: "protection",
    title: { hi: "सुरक्षा", en: "Protection" },
    description: { hinglish: "Driving tips" },
    thumbnail: "https://example.org/test.png",
    duration: "01:20",
  };
  const responses = {
    "/api/education": {
      videos: [
        {
          ...video,
          id: "b",
          episode: 1,
          youtubeUrl: "http://youtu.be/Hbb_EVqPiaE",
        },
        {
          ...video,
          id: "invalid",
          episode: 2,
          youtubeUrl: "https://youtube.com.example.org/watch?v=Hbb_EVqPiaE",
        },
        {
          ...video,
          id: "a",
          episode: 3,
          youtubeUrl: "https://www.youtube.com/embed/Hbb_EVqPiaE",
        },
      ],
    },
    "/api/education/categories": {
      categories: [{ id: "protection", label: { en: "Road safety" } }],
    },
  };
  const api = {
    "./apiClient": { apiRequest: async (path) => responses[path] },
  };
  const education = load("api/education", {
    ...api,
    "../constants/homeConstants": { DEFAULT_CONTENT_LOCALE: "en" },
    "../utils/localizedText": load("utils/localizedText"),
    "./tutorials": load("api/tutorials", {
      ...api,
      "../utils/linkUtils": load("utils/linkUtils"),
    }),
  });
  const videos = await education.fetchEducationVideos();
  assert.deepEqual(
    videos.map((v) => v.id),
    ["b", "a"],
  );
  assert.equal(videos[0].youtubeUrl, "https://youtu.be/Hbb_EVqPiaE");
  assert.equal(videos[0].title, "Protection");
  assert.equal(videos[0].description, "Driving tips");
  assert.deepEqual(await education.fetchEducationCategories(), [
    { id: "protection", label: "Road safety" },
  ]);
  responses["/api/education"] = { videos: [] };
  assert.deepEqual(await education.fetchEducationVideos(), []);
  responses["/api/education"] = {};
  await assert.rejects(
    education.fetchEducationVideos(),
    /Invalid education response/,
  );
});
