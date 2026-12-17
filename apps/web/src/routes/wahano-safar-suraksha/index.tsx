import { createFileRoute } from "@tanstack/react-router";
import { safarHead } from "@/features/website/safar-suraksha/landingHead";
import { SafarSurakshaPage } from "@/features/website/safar-suraksha/landingOptions";
export const Route = createFileRoute("/wahano-safar-suraksha/")({
  component: SafarSurakshaPage,
  head: safarHead,
});
