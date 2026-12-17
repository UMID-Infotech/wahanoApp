import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { QRCodeSVG } from "qrcode.react";
import { MapPin, QrCode, CheckCircle2 } from "lucide-react";
import { DriverLayout } from "@/features/driver/DriverLayout";
import { useAuth } from "@/shared/context/AuthContext";
import { apiRequest } from "@/shared/api/api";
import { Button } from "@/shared/components/ui/button";
export const Route = createFileRoute("/driver/rides")({
  component: () => (
    <DriverLayout>
      <Rides />
    </DriverLayout>
  ),
});
const base = "/api/driver/rides";
type Ride = {
  rideId: string;
  startedAt: string;
  endedAt?: string;
  status: string;
  start: { address: string };
  end?: { address: string };
  durationSeconds?: number;
  submitted: boolean;
  ratings?: Record<string, number>;
  comment?: string;
};
const date = (s: string) =>
  new Date(s).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });
function locate() {
  return new Promise<{ lat: number; lng: number; address: string }>(
    (resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Use a secure browser with location access."));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          const { latitude: lat, longitude: lng } = coords;
          resolve({
            lat,
            lng,
            address: lat.toFixed(5) + ", " + lng.toFixed(5),
          });
        },
        () =>
          reject(
            new Error(
              "Location unavailable. Allow precise location and try again.",
            ),
          ),
        { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 },
      );
    },
  );
}
function Rides() {
  const { user } = useAuth();
  const [page, go] = useState(1),
    [busy, lock] = useState(false),
    [message, tell] = useState(""),
    [qr, show] = useState<{ rideId: string; url: string }>();
  const { data, refetch, error } = useQuery({
    queryKey: ["my-rides", user?.id, page],
    queryFn: () =>
      apiRequest<{ rides: Ride[]; count: number }>(base + "?page=" + page),
    refetchInterval: qr ? 4000 : 15000,
    retry: false,
  });
  const current = data?.rides.find((r) => r.status === "ongoing");
  async function run(action: "start" | "end" | "qr", rideId = "") {
    lock(true);
    tell("");
    show(undefined);
    try {
      const path =
        action === "start"
          ? ""
          : "/" +
            encodeURIComponent(rideId) +
            (action === "end" ? "/end" : "/feedback-link");
      const result = await apiRequest<{
        rideId?: string;
        feedbackToken?: string;
      }>(base + path, {
        method: "POST",
        body: action === "qr" ? {} : await locate(),
      });
      if (result.feedbackToken)
        show({
          rideId,
          url:
            window.location.origin + "/ride-feedback#" + result.feedbackToken,
        });
    } catch (e) {
      tell(e instanceof Error ? e.message : "Please try again.");
    } finally {
      await refetch();
      lock(false);
    }
  }
  function change(n: number) {
    show(undefined);
    go(n);
    tell("");
  }
  return (
    <section className="mx-auto max-w-4xl space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-brand-800 p-6 text-primary-foreground">
        <div>
          <h1 className="text-2xl font-bold">My rides</h1>
          <p className="mt-1 text-sm">
            Location is captured at the start and end of each ride.
          </p>
        </div>
        {page === 1 && data && (
          <Button
            variant="secondary"
            disabled={busy}
            onClick={() => void run(current ? "end" : "start", current?.rideId)}
          >
            <MapPin />
            {current ? "End ride" : "Start ride"}
          </Button>
        )}
      </header>
      {busy && <p role="status">Updating ride…</p>}
      {(message || error) && (
        <p role="alert">
          {message || error?.message}{" "}
          <Button variant="outline" onClick={() => void refetch()}>
            Refresh
          </Button>
        </p>
      )}
      {!data && !error && <p>Loading rides…</p>}
      {data && !data.count && (
        <p>No rides yet. Start a ride when your passenger is ready.</p>
      )}
      {data?.rides.map((r) => (
        <article
          key={r.rideId}
          className="space-y-3 rounded-2xl border bg-card p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-semibold">{date(r.startedAt)} IST</h2>
            <span className="flex items-center gap-2 text-sm font-medium text-brand-700">
              {r.submitted ? (
                <>
                  <CheckCircle2 className="size-4" />
                  Review submitted
                </>
              ) : r.status === "ongoing" ? (
                "In progress"
              ) : (
                "Pending feedback"
              )}
            </span>
          </div>
          <p className="break-all text-xs text-muted-foreground">
            Ride ID · {r.rideId}
          </p>
          <p className="text-sm">
            {r.start.address} {r.end && " → " + r.end.address}
          </p>
          {r.endedAt && (
            <p className="text-sm text-muted-foreground">
              Ended {date(r.endedAt)} IST ·{" "}
              {Math.floor((r.durationSeconds ?? 0) / 60)} min{" "}
              {(r.durationSeconds ?? 0) % 60} sec
            </p>
          )}
          {r.ratings && (
            <div className="rounded-xl bg-muted p-4">
              <p className="text-sm capitalize">
                {Object.entries(r.ratings)
                  .map(([label, value]) => label + " " + value + " ★")
                  .join(" · ")}
              </p>
              <p className="break-words">{r.comment}</p>
            </div>
          )}
          {r.status === "completed" &&
            !r.submitted &&
            (qr?.rideId === r.rideId ? (
              <div className="grid justify-items-center gap-3 rounded-xl bg-muted p-4 text-center">
                <h3 className="font-semibold">Scan to rate this ride</h3>
                <QRCodeSVG
                  value={qr.url}
                  size={248}
                  level="M"
                  marginSize={4}
                  title="Ride feedback QR code"
                  className="h-auto max-w-full"
                />
                <p className="text-sm">
                  One response per ride. Share only with this passenger.
                </p>
                {(location.hostname === "localhost" ||
                  location.hostname === "127.0.0.1") && (
                  <p className="text-xs">
                    Local preview works on this device only.
                  </p>
                )}
                <div className="flex flex-wrap justify-center gap-2">
                  <Button asChild>
                    <a href={qr.url} target="_blank" rel="noreferrer">
                      Open feedback link
                    </a>
                  </Button>
                  <Button variant="outline" onClick={() => show(undefined)}>
                    Close
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                disabled={busy}
                variant="outline"
                onClick={() => void run("qr", r.rideId)}
              >
                <QrCode />
                Show QR
              </Button>
            ))}
        </article>
      ))}
      {data && data.count > 25 && (
        <div className="flex gap-3">
          <Button
            disabled={busy || page === 1}
            onClick={() => change(page - 1)}
          >
            Previous
          </Button>
          <Button
            disabled={busy || page * 25 >= data.count}
            onClick={() => change(page + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </section>
  );
}
