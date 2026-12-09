import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";
import { COLORS, RADII, SPACING } from "../theme/tokens";

export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function PrimaryButton({
  title,
  onPress,
  variant = "orange",
  icon,
  style,
}: {
  title: string;
  onPress: () => void;
  variant?: "orange" | "navy" | "outline" | "danger";
  icon?: keyof typeof Ionicons.glyphMap;
  style?: StyleProp<ViewStyle>;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const bgStyle =
    variant === "orange"
      ? { backgroundColor: COLORS.orange }
      : variant === "navy"
      ? { backgroundColor: COLORS.navy }
      : variant === "danger"
      ? { backgroundColor: COLORS.red }
      : { backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border };

  const textColor = variant === "outline" ? COLORS.navy : COLORS.white;

  const handlePressIn = () => {
    Animated.spring(scale, { toValue: 0.96, useNativeDriver: true }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, { toValue: 1, friction: 4, useNativeDriver: true }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={onPress}
        style={[styles.button, bgStyle, style]}
      >
        {icon ? <Ionicons name={icon} size={18} color={textColor} /> : null}
        <Text style={[styles.buttonText, { color: textColor }]}>{title}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

export function Pill({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: "neutral" | "orange" | "green" | "red" | "navy";
}) {
  const map = {
    neutral: { bg: COLORS.lightGrey, text: COLORS.darkGrey },
    orange: { bg: COLORS.orangeLight, text: "#B85818" },
    green: { bg: COLORS.greenLight, text: "#1B7A4E" },
    red: { bg: COLORS.redLight, text: COLORS.red },
    navy: { bg: "#E6EBF2", text: COLORS.navy },
  }[tone];

  return (
    <View style={[styles.pill, { backgroundColor: map.bg }]}>
      <Text style={[styles.pillText, { color: map.text }]}>{label}</Text>
    </View>
  );
}

export function ProgressBar({
  progress,
  color = COLORS.green,
}: {
  progress: number;
  color?: string;
}) {
  const clamped = Math.max(0, Math.min(100, progress));
  const animWidth = useRef(new Animated.Value(clamped)).current;

  useEffect(() => {
    Animated.spring(animWidth, {
      toValue: clamped,
      friction: 8,
      tension: 65,
      useNativeDriver: false,
    }).start();
  }, [clamped, animWidth]);

  const widthInterpolated = animWidth.interpolate({
    inputRange: [0, 100],
    outputRange: ["0%", "100%"],
  });

  return (
    <View style={styles.progressTrack}>
      <Animated.View
        style={[
          styles.progressFill,
          { width: widthInterpolated, backgroundColor: color },
        ]}
      />
    </View>
  );
}

export function EmptyState({
  icon,
  title,
  subtitle,
  actionLabel,
  onAction,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <Card style={styles.emptyCard}>
      <View style={styles.emptyIcon}>
        <Ionicons name={icon} size={26} color={COLORS.orange} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptySubtitle}>{subtitle}</Text>
      {actionLabel && onAction ? (
        <PrimaryButton
          title={actionLabel}
          onPress={onAction}
          style={{ marginTop: 14, minWidth: 180 }}
        />
      ) : null}
    </Card>
  );
}

export function FormInput({
  label,
  ...props
}: { label: string } & TextInputProps) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        placeholderTextColor="#98A2B3"
        style={[styles.input, props.multiline ? { height: 84, textAlignVertical: "top", paddingTop: 10 } : null]}
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: COLORS.navy,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  button: {
    minHeight: 48,
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING.xl,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  buttonText: {
    fontSize: 15,
    fontWeight: "700",
  },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    alignSelf: "flex-start",
  },
  pillText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  progressTrack: {
    height: 8,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.lightGrey,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: RADII.pill,
  },
  emptyCard: {
    alignItems: "center",
    paddingVertical: 28,
    backgroundColor: COLORS.cream,
  },
  emptyIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.orangeLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.navy,
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 13,
    color: COLORS.darkGrey,
    textAlign: "center",
    marginTop: 6,
    lineHeight: 19,
  },
  fieldGroup: {
    marginBottom: 12,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.navy,
    marginBottom: 6,
  },
  input: {
    height: 46,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.md,
    paddingHorizontal: 12,
    backgroundColor: COLORS.white,
    fontSize: 14,
    color: COLORS.navy,
  },
});
