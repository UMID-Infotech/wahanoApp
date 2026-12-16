import { API_BASE_URL } from "@/shared/api/api";

import { panel, sides, states, type Profile } from "../verification";
export function VerificationDetails({ p, path }: { p: Profile; path: string }) {
  const url = (slot: string) =>
    API_BASE_URL +
    path +
    "/media/" +
    slot +
    "?v=" +
    encodeURIComponent(p.revision ?? "");
  return (
    <>
      <section className={panel}>
        <h2 className="font-semibold">Vehicle & driving licence</h2>
        <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
          {Object.entries({
            Registration: p.registration,
            "Make / model": p.make,
            Category: p.category,
            "Licence number": p.licence,
            "Valid through": p.validUntil?.slice(0, 10),
            Verification: states[p.verification],
          }).map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-copy-500">{label}</dt>
              <dd className="mt-1 font-medium break-words">{value || "—"}</dd>
            </div>
          ))}
        </dl>
        {p.remarks && (
          <p className="rounded-lg bg-danger-50 p-3 text-sm break-words text-danger-800">
            Correction requested · {p.remarks}
          </p>
        )}
      </section>
      <section className={panel}>
        <h2 className="font-semibold">Verification files</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[...sides, ...(p.media.includes("licence") ? ["licence"] : [])].map(
            (slot) => (
              <figure key={slot} className="space-y-1">
                <figcaption className="text-xs font-medium capitalize">
                  {slot}
                </figcaption>
                {p.media.includes(slot) ? (
                  <a href={url(slot)} target="_blank" rel="noreferrer">
                    <img
                      className="aspect-video w-full rounded-lg bg-muted object-contain"
                      src={url(slot)}
                      alt={slot + " photo"}
                    />
                  </a>
                ) : (
                  <p className="rounded-lg border border-dashed p-3 text-center text-xs text-copy-500">
                    No file
                  </p>
                )}
              </figure>
            ),
          )}
        </div>
        {p.media.includes("video") ? (
          <video
            key={url("video")}
            className="max-h-72 w-full rounded-lg"
            controls
            preload="metadata"
            src={url("video")}
          />
        ) : (
          <p className="text-xs text-copy-500">
            No verification video uploaded.
          </p>
        )}
      </section>
    </>
  );
}
