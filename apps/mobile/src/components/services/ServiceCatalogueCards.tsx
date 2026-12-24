import { ScrollView, StyleSheet, View } from "react-native";
import { serviceGrid } from "../../../../../packages/theme/cards";
import { tileWidth } from "../../../../../packages/theme/driver";
import type { Service } from "../../types/Service";
import ServiceCard from "./ServiceCard";

type Mode = "slider" | "grid";

// Keep the slider readable on narrow phones and avoid oversized cards on tablets.
// The full catalogue uses three columns, falling back to two on very narrow screens.
export function catalogueLayout(available: number, mode: Mode) {
  const columns = mode === "grid" && available < 280 ? 2 : serviceGrid.columns;
  const width = Math.max(1, tileWidth(available, columns, serviceGrid.gap));
  return {
    columns,
    width: mode === "slider" ? Math.min(156, Math.max(104, width)) : width,
  };
}

export default function ServiceCatalogueCards({
  services,
  width,
  mode,
  onServicePress,
}: {
  services: readonly Service[];
  width: number;
  mode: Mode;
  onServicePress: (service: Service) => void;
}) {
  const layout = catalogueLayout(width, mode);
  const cards = services.map((service, index) => (
    <ServiceCard
      key={service.id}
      service={service}
      gradientIndex={index}
      width={layout.width}
      onPress={service.slug ? onServicePress : undefined}
    />
  ));

  if (mode === "slider") {
    return (
      <ScrollView
        horizontal
        nestedScrollEnabled
        showsHorizontalScrollIndicator={false}
        accessibilityLabel="Browse services horizontally"
        contentContainerStyle={styles.row}
      >
        {cards}
      </ScrollView>
    );
  }

  return <View style={[styles.row, styles.grid]}>{cards}</View>;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "stretch",
    gap: serviceGrid.gap,
  },
  grid: { flexWrap: "wrap" },
});
