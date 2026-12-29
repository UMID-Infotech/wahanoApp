import { useCompany } from "@/shared/api/companySettings";
import { VerifiedBadge } from "@/features/driver/components/VerifiedBadge";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Star, CheckCircle2 } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { apiRequest } from "@/shared/api/api";
export const Route = createFileRoute("/ride-feedback")({
  component: Feedback,
  head: () => ({
    meta: [
      { title: "Rate your ride | Wahano" },
      { name: "robots", content: "noindex,nofollow" },
      { name: "referrer", content: "no-referrer" },
    ],
  }),
});
const labels = {
  behaviour: "Driver behaviour",
  driving: "Driving skills",
  cleanliness: "Vehicle cleanliness",
  safety: "Passenger safety",
  punctuality: "Punctuality",
  overall: "Overall experience",
};
type Details = {
  rideId?: string;
  driver?: string;
  verified?: boolean;
  registration?: string;
  vehicle?: string;
  submitted: boolean;
  endedAt?: string;
};
const path = "/api/ride-feedback";
function Feedback() {
  const brand = useCompany()?.brandName ?? "WAHANO";
  const [key, setKey] = useState("");
  useEffect(() => {
    const read = () => setKey(location.hash.slice(1));
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  return (
    <main className="min-h-screen bg-muted px-3 py-6">
      <div className="mx-auto max-w-lg overflow-hidden rounded-2xl border bg-card shadow-sm">
        <header className="bg-brand-800 p-6 text-primary-foreground">
          <p className="mb-2 font-bold tracking-widest">{brand}</p>
          <h1 className="text-2xl font-semibold">Rate your ride</h1>
        </header>
        <div className="p-5">
          <Form key={key} feedbackToken={key} brand={brand} />
        </div>
      </div>
    </main>
  );
}
function Form({
  feedbackToken,
  brand,
}: {
  feedbackToken: string;
  brand: string;
}) {
  const [ride, set] = useState<Details>(),
    [error, fail] = useState(""),
    [busy, lock] = useState(false),
    [ratings, rate] = useState<Record<string, number>>({});
  useEffect(() => {
    if (!feedbackToken) return;
    let live = true;
    void apiRequest<Details>(path + "/preview", {
      method: "POST",
      body: { feedbackToken },
    })
      .then((r) => {
        if (live) set(r);
      })
      .catch((e) => {
        if (live) fail(e.message);
      });
    return () => {
      live = false;
    };
  }, [feedbackToken]);
  if (!feedbackToken) return <p>Scan the QR code for your completed ride.</p>;
  if (!ride) return <p role="status">{error || "Checking your ride…"}</p>;
  if (ride.submitted)
    return (
      <div className="space-y-3 py-8 text-center">
        <CheckCircle2 className="mx-auto size-10 text-brand-600" />
        <h2 className="text-xl font-bold">Feedback received</h2>
        <p>Thank you. This ride has already been rated.</p>
      </div>
    );
  return (
    <form
      className="space-y-5"
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        if (Object.keys(ratings).length !== 6) {
          fail("Please rate all six categories.");
          return;
        }
        const data = new FormData(e.currentTarget);
        lock(true);
        fail("");
        try {
          await apiRequest(path, {
            method: "POST",
            body: { feedbackToken, ratings, ...Object.fromEntries(data) },
          });
          set({ submitted: true });
        } catch (e) {
          fail(e instanceof Error ? e.message : "Could not send feedback.");
        } finally {
          lock(false);
        }
      }}
    >
      <div className="border-b pb-4">
        <h2 className="font-bold">
          {ride.driver} {ride.verified && <VerifiedBadge />}
        </h2>
        {(ride.vehicle || ride.registration) && (
          <p className="text-sm">
            {[ride.vehicle, ride.registration].filter(Boolean).join(" · ")}
          </p>
        )}
        {ride.rideId && (
          <p className="break-all text-xs text-muted-foreground">
            Ride ID · {ride.rideId}
          </p>
        )}
        {ride.endedAt && (
          <p className="text-sm text-muted-foreground">
            {new Date(ride.endedAt).toLocaleString("en-IN", {
              timeZone: "Asia/Kolkata",
            })}{" "}
            IST
          </p>
        )}
      </div>
      <fieldset disabled={busy} className="space-y-3">
        {Object.entries(labels).map(([k, label]) => (
          <div
            key={k}
            role="group"
            aria-label={label}
            className="flex flex-wrap items-center justify-between gap-1"
          >
            <span className="text-sm font-medium">{label}</span>
            <div className="flex">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  className="grid size-10 place-items-center rounded-md focus-visible:ring-2"
                  type="button"
                  aria-pressed={ratings[k] === n}
                  aria-label={label + " " + n + " of 5"}
                  onClick={() => rate({ ...ratings, [k]: n })}
                >
                  <Star
                    className={
                      n <= (ratings[k] ?? 0)
                        ? "fill-brand-600 text-brand-600"
                        : "text-muted-foreground"
                    }
                  />
                </button>
              ))}
            </div>
          </div>
        ))}
      </fieldset>
      <label className="block text-sm">
        Comments (optional)
        <textarea
          className="mt-1 block w-full rounded-md border p-3"
          rows={3}
          name="comment"
          maxLength={2000}
          placeholder="Avoid adding personal contact details."
        />
      </label>
      <p className="text-sm text-muted-foreground">
        {brand} may call to verify your feedback. Your name and mobile number
        are kept private from the driver.
      </p>
      <label className="block text-sm">
        Your name
        <Input
          name="passengerName"
          required
          maxLength={100}
          pattern=".*\S.*"
          autoComplete="name"
        />
      </label>
      <label className="block text-sm">
        Mobile number
        <Input
          type="tel"
          name="passengerMobile"
          inputMode="numeric"
          required
          pattern="[6-9][0-9]{9}"
          maxLength={10}
          placeholder="10-digit Indian mobile number"
        />
      </label>
      {error && <p role="alert">{error}</p>}
      <Button className="w-full" disabled={busy}>
        {busy ? "Sending…" : "Submit feedback"}
      </Button>
    </form>
  );
}
