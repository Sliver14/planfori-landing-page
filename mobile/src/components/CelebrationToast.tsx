import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { COLORS, RADII, SPACING } from "../theme/tokens";

export interface ToastPayload {
  id: number;
  title: string;
  subtitle?: string;
  tone?: "green" | "orange" | "navy";
}

export function CelebrationToast({ toast }: { toast: ToastPayload | null }) {
  const translateY = useRef(new Animated.Value(-80)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    if (!toast) return;
    translateY.setValue(-60);
    opacity.setValue(0);
    scale.setValue(0.88);

    Animated.parallel([
      Animated.spring(translateY, {
        toValue: 0,
        friction: 6,
        tension: 90,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 5,
        tension: 100,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start();
  }, [toast, opacity, scale, translateY]);

  if (!toast) return null;

  const accent =
    toast.tone === "orange"
      ? COLORS.orange
      : toast.tone === "navy"
      ? COLORS.navy
      : COLORS.green;

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.wrapper,
        {
          opacity,
          transform: [{ translateY }, { scale }],
        },
      ]}
    >
      <View style={[styles.toast, { borderLeftColor: accent }]}>
        <View style={[styles.iconWrap, { backgroundColor: accent }]}>
          <Ionicons name="sparkles" size={16} color={COLORS.white} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{toast.title}</Text>
          {toast.subtitle ? <Text style={styles.subtitle}>{toast.subtitle}</Text> : null}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    top: 12,
    left: SPACING.lg,
    right: SPACING.lg,
    zIndex: 100,
  },
  toast: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: COLORS.navy,
    borderRadius: RADII.lg,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderLeftWidth: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 16,
    elevation: 8,
  },
  iconWrap: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.white,
  },
  subtitle: {
    fontSize: 11,
    color: "#D0D5DD",
    marginTop: 2,
  },
});
