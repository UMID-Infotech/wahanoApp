import { useCompany } from "@/shared/api/companySettings";
import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/wahano/login")({
  component: LoginChoices,
});
function LoginChoices() {
  const brand = useCompany()?.brandName ?? "WAHANO";
  return (
    <main className="min-h-screen grid place-items-center bg-background p-5">
      <section className="w-full max-w-sm space-y-4 bg-surface rounded-2xl border p-7">
        <h1 className="text-xl font-bold">{brand} · Sign in</h1>
        <p>Choose your account type</p>
        {["Driver", "Agent", "Franchise", "Admin"].map((name) => (
          <a
            key={name}
            href={"/wahano/" + name.toLowerCase() + "/login"}
            className="block rounded-xl border p-3 font-medium hover:bg-brand-50"
          >
            {name === "Admin" ? "Admin / Sub-admin" : name}
          </a>
        ))}
      </section>
    </main>
  );
}
