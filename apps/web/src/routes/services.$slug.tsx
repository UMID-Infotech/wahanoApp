import { createFileRoute } from "@tanstack/react-router";
import { Detail } from "@/features/website/ServiceContent";
import { SafarSurakshaLanguageProvider } from "@/features/website/safar-suraksha/i18n/SafarSurakshaLanguageProvider";
export const Route = createFileRoute("/services/$slug")({ component: Page });
function Page() {
  const { slug } = Route.useParams();
  return (
    <SafarSurakshaLanguageProvider>
      <Detail slug={slug} />
    </SafarSurakshaLanguageProvider>
  );
}
