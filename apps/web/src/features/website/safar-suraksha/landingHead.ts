export function safarHead() {
  const title = "Wahano Safar Suraksha";
  const content = "Driver protection plans by Wahano Safar Suraksha.";
  return {
    meta: [
      { title },
      { name: "description", content },
      { property: "og:title", content: title },
      { property: "og:description", content },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content },
    ],
  };
}
