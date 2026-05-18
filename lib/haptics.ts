"use client";

import * as React from "react";
import { useWebHaptics } from "web-haptics/react";

/**
 * Thin semantic wrapper around web-haptics. Each call is a no-op on devices
 * without the Vibration API, so callers don't need to feature-detect.
 * Returned object is memoized so it's stable across renders (safe in deps).
 */
export function useHaptics() {
  const { trigger, isSupported } = useWebHaptics();

  return React.useMemo(
    () => ({
      isSupported,
      tap: () => trigger("light"),
      select: () => trigger("selection"),
      success: () => trigger("success"),
      error: () => trigger("error"),
    }),
    [trigger, isSupported]
  );
}
