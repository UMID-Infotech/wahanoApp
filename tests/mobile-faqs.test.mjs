import assert from "node:assert/strict";
import test from "node:test";
import Service from "../server/modules/services/Service.ts";
import Faq from "../server/modules/faqs/Faq.ts";
import { getFaqs } from "../server/modules/faqs/faqController.ts";

test("mobile FAQ scopes respect visibility, order and service boundaries", async (t) => {
  const services = ["a", "b"].map((code) => ({
    _id: code,
    code,
    slug: code,
    name: code,
  }));
  t.mock.method(Service, "find", (query) => {
    assert.equal(query.isActive, true);
    assert.deepEqual(query.mobileVisible, { $ne: false });
    return {
      select: () => ({
        sort: (sort) => {
          assert.equal(sort.displayOrder, 1);
          return services.filter(
            (s) => query.slug === undefined || s.slug === query.slug,
          );
        },
      }),
    };
  });
  t.mock.method(Faq, "find", (query) => ({
    sort: (sort) => {
      assert.equal(query.isActive, true);
      assert.equal(sort.order, 1);
      return ["b", null, "hidden", "a"]
        .filter((id) => query.serviceId.$in.includes(id))
        .map((serviceId) => ({
          serviceId,
          id: "shared",
          question: { en: "Question" },
          answer: { en: "Answer" },
        }));
    },
  }));
  async function list(query) {
    let result;
    await getFaqs(
      { baseUrl: "/api/faqs", query: { channel: "mobile", ...query } },
      {
        json: (r) => {
          result = r;
        },
      },
    );
    return result.faqs.map((f) => f.serviceName);
  }
  assert.deepEqual(await list({ scope: "all" }), ["General", "a", "b"]);
  assert.deepEqual(await list({ serviceSlug: "b", scope: "all" }), ["b"]);
  assert.deepEqual(await list({ serviceSlug: "unknown" }), []);
});
