// apps/mobile/src/app/service/[slug].tsx
// Route "/service/<service slug>". Kept thin: the real screen lives in src/screens.
import { useLocalSearchParams } from "expo-router";

import ServiceDetailsScreen from "../../screens/home/ServiceDetailsScreen";

export default function ServiceRoute() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  return <ServiceDetailsScreen slug={slug ?? ""} />;
}
