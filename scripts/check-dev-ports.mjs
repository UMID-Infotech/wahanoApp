import { createServer } from "node:net";

// Fail before starting either watcher. Never terminate an unrelated process.
for (const [name, port] of [
  ["Vite", 5173],
  ["Wahano API", 5000],
]) {
  const probe = createServer();
  try {
    await new Promise((resolve, reject) => {
      probe.once("error", reject);
      probe.listen({ port, exclusive: true }, () => probe.close(resolve));
    });
  } catch (error) {
    console.error(
      name +
        " needs port " +
        port +
        " (" +
        error.code +
        "). Stop the previous dev server and retry npm run dev:all.",
    );
    process.exitCode = 1;
  }
}
