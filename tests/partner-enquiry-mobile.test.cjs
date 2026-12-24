const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");
const mongoose = require("mongoose");
const express = require("express");

// Load the real handlers and schema with isolated persistence and no notifications.
function load(path, deps) {
  const exp = {};
  const js = ts.transpileModule(fs.readFileSync(path, "utf8"), {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
    },
  }).outputText;
  new Function("exports", "require", js)(exp, (key) => {
    assert.ok(Object.hasOwn(deps, key), key);
    return { __esModule: true, ...deps[key] };
  });
  return exp;
}

test("mobile enquiry -> pending admin row -> follow-up, without account creation", async (t) => {
  const db = new mongoose.Mongoose();
  const deps = { mongoose: { default: db } };
  const schema = load("server/modules/agents/AgentRequestEnquiry.ts", deps);
  const Model = schema.default;
  const rows = [];
  Model.create = async (fields) => {
    const row = new Model(fields);
    await row.validate();
    row.save = async () => row.validate();
    rows.push(row);
    return row;
  };
  Model.find = () => ({ sort: () => rows });
  Model.findById = async (id) => rows.find((row) => String(row._id) === id);
  const handlers = load("server/modules/agents/agentRequestController.ts", {
    ...deps,
    "./AgentRequestEnquiry.js": schema,
  });
  let registrations = 0;
  const router = load("server/modules/agents/agentRoutes.ts", {
    express: { default: express },
    "./agentController.js": {
      registerAgent: (_, res) => {
        registrations++;
        res.sendStatus(201);
      },
    },
    "./agentRequestController.js": handlers,
  }).default;
  const app = express();
  app.use(express.json());
  app.use("/api/agents", router);
  const list = "/api/admin/agent-requests";
  app.get(list, handlers.getAgentRequests);
  app.patch(list + "/:id/follow-up", handlers.updateAgentRequestFollowUp);
  const server = app.listen(0, "127.0.0.1");
  await require("node:events").once(server, "listening");
  t.after(() => server.close());
  const base = "http://127.0.0.1:" + server.address().port;
  const send = (path, data, method = "POST") =>
    fetch(base + path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  const api = load("apps/mobile/src/api/partnerEnquiry.ts", {
    "./apiClient": {
      apiRequest: async (path, options) => {
        const res = await send(path, options.body, options.method);
        assert.equal(res.status, 201);
        return res.json();
      },
    },
  });
  const form = api.initialEnquiry({
    name: "Test Driver",
    phone: "+91 9876543210",
    email: "Test@example.com",
  });
  assert.equal(form.phone, "9876543210");
  assert.equal(api.initialEnquiry(null).phone, "");
  form.message = "I am interested in partnering.";
  assert.equal(api.enquiryError(form), "");
  for (const bad of [
    { name: " " },
    { email: "bad" },
    { phone: "123" },
    { message: " " },
  ]) {
    assert.ok(api.enquiryError({ ...form, ...bad }));
    assert.equal(
      (await send("/api/agents/enquiries", { ...form, ...bad })).status,
      400,
    );
  }
  assert.equal(rows.length, 0);
  await api.submitPartnerEnquiry(form);
  const result = await (await fetch(base + list)).json();
  assert.equal(result.enquiries.length, 1);
  const row = result.enquiries[0];
  assert.equal(row.followUpStatus, "pending");
  assert.equal(row.email, "test@example.com");
  const edit = list + "/" + row._id + "/follow-up";
  assert.equal(
    (await send(edit, { status: "connected" }, "PATCH")).status,
    400,
  );
  assert.equal(
    (await send(edit, { status: "connected", message: "Called" }, "PATCH"))
      .status,
    200,
  );
  assert.equal(rows[0].followUpStatus, "connected");
  await send("/api/agents/enquiries", {
    ...form,
    followUpStatus: "connected",
    followUpMessage: "spoof",
  });
  assert.equal(rows[1].followUpStatus, "pending");
  assert.equal(rows[1].followUpMessage, "");
  assert.equal(registrations, 0);
});
