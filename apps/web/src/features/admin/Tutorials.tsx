import { ImageGuide } from "@/shared/components/ImageGuidance";
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { CircleHelp, Search, ArrowRight } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
  SheetDescription,
} from "@/shared/components/ui/sheet";
import { guides, extra } from "./guides";
const all = [guides[0]!, ...extra, ...guides.slice(1)];
type Guide = (typeof all)[number];
function Steps({ guide }: { guide: Guide }) {
  return (
    <div className="space-y-5 text-sm leading-6">
      <h3 className="text-base font-semibold">{guide.content[0]}</h3>
      {/plans|services|education|drivers/.test(guide.path) && <ImageGuide />}
      {["Steps", "Expected result", "Troubleshooting"].map((heading, i) => (
        <div key={heading} className={i === 2 ? "rounded-xl bg-muted p-4" : ""}>
          <h4 className="font-semibold text-primary">{heading}</h4>
          <p className="mt-1">{guide.content[i + 1]}</p>
        </div>
      ))}
    </div>
  );
}
export function PageHelp({ path }: { path: string }) {
  const guide = guides.find((g) => g.path === path);
  if (!guide) return null;
  return (
    <Sheet>
      <SheetTrigger
        aria-label="Section help"
        title="Section help"
        className="mx-1 shrink-0 rounded-lg p-2 text-primary hover:bg-muted"
      >
        <CircleHelp size={19} />
      </SheetTrigger>
      <SheetContent className="overflow-y-auto space-y-5">
        <SheetTitle>{guide.label}</SheetTitle>
        <SheetDescription>WAHANO · Admin tutorial</SheetDescription>
        <Steps guide={guide} />
        {path === "/admin/dashboard" && (
          <details>
            <summary className="cursor-pointer font-semibold text-primary">
              Finance · Gross profit
            </summary>
            <Steps guide={extra[0]!} />
          </details>
        )}
        <Link
          className="text-sm font-semibold text-primary"
          to="/admin/tutorials"
        >
          All tutorials →
        </Link>
      </SheetContent>
    </Sheet>
  );
}
export function Tutorials() {
  const [query, setQuery] = useState("");
  const [selected, select] = useState<Guide>(all[0]!);
  const matches = all.filter((g) =>
    query
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .every((word) =>
        [g.label, g.group, ...g.content].join(" ").toLowerCase().includes(word),
      ),
  );
  const guide = matches.includes(selected) ? selected : matches[0];
  return (
    <section className="mx-auto max-w-6xl space-y-5">
      <h1 className="text-2xl font-bold">Tutorials</h1>
      <label className="flex items-center gap-3 rounded-xl border bg-surface px-4 py-3">
        <Search size={18} />
        <input
          type="search"
          aria-label="Search tutorials"
          className="min-w-0 flex-1 bg-transparent"
          placeholder="Search a section, task or calculation"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            select(all[0]!);
          }}
        />
      </label>
      {!guide ? (
        <p role="status">No matching guide. Try “wallet” or “profit”.</p>
      ) : (
        <div className="grid items-start gap-5 md:grid-cols-[17rem_1fr]">
          <select
            className="w-full rounded-xl border bg-surface p-3 md:hidden"
            aria-label="Choose tutorial"
            value={guide.label}
            onChange={(e) =>
              select(matches.find((g) => g.label === e.target.value)!)
            }
          >
            {matches.map((g) => (
              <option key={g.label}>{g.label}</option>
            ))}
          </select>
          <nav
            aria-label="Tutorial topics"
            className="hidden max-h-[65vh] overflow-y-auto rounded-xl border bg-surface p-2 md:block"
          >
            {matches.map((g) => (
              <button
                key={g.label}
                aria-pressed={guide === g}
                className="block w-full rounded-lg p-3 text-left text-sm hover:bg-muted aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                onClick={() => select(g)}
              >
                {g.label}
              </button>
            ))}
          </nav>
          <article className="space-y-5 rounded-xl border bg-surface p-5 sm:p-7">
            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                {guide.group}
              </p>
              <h2 className="mt-2 text-xl font-bold">{guide.label}</h2>
            </div>
            <Steps guide={guide} />
            {guide === extra[1] ? (
              <p className="text-sm">Login URL · /wahano/admin/login</p>
            ) : (
              guide !== extra[2] && (
                <Link
                  className="inline-flex items-center gap-2 font-semibold text-primary"
                  to={guide.path}
                >
                  Open{" "}
                  {guide.path === "/admin/dashboard"
                    ? "Dashboard"
                    : guide.label}
                  <ArrowRight size={16} />
                </Link>
              )
            )}
          </article>
        </div>
      )}
    </section>
  );
}
