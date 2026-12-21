"use client";

import { useCallback, useEffect, useState } from "react";
import {
  EMPTY_PLAYER_RECORDS,
  readPlayerRecords,
  type PlayerRecords,
} from "@/services/playerRecords";

export function usePlayerRecords() {
  const [records, setRecords] = useState<PlayerRecords>(EMPTY_PLAYER_RECORDS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(() => {
    try {
      setRecords(readPlayerRecords());
      setError("");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Player data could not be read from this browser.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { records, loading, error, refresh };
}
