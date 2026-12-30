import m from "mongoose";
import express from "express";
import assert from "node:assert/strict";
import publicFaqs, { adminFaqs } from "../server/modules/faqs/faqRoutes.ts";
import {
  listServices,
  deleteService,
  saveService,
} from "../server/modules/services/serviceController.ts";
import { ensureServices } from "./service-fixtures.mjs";
import { randomUUID } from "node:crypto";
import Faq from "../server/modules/faqs/Faq.ts";
// Only use a newly generated temporary test database.
await m.connect(
  "mongodb://127.0.0.1:27017/wahano_faq_test_" +
    randomUUID().replaceAll("-", ""),
  { serverSelectionTimeoutMS: 3000 },
);
await ensureServices();
const localized = (en) => ({
  en,
  hi: "उदाहरण के लिए",
  hinglish: "Test ke liye",
});
const source = {
  id: "common",
  question: localized("What is Wahano?"),
  answer: localized("Sample answer here."),
};
const app = express();
app.use(express.json());
// Isolated fixture: exercise admin handlers with their expected authenticated role.
app.use((req, _res, next) => {
  req.user = { role: "admin" };
  next();
});
app.use("/api/faqs", publicFaqs);
app.use("/api/safar-suraksha/faqs", publicFaqs);
app.use("/api/admin/faqs", adminFaqs);
app.use("/api/admin/safar-suraksha/faqs", adminFaqs);
app.get("/api/services", listServices());
app.get("/api/admin/services", listServices(true));
app.post("/api/admin/services", saveService);
app.put("/api/admin/services/:id", saveService);
app.delete("/api/admin/services/:id", deleteService);
const server = app.listen(0, "127.0.0.1");
await new Promise((resolve) => server.once("listening", resolve));
async function api(url, method = "GET", body, status = 200) {
  const res = await fetch(
    "http://127.0.0.1:" + server.address().port + "/api/" + url,
    {
      method,
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    },
  );
  const data = await res.json();
  assert.equal(res.status, status, JSON.stringify(data));
  return data;
}
try {
  await Faq.init();
  await api("admin/faqs", "POST", source, 201);
  await api("admin/safar-suraksha/faqs", "POST", source, 201);
  assert.equal((await api("services")).services.length, 1);
  assert.equal((await api("admin/services")).services.length, 2);
  assert.equal((await api("faqs")).faqs[0].question, "What is Wahano?");
  const [plan] = (await api("faqs?service=SAFAR_SURAKSHA")).faqs;
  assert.equal((await api("safar-suraksha/faqs")).faqs[0]._id, plan._id);
  assert.equal((await api("admin/faqs")).faqs.length, 2);
  const { service } = await api(
    "admin/services",
    "POST",
    {
      code: "TEST",
      serviceType: "wahano",
      name: "Testing",
      slug: "testing",
      displayOrder: 3,
      isActive: false,
    },
    201,
  );
  const body = { ...plan, serviceId: service._id, order: 0 };
  const { faq } = await api("admin/faqs", "POST", body, 201);
  await api("admin/faqs", "POST", body, 409);
  await api("admin/faqs", "POST", { ...body, serviceId: "unknown" }, 400);
  await api("admin/faqs", "POST", { ...body, question: { en: "hello" } }, 400);
  assert.equal((await api("faqs?service=TEST")).faqs.length, 0);
  await api("admin/services/" + service._id, "PUT", {
    ...service,
    isActive: true,
  });
  assert.equal((await api("faqs?service=TEST")).faqs.length, 1);
  await api("admin/safar-suraksha/faqs/" + faq._id, "DELETE", undefined, 404);
  await api("admin/faqs/" + faq._id, "PUT", { ...body, isActive: false });
  assert.equal((await api("faqs?service=TEST")).faqs.length, 0);
  await api("admin/faqs/" + faq._id, "PUT", { ...body, serviceId: null }, 409);
  const path = "admin/services/" + service._id;
  await api(path, "DELETE", undefined, 400);
  await api("admin/services/invalid", "DELETE", undefined, 400);
  for (const item of (await api("admin/services")).services.filter(
    (s) => s.integration === "lawyered" || s.integration === "subscription",
  )) {
    await api("admin/services/" + item._id, "DELETE", undefined, 400);
  }
  await api("admin/faqs/" + faq._id, "DELETE");
  await api(path, "DELETE", undefined, 400);
  assert.equal((await api("admin/services")).services.length, 3);
  console.log("API tests passed");
} finally {
  server.close();
  await m.connection.dropDatabase();
  await m.disconnect();
}
