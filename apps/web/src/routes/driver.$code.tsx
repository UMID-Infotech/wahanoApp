import { useCompany } from "@/shared/api/companySettings";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Car,
  Images,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Star,
  UserRound,
  Users,
} from "lucide-react";
import {
  screenGradient,
  screenGradientTail,
  driverTheme,
} from "../../../../packages/theme/driver";
import { imageKitAsset } from "../imageKit";
import { apiRequest } from "@/shared/api/api";
import type { ReviewProfile } from "../../../../packages/reviews/profile";

export const Route = createFileRoute("/driver/$code")({
  component: PublicProfile,
  head: () => ({
    meta: [
      { title: "Driver profile | Wahano" },
      { name: "robots", content: "noindex,nofollow" },
      { name: "referrer", content: "no-referrer" },
    ],
  }),
});
const tabs = ["Customer Review", "Vehicle & Photos", "About Driver"] as const;
function PublicProfile() {
  const { code } = Route.useParams();
  return <Profile key={code} code={code} />;
}
function Profile({ code }: { code: string }) {
  const company = useCompany();
  const logo =
    company?.logoUrl || imageKitAsset("branding/logos/wahano-logo-white.svg");
  const brand = company?.brandName ?? "WAHANO";
  const [data, setData] = useState<ReviewProfile | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);
  const [retry, setRetry] = useState(0);
  const [tab, setTab] = useState<(typeof tabs)[number]>(tabs[0]);
  const path = "/api/public/driver-profiles/" + encodeURIComponent(code);
  useEffect(() => {
    let current = true;
    setBusy(true);
    setError("");
    void apiRequest<ReviewProfile>(path)
      .then((result) => {
        if (current) setData(result);
      })
      .catch(() => {
        if (current)
          setError(
            "Driver profile unavailable. Please check the link or try again.",
          );
      })
      .finally(() => {
        if (current) setBusy(false);
      });
    return () => {
      current = false;
    };
  }, [path, retry]);
  async function more() {
    if (!data || busy || !data.hasMore) return;
    setBusy(true);
    setError("");
    try {
      const next = await apiRequest<ReviewProfile>(
        path + "?page=" + (data.page + 1),
      );
      setData((old) =>
        old
          ? {
              ...next,
              reviews: [
                ...old.reviews,
                ...next.reviews.filter(
                  (r) => !old.reviews.some((x) => x.id === r.id),
                ),
              ],
            }
          : next,
      );
    } catch {
      setError("Could not load more reviews.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="min-h-screen bg-white text-slate-900">
      <header
        className="text-white px-5 py-5"
        style={{ backgroundColor: driverTheme.navy }}
      >
        <div className="mx-auto max-w-xl">
          <a
            href={company?.websiteUrl ?? "/"}
            aria-label={brand + " home"}
            className="inline-flex items-center"
          >
            {logo ? (
              <img
                src={logo}
                alt={brand}
                className="h-12 w-36 object-contain"
              />
            ) : (
              <span className="font-bold text-2xl">{brand}</span>
            )}
          </a>
        </div>
      </header>
      <div>
        {!data ? (
          <div
            role="status"
            className="mx-auto max-w-xl rounded-2xl bg-white p-6 text-center"
          >
            {busy ? "Loading driver profile…" : error}
            {!busy && (
              <button
                className="block mx-auto mt-4 rounded-lg bg-brand-800 px-4 py-2 text-white"
                onClick={() => setRetry((n) => n + 1)}
              >
                Try again
              </button>
            )}
          </div>
        ) : (
          <>
            <div
              style={{ backgroundImage: screenGradient }}
              className="px-4 py-4"
            >
              <section className="mx-auto max-w-xl rounded-3xl bg-white p-5 space-y-5">
                <div className="flex items-center gap-4">
                  <div className="relative shrink-0 rounded-full size-20 sm:size-28 bg-slate-100 grid place-items-center overflow-hidden">
                    {data.photo ? (
                      <img
                        src={data.photo}
                        alt={data.name}
                        className="size-full object-cover"
                      />
                    ) : (
                      <UserRound className="size-12 text-brand-800" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h1 className="flex gap-1 items-center font-bold text-xl break-words">
                      {data.name}
                      {data.verified && (
                        <ShieldCheck
                          aria-label="Verified driver"
                          className="shrink-0 text-brand-700 size-5"
                        />
                      )}
                    </h1>
                    {data.age !== null && (
                      <p className="text-sm">Age: {data.age} years</p>
                    )}
                    {data.experienceYears !== null && (
                      <p className="text-sm">
                        Experience: {data.experienceYears} years
                      </p>
                    )}
                    {(data.city || data.state) && (
                      <p className="flex items-center gap-1 text-sm">
                        <MapPin className="size-4" />
                        {[data.city, data.state].filter(Boolean).join(", ")}
                      </p>
                    )}
                  </div>
                  <div className="shrink-0 rounded-xl bg-slate-100 p-2 text-center">
                    <p className="font-bold">
                      {data.average?.toFixed(1) ?? "—"}{" "}
                      <span className="text-amber-600">★</span>
                    </p>
                    <p className="text-xs">{data.total} reviews</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 rounded-2xl bg-slate-100 p-3 text-center text-xs">
                  <div>
                    <Car className="mx-auto size-5 text-brand-800" />
                    <p className="font-bold text-sm">{data.completedTrips}</p>
                    Trips completed
                  </div>
                  <div>
                    <Users className="mx-auto size-5 text-brand-800" />
                    <p className="font-bold text-sm">
                      {data.experienceYears === null
                        ? "—"
                        : data.experienceYears + " years"}
                    </p>
                    Experience
                  </div>
                  <div>
                    <ShieldCheck className="mx-auto size-5 text-brand-800" />
                    <p className="font-bold text-sm">
                      {data.verified ? "Verified" : "Not verified"}
                    </p>
                    Driver status
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {data.phone ? (
                    <>
                      <a
                        href={"tel:+91" + data.phone}
                        className="flex items-center justify-center gap-2 rounded-full bg-brand-800 px-3 py-3 text-sm font-bold text-white"
                      >
                        <Phone className="size-4" />
                        Call Driver
                      </a>
                      <a
                        href={
                          "https://wa.me/91" +
                          data.phone +
                          "?text=" +
                          encodeURIComponent(
                            "Hi, I found your driver profile on " +
                              brand +
                              " and would like to connect.",
                          )
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 rounded-full bg-emerald-700 px-3 py-3 text-sm font-bold text-white"
                      >
                        <MessageCircle className="size-4" />
                        WhatsApp Driver
                      </a>
                    </>
                  ) : (
                    <p className="col-span-2 text-center text-sm">
                      Contact number unavailable.
                    </p>
                  )}
                </div>
                <div className="flex gap-5 items-center">
                  <div className="shrink-0 text-center">
                    <p className="text-3xl font-bold">
                      {data.average?.toFixed(1) ?? "—"}{" "}
                      <span className="text-amber-600">★</span>
                    </p>
                    <p className="text-sm font-semibold">Overall rating</p>
                  </div>
                  <div className="flex-1 space-y-1.5">
                    {data.distribution.map((row) => (
                      <div
                        key={row.stars}
                        className="flex items-center gap-2 text-xs"
                      >
                        <span>{row.stars}</span>
                        <div className="h-2.5 flex-1 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-brand-700 rounded-full"
                            style={{
                              width:
                                (data.total
                                  ? (row.count / data.total) * 100
                                  : 0) + "%",
                            }}
                          />
                        </div>
                        <span className="w-8 font-semibold">{row.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </div>
            <div style={{ backgroundImage: screenGradientTail, height: 24 }} />
            <div className="mx-auto max-w-xl px-4 pb-6 space-y-4">
              <div
                role="tablist"
                className="grid grid-cols-3 bg-white rounded-xl overflow-hidden"
              >
                {tabs.map((item, i) => {
                  const Icon = [Star, Images, UserRound][i] ?? Star;
                  return (
                    <button
                      key={item}
                      type="button"
                      role="tab"
                      aria-selected={tab === item}
                      onClick={() => setTab(item)}
                      className={
                        "flex flex-col items-center gap-1 px-1 py-3 text-xs font-bold border-b-4 " +
                        (tab === item
                          ? "border-brand-700 text-brand-800"
                          : "border-transparent text-slate-600")
                      }
                    >
                      <Icon className="size-5" />
                      {item}
                    </button>
                  );
                })}
              </div>
              {tab === tabs[0] ? (
                <section className="space-y-3" role="tabpanel">
                  {!data.reviews.length && (
                    <p className="rounded-xl bg-white p-4">
                      No visible reviews yet.
                    </p>
                  )}
                  {data.reviews.map((review) => (
                    <article
                      key={review.id}
                      className="flex gap-3 rounded-2xl bg-white p-4 border border-slate-200"
                    >
                      <div className="grid size-12 shrink-0 place-items-center rounded-full bg-slate-100">
                        <UserRound className="size-6 text-brand-800" />
                      </div>
                      <div className="min-w-0">
                        <h2 className="font-bold text-sm">{review.name}</h2>
                        <p
                          className="text-amber-600"
                          aria-label={review.stars + " out of 5"}
                        >
                          {"★".repeat(review.stars)}
                          {"☆".repeat(5 - review.stars)}
                        </p>
                        <p className="text-sm break-words">{review.comment}</p>
                      </div>
                    </article>
                  ))}
                  {error && <p role="alert">{error}</p>}
                  {data.hasMore && (
                    <button
                      disabled={busy}
                      onClick={more}
                      className="w-full rounded-xl border border-brand-800 bg-white p-3 font-bold text-brand-800"
                    >
                      {busy ? "Loading…" : "Load more reviews"}
                    </button>
                  )}
                </section>
              ) : tab === tabs[1] ? (
                <section className="bg-white rounded-2xl p-4" role="tabpanel">
                  {(data.vehicles ?? (data.vehicle ? [data.vehicle] : []))
                    .length ? (
                    (data.vehicles ?? (data.vehicle ? [data.vehicle] : [])).map(
                      (vehicle, i) => (
                        <div className="space-y-3 py-3" key={vehicle.id ?? i}>
                          <h2 className="font-bold">
                            {vehicle.make} {vehicle.model} · {vehicle.category}
                          </h2>
                          {!!vehicle.registration && (
                            <p>{vehicle.registration}</p>
                          )}
                          <p className="text-sm">
                            {[
                              vehicle.colour,
                              vehicle.seats ? vehicle.seats + " seats" : null,
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                          <div className="grid grid-cols-2 gap-2">
                            {vehicle.photos.map((photo, j) => (
                              <img
                                key={j}
                                src={photo}
                                alt={"Vehicle photo " + (j + 1)}
                                className="w-full aspect-video object-cover rounded-lg"
                              />
                            ))}
                          </div>
                          {!vehicle.photos.length && (
                            <p>No public vehicle photos available.</p>
                          )}
                          {!!vehicle.video && (
                            <video
                              src={vehicle.video}
                              controls
                              preload="metadata"
                              className="w-full rounded-lg"
                              aria-label="Vehicle video"
                            />
                          )}
                        </div>
                      ),
                    )
                  ) : (
                    <p>No vehicle details available.</p>
                  )}
                </section>
              ) : (
                <section className="bg-white rounded-2xl p-4" role="tabpanel">
                  <h2 className="font-bold">About driver</h2>
                  <p className="whitespace-pre-wrap">
                    {data.about || "No description available."}
                  </p>
                </section>
              )}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
