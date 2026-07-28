import { useCallback, useEffect, useState } from "react";

/**
 * Wraps the browser's SpeechSynthesis API for reading AI responses aloud. Tracks which specific
 * message is currently speaking (by id) so a chat thread with multiple result bubbles can each
 * have their own independent speaker toggle without stepping on each other.
 */
export function useVoiceOutput() {
  const [isSupported] = useState(() => typeof window !== "undefined" && "speechSynthesis" in window);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (isSupported) window.speechSynthesis.cancel();
    };
  }, [isSupported]);

  const speak = useCallback(
    (id: string, text: string) => {
      if (!isSupported || !text.trim()) return;

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1;
      utterance.pitch = 1;
      utterance.onend = () => setSpeakingId((current) => (current === id ? null : current));
      utterance.onerror = () => setSpeakingId((current) => (current === id ? null : current));

      setSpeakingId(id);
      window.speechSynthesis.speak(utterance);
    },
    [isSupported]
  );

  const stop = useCallback(() => {
    if (isSupported) window.speechSynthesis.cancel();
    setSpeakingId(null);
  }, [isSupported]);

  return { isSupported, speakingId, speak, stop };
}
