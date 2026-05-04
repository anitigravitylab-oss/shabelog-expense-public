import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { db } from "./db";
import type { Expense } from "../shared/schema";

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);

  const refresh = useCallback(async () => {
    const rows = await db.expenses.orderBy("createdAt").reverse().toArray();
    setExpenses(rows);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { expenses, refresh };
}

export function useRecorder() {
  const [state, setState] = useState<"idle" | "recording" | "stopped" | "error">("idle");
  const [elapsedMs, setElapsedMs] = useState(0);
  const [blob, setBlob] = useState<Blob | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const startedAtRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  const supported = useMemo(() => Boolean(navigator.mediaDevices?.getUserMedia), []);

  const start = useCallback(async () => {
    try {
      setBlob(null);
      chunksRef.current = [];
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      startedAtRef.current = Date.now();
      timerRef.current = window.setInterval(() => setElapsedMs(Date.now() - startedAtRef.current), 120);
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        if (timerRef.current) window.clearInterval(timerRef.current);
        const nextBlob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        setBlob(nextBlob);
        setState("stopped");
      };
      recorder.start();
      setElapsedMs(0);
      setState("recording");
    } catch {
      setState("error");
    }
  }, []);

  const stop = useCallback(() => {
    if (recorderRef.current?.state === "recording") {
      recorderRef.current.stop();
    }
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (recorderRef.current?.state === "recording") recorderRef.current.stop();
    };
  }, []);

  return { supported, state, elapsedMs, blob, start, stop };
}

export function formatYen(value: number): string {
  return new Intl.NumberFormat("ja-JP", {
    style: "currency",
    currency: "JPY",
    maximumFractionDigits: 0
  }).format(value);
}

export function formatElapsed(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
