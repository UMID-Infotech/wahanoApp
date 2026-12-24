import { driverTheme } from "../../../packages/theme/driver";
import plugin from "tailwindcss/plugin";
import { colors, tokens, bannerStops } from "../../../packages/theme/colors";

// Tailwind resolves the shared palette at build time. Scoped variables support
// both the desktop sidebar and the mobile browser's portaled navigation drawer.
export default {
  theme: {
    extend: {
      colors: {
        ...colors,
        driver: { navy: driverTheme.navy, yellow: driverTheme.yellow },
      },
      fontFamily: { driver: [driverTheme.family, "sans-serif"] },
      borderRadius: { "driver-banner": driverTheme.banner.radius + "px" },
      backgroundImage: {
        "hero-base":
          "linear-gradient(115deg, var(--brand), color-mix(in srgb, var(--brand) 78%, white))",
        "hero-mobile": "linear-gradient(to top, var(--brand), transparent 22%)",
        "hero-desktop":
          "linear-gradient(90deg, var(--brand) 30%, color-mix(in srgb, var(--brand) 97%, transparent) 39%, color-mix(in srgb, var(--brand) 82%, transparent) 51%, transparent 69%)",
        "service-cover":
          "radial-gradient(ellipse at 80% 0%, color-mix(in srgb, var(--brand) 60%, white), var(--brand) 65%)",
        banner: `linear-gradient(to bottom, ${bannerStops.map(([stop, color]) => `${color} ${stop}%`).join(", ")})`,
        callback: `linear-gradient(135deg, ${tokens.brand}, ${colors.brand[700]} 45%, ${colors.brand[900]})`,
      },
      boxShadow: {
        "nav-active": `0 8px 18px ${tokens.brand}47`,
        "nav-bar": `0 -8px 28px ${tokens.foreground}14`,
      },
    },
  },
  plugins: [
    plugin(({ addBase }) =>
      addBase({
        ":root": Object.fromEntries(
          Object.entries({ ...tokens, "brand-font": driverTheme.family }).map(
            ([key, value]) => ["--" + key, value],
          ),
        ),
      }),
    ),
  ],
};
