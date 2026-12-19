import { getServices } from "@/shared/api/serviceMaster";
import { VerifiedBadge } from "@/features/driver/components/VerifiedBadge";
import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/shared/context/AuthContext";
import { apiRequest } from "@/shared/api/api";
import { Input } from "@/shared/components/ui/input";
import { Button } from "@/shared/components/ui/button";
import { VerificationDetails } from "@/features/driver/components/VerificationDetails";
import {
  panel,
  sides,
  states,
  type Profile,
} from "@/features/driver/verification";
const path = "/api/driver/verification";
export function Verification() {
  const { user } = useAuth();
  const {
    data: p,
    refetch,
    error,
  } = useQuery({
    queryKey: ["verification", user?.id],
    queryFn: () => apiRequest<Profile>(path),
    gcTime: 0,
    retry: false,
  });
  const [message, tell] = useState(""),
    [saving, busy] = useState(false);
  const offers = useQuery({
    queryKey: ["web-badge-services"],
    queryFn: () => getServices(),
    enabled: !!p && p.badge !== "pending" && p.badge !== "verified",
  });
  const offer = offers.data?.find((s) => s.action?.key === "verification");
  if (error) return <p role="alert">{error.message}</p>;
  if (!p) return <p>Loading profile…</p>;
  const editable =
    p.verification === "not_submitted" || p.verification === "rejected";
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (saving) return;
    const body = new FormData(e.currentTarget);
    for (const [key, value] of [...body.entries()]) {
      if (value instanceof File && !value.size) body.delete(key);
      else if (
        value instanceof File &&
        value.size > (key === "video" ? 12 : 5) * 1024 * 1024
      ) {
        tell("Photo limit is 5 MB. Video limit is 12 MB.");
        return;
      }
    }
    busy(true);
    tell("");
    try {
      await apiRequest(path, { method: "POST", body });
      await refetch();
      tell("Submitted for verification.");
    } catch (err) {
      tell(err instanceof Error ? err.message : "Submission failed.");
    } finally {
      busy(false);
    }
  }
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-2xl font-bold">Driver verification</h1>
      <p className="text-sm">
        {p.name} {p.badge === "verified" && <VerifiedBadge />} ·{" "}
        {states[p.verification]}
      </p>
      {offer && p.badge !== "pending" && p.badge !== "verified" && (
        <section className={panel}>
          <h2 className="font-semibold">{offer.name}</h2>
          <p>
            Request a manual badge review. This is separate from profile
            verification.
          </p>
          <Button
            type="button"
            disabled={saving}
            onClick={async () => {
              if (saving) return;
              busy(true);
              try {
                await apiRequest(path + "/badge", {
                  method: "POST",
                  body: { serviceId: offer._id, channel: "web" },
                });
                await refetch();
                tell("Badge request submitted.");
              } catch (err) {
                tell(err instanceof Error ? err.message : "Request failed.");
              } finally {
                busy(false);
              }
            }}
          >
            Request badge review
          </Button>
        </section>
      )}
      {p.badge === "pending" && <p>Verified Driver badge request pending</p>}
      {!editable && <VerificationDetails path={path} p={p} />}
      {editable && (
        <form onSubmit={submit} className={panel}>
          {p.remarks && (
            <p className="break-words text-danger-800">
              Correction requested · {p.remarks}
            </p>
          )}
          <input type="hidden" name="revision" value={p.revision ?? ""} />
          <h2 className="font-semibold">Licence and vehicle details</h2>
          <div className="grid gap-3 text-sm sm:grid-cols-2">
            {(
              [
                ["licence", "Licence number", p.licence],
                ["validUntil", "Valid through", p.validUntil?.slice(0, 10)],
                ["registration", "Registration number", p.registration],
                ["category", "Vehicle category", p.category],
                ["make", "Make / model", p.make],
              ] as const
            ).map(([name, label, value]) => (
              <label key={name}>
                {label}
                <Input
                  required
                  type={name === "validUntil" ? "date" : "text"}
                  name={name}
                  defaultValue={value}
                />
              </label>
            ))}
          </div>
          <h2 className="pt-3 font-semibold">Vehicle photos</h2>
          <p className="text-xs text-copy-600">
            Upload all four sides again for each submission. JPG, PNG or WebP up
            to 5 MB each.
          </p>
          <div className="grid gap-4 text-sm sm:grid-cols-2">
            {sides.map((slot) => (
              <label key={slot} className="min-w-0 capitalize">
                {slot}
                <Input
                  required
                  type="file"
                  name={slot}
                  accept="image/png,image/jpeg,image/webp"
                />
              </label>
            ))}
            <label className="min-w-0">
              Licence photo (optional)
              <Input
                type="file"
                name="licencePhoto"
                accept="image/png,image/jpeg,image/webp"
              />
            </label>
            <label className="min-w-0">
              Video (optional, MP4 / WebM up to 12 MB)
              <Input type="file" name="video" accept="video/mp4,video/webm" />
            </label>
          </div>
          <Button type="submit" disabled={saving}>
            {saving
              ? "Submitting…"
              : p.verification === "rejected"
                ? "Resubmit profile"
                : "Submit for verification"}
          </Button>
        </form>
      )}
      {message && (
        <p role="status" className="text-sm font-medium">
          {message}
        </p>
      )}
    </div>
  );
}
