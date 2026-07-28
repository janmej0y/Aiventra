import { useCallback, useEffect, useRef, useState } from "react";

// The Web Speech API's SpeechRecognition constructor isn't in TypeScript's lib.dom.d.ts yet
// (still prefixed in most engines), so the shape is declared locally rather than pulling in a
// third-party @types package for a handful of fields.
interface SpeechRecognitionResultLike {
  transcript: string;
  isFinal: boolean;
}
interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: ArrayLike<ArrayLike<SpeechRecognitionResultLike>>;
}
interface SpeechRecognitionLike extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: Event & { error?: string }) => void) | null;
  onend: (() => void) | null;
}

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/**
 * Wraps the browser's SpeechRecognition API (Chrome/Edge; unsupported in Firefox and most
 * Safari versions) for push-to-talk style dictation. `isSupported` lets callers hide the mic
 * affordance entirely on browsers without it, rather than showing a button that silently fails.
 */
export function useVoiceInput() {
  const [isSupported] = useState(() => getSpeechRecognitionCtor() !== null);
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const onFinalRef = useRef<((text: string) => void) | null>(null);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const start = useCallback((onFinal: (text: string) => void) => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setError("Voice input isn't supported in this browser. Try Chrome or Edge.");
      return;
    }

    setError(null);
    setInterimTranscript("");
    onFinalRef.current = onFinal;

    const recognition = new Ctor();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      let finalChunk = "";
      let interimChunk = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i][0];
        if (result.isFinal) {
          finalChunk += result.transcript;
        } else {
          interimChunk += result.transcript;
        }
      }
      if (finalChunk) {
        onFinalRef.current?.(finalChunk.trim());
      }
      setInterimTranscript(interimChunk);
    };

    recognition.onerror = (event) => {
      const err = (event as Event & { error?: string }).error;
      if (err === "no-speech") {
        setError("No speech detected. Try again.");
      } else if (err === "not-allowed" || err === "service-not-allowed") {
        setError("Microphone access was denied.");
      } else {
        setError("Voice input failed. Please try again.");
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      setInterimTranscript("");
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  }, []);

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  return { isSupported, isListening, interimTranscript, error, start, stop };
}
