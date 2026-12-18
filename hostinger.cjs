// LiteSpeed loads this entry with require(). The ESM server may use top-level await.
import("./server/dist/server.js").catch((error) => {
  console.error("WAHANO startup failed:", error);
  process.exit(1);
});
