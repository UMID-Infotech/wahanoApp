import { useLocalSearchParams } from "expo-router";
import CheckoutScreen from "../screens/home/CheckoutScreen";

export default function CheckoutRoute() {
  const { slug, plan } = useLocalSearchParams<{ slug: string; plan: string }>();
  return (
    <CheckoutScreen
      key={slug + ":" + plan}
      slug={slug ?? ""}
      plan={plan ?? ""}
    />
  );
}
