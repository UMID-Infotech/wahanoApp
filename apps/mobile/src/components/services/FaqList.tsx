// apps/mobile/src/components/services/FaqList.tsx
import AppIcon from "../common/AppIcon";
import { useState } from "react";
import { LayoutAnimation, Pressable, StyleSheet, View } from "react-native";

import { colors } from "../../theme/colors";
import { useFaqs } from "../../hooks/useFaqs";
import { radius, spacing } from "../../theme/spacing";
import type { MobileFaq } from "../../api/supportApi";
import AppText from "../common/AppText";

interface FaqListProps {
  faqs: MobileFaq[];
  title?: string;
  serviceCode?: string;
  limit?: number;
  background?: string;
  showHeading?: boolean;
}

export function ServiceFaqSection({ slug }: { slug: string }) {
  const { faqs } = useFaqs(slug);
  return faqs.length ? (
    <View style={styles.section}>
      <FaqList faqs={faqs} />
    </View>
  ) : null;
}

export default function FaqList({
  faqs,
  title,
  serviceCode,
  limit,
  background = colors.brand[50],
  showHeading = true,
}: FaqListProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  const filtered =
    serviceCode === undefined
      ? faqs
      : faqs.filter((f) => f.serviceCode === serviceCode);
  const items = filtered.slice(
    0,
    limit === undefined ? filtered.length : Math.max(0, limit),
  );
  if (!items.length) return null;

  const toggle = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <View style={styles.list}>
      {items.map((faq, index) => {
        const id = JSON.stringify([faq.serviceCode, faq.id]);
        const isOpen = openId === id;
        const heading =
          showHeading &&
          (index === 0 ||
            (!title && faq.serviceCode !== items[index - 1]?.serviceCode));
        return (
          <View key={id}>
            {heading && (
              <AppText
                accessibilityRole="header"
                weight="bold"
                size="lg"
                style={styles.heading}
              >
                {title ??
                  (faq.serviceName ? "FAQs – " + faq.serviceName : "FAQs")}
              </AppText>
            )}
            <View style={[styles.item, { backgroundColor: background }]}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={faq.question}
                accessibilityState={{ expanded: isOpen }}
                onPress={() => toggle(id)}
                style={styles.question}
              >
                <AppIcon
                  name="help-circle"
                  size={20}
                  color={colors.brand[800]}
                />
                <AppText
                  weight="bold"
                  color={colors.ink}
                  style={styles.questionText}
                >
                  {faq.question}
                </AppText>
                <AppIcon
                  name={isOpen ? "chevron-up" : "chevron-down"}
                  size={20}
                  color={colors.brand[800]}
                />
              </Pressable>

              {isOpen ? (
                <AppText
                  size="sm"
                  color={colors.copy[700]}
                  style={styles.answer}
                >
                  {faq.answer}
                </AppText>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  list: {
    gap: spacing.sm,
  },
  item: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.brand[100],
  },
  heading: {
    fontStyle: "italic",
    marginTop: spacing.md,
    marginBottom: spacing.md,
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
