// apps/mobile/src/hooks/useContentBottomPadding.ts
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  FOOTER_BOTTOM_MARGIN,
  FOOTER_HEIGHT,
} from "../constants/footerConstants";
import { spacing } from "../theme/spacing";

// Bottom space a scrolling screen needs so the floating footer
// does not cover its last item.
export function useContentBottomPadding(): number {
  const insets = useSafeAreaInsets();
  return FOOTER_HEIGHT + FOOTER_BOTTOM_MARGIN + insets.bottom + spacing.lg;
}