const sizes = {
  webBanner: [
    "Website banner",
    1920,
    720,
    "Keep the subject on the right, away from the edges.",
  ],
  webCard: [
    "Website featured image",
    1200,
    600,
    "Keep important details near the centre.",
  ],
  mobileBanner: ["Mobile banner", 1280, 720, "Keep the subject centred."],
  mobileCard: [
    "Mobile featured image",
    1080,
    810,
    "Allow space around the subject.",
  ],
  thumbnail: [
    "Video thumbnail · web and mobile",
    1280,
    720,
    "Keep titles clear of the edges.",
  ],
  icon: ["Service icon", 512, 512, "Centre the icon."],
  vehicle: ["Vehicle photos", 1600, 1200, "Include the whole vehicle."],
  licence: [
    "Licence photo",
    1600,
    1000,
    "Show all four corners without glare.",
  ],
  document: [
    "Document image",
    1654,
    2339,
    "For A4 scans. Keep the original shape and all text visible. Does not apply to PDFs.",
  ],
} as const;
type Kind = keyof typeof sizes;
function spec(kind: Kind) {
  const [, w, h] = sizes[kind];
  function gcd(a: number, b: number): number {
    return b ? gcd(b, a % b) : a;
  }
  const d = gcd(w, h);
  return {
    ratio:
      kind === "document" ? "A4 portrait (≈ 1:1.414)" : w / d + ":" + h / d,
    pixels: w + " × " + h + " px",
  };
}
export function ImageHint({ kind }: { kind: Kind }) {
  const { ratio, pixels } = spec(kind);
  return (
    <span className="block text-xs font-normal normal-case leading-5 text-muted-foreground">
      Recommended ·{" "}
      <strong>
        {ratio} · {pixels}
      </strong>{" "}
      (W × H). {sizes[kind][3]}
    </span>
  );
}
export function ImageGuide() {
  return (
    <details className="rounded-xl border p-4">
      <summary className="cursor-pointer font-semibold">
        Image sizes for website, mobile and driver profiles
      </summary>
      <p className="my-3">
        Recommended sizes only. Preserve the original proportions and preview
        the image before saving.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr>
              <th>Image</th>
              <th>Ratio</th>
              <th>Width × height</th>
            </tr>
          </thead>
          <tbody>
            {(Object.keys(sizes) as Kind[]).map((k) => (
              <tr key={k} className="border-t">
                <th scope="row" className="py-2 pr-2">
                  {sizes[k][0]}
                </th>
                <td className="pr-2">{spec(k).ratio}</td>
                <td>{spec(k).pixels}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
