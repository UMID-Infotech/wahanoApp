import { useState } from "react";
import SliderDots from "./SliderDots";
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
  const [page, setPage] = useState(0);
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
    const stride = layout.width + serviceGrid.gap;
    const overflow = services.length * stride - serviceGrid.gap - width;
    // A partial final page still has its own position, even with one extra card.
    const pages = overflow > 1 ? 1 + Math.ceil(overflow / width) : 1;
    const active = Math.min(page, pages - 1);
    return (
      <View>
        <ScrollView
          horizontal
          nestedScrollEnabled
          showsHorizontalScrollIndicator={false}
          accessibilityLabel="Browse services horizontally"
          contentContainerStyle={styles.row}
          scrollEventThrottle={32}
          onScroll={({ nativeEvent }) => {
            const maximum = nativeEvent.contentSize.width - nativeEvent.layoutMeasurement.width;
            const progress = maximum > 0 ? nativeEvent.contentOffset.x / maximum : 0;
            setPage(Math.round(Math.max(0, Math.min(progress, 1)) * (pages - 1)));
          }}
        >
          {cards}
        </ScrollView>
        <SliderDots count={pages} activeIndex={active} />
      </View>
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
