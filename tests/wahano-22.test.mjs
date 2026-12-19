import test from "node:test";
import assert from "node:assert/strict";
import { resolveCollections } from "../server/config/collectionNames.ts";
import {
  youtubeLink,
  safarOnly,
} from "../server/modules/safar-suraksha/planContent.ts";
test("collection selection is repeatable and rejects conflicts", () => {
  for (const plans of [
    "insuranceplans",
    "safar_suraksha_plans",
    "services_and_plans",
  ]) {
    assert.equal(resolveCollections(new Set([plans])).plans, plans);
    assert.throws(() =>
      resolveCollections(
        new Set([plans, "services_and_plans", "insuranceplans"]),
      ),
    );
  }
  assert.equal(resolveCollections(new Set()).plans, "services_and_plans");
});
test("normalize YouTube links and reject other hosts and malformed IDs", () => {
  const id = "aBcD1234_-Z",
    url = "https://www.youtube.com/watch?v=" + id;
  for (const v of [
    url,
    "https://youtu.be/" + id + "?si=example",
    "https://youtube.com/shorts/" + id,
    "https://m.youtube.com/embed/" + id,
  ])
    assert.equal(youtubeLink(v), url);
  for (const v of [
    url.replace(".com", ".com.example.org"),
    "http://youtu.be/" + id,
    "https://youtu.be/bad",
    {},
  ])
    assert.equal(youtubeLink(v), null);
  assert.equal(youtubeLink(""), "");
});
test("only Safar and unlinked legacy plans enter the Safar query", () =>
  assert.deepEqual(safarOnly.serviceCode.$in, ["SAFAR_SURAKSHA", null]));
