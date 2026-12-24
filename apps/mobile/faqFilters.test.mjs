import test from "node:test";
import assert from "node:assert/strict";
import { faqCategories, filterFaqs } from "./src/utils/faqFilters.ts";

const rows = ["", "SAFAR", "RATING", "SAFAR"].map((serviceCode, index) => ({
  id: String(index),
  serviceCode,
  serviceName: serviceCode || "General",
  question: index === 1 ? "How to renew?" : "Is it free?",
  answer: index === 3 ? "Payment required" : "Check the plan",
}));

test("All, General and distinct services follow API order", () => {
  assert.deepEqual([...faqCategories(rows).values()], ["All","General","SAFAR","RATING"]);
  assert.deepEqual(filterFaqs(rows,null,""),rows);
  assert.deepEqual(filterFaqs(rows,"",""),[rows[0]]);
  assert.deepEqual(filterFaqs(rows,"SAFAR",""),[rows[1],rows[3]]);
  assert.deepEqual(filterFaqs(rows,"missing",""),[]);
});

test("search respects the selected service and matches questions and answers", () => {
  assert.deepEqual(filterFaqs(rows,"SAFAR"," RENEW "),[rows[1]]);
  assert.deepEqual(filterFaqs(rows,null,"payment"),[rows[3]]);
  assert.deepEqual(filterFaqs(rows,"RATING","payment"),[]);
});
