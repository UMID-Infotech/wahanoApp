// apps/mobile/src/components/services/FaqList.tsx
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { colors } from "../../theme/colors";
import { shadows } from "../../theme/shadows";
import { radius, spacing } from "../../theme/spacing";
import type { ServiceFaq } from "../../types/ServiceDetails";
import AppText from "../common/AppText";

interface FaqListProps {
  faqs: ServiceFaq[];
  // "outlined": tinted row with a border (service page).
  // "card": white row with a soft shadow (FAQ page).
  variant?: "outlined" | "card";
}

// Question rows that open to show the answer. All start closed.
export default function FaqList({ faqs, variant = "outlined" }: FaqListProps) {
  const [openIds, setOpenIds] = useState<string[]>([]);

  const toggle = (id: string) => {
    setOpenIds((current) =>
      current.includes(id)
        ? current.filter((openId) => openId !== id)
        : [...current, id],
    );
  };

  return (
    <View style={styles.list}>
      {faqs.map((faq) => {
        const isOpen = openIds.includes(faq.id);

        return (
          <View
            key={faq.id}
            style={[
              styles.item,
              variant === "card" ? [styles.itemCard, shadows.card] : null,
            ]}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={faq.question}
              accessibilityState={{ expanded: isOpen }}
              onPress={() => toggle(faq.id)}
              style={styles.question}
            >
              <Ionicons
                name="help-circle"
                size={24}
                color={colors.brand[600]}
              />
              <AppText
                weight="bold"
                color={colors.ink}
                style={styles.questionText}
              >
                {faq.question}
              </AppText>
              <Ionicons
                name={isOpen ? "chevron-up" : "chevron-down"}
                size={20}
                color={colors.brand[600]}
              />
            </Pressable>

            {isOpen ? (
              <AppText size="sm" color={colors.copy[700]} style={styles.answer}>
                {faq.answer}
              </AppText>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.md,
  },
  item: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.brand[100],
    backgroundColor: colors.brand[50],
  },
  itemCard: {
    borderWidth: 0,
    backgroundColor: colors.paper,
  },
  question: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  questionText: {
    flex: 1,
  },
  answer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
});