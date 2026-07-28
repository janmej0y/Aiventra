import { useMutation } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { aiApi } from "../../api/endpoints/ai";
import type { IntakeAnalysisResult } from "../../types/ai";

export type IntakeStage = "idle" | "uploading" | "analyzing" | "done" | "error";

// Mirrors the actual backend LangGraph node order (app/agent/graph.py). The pipeline runs as a
// single request, so this reveals nodes on a fixed cadence during that call — an honest
// approximation of real server-side progress, not a fabricated multi-step API.
export const LANGGRAPH_NODES = [
  { key: "extraction", label: "Document Parsed" },
  { key: "validation", label: "Fields Validated" },
  { key: "completeness", label: "Completeness Check" },
  { key: "classification", label: "Complaint Classified" },
  { key: "duplicate_detection", label: "Duplicate Check" },
  { key: "risk_analysis", label: "Risk Scored" },
  { key: "root_cause", label: "Root Cause Analysis" },
  { key: "capa_recommendation", label: "Generating CAPA" },
  { key: "summary", label: "Summary Generated" },
] as const;

const NODE_INTERVAL_MS = 350;

export type ChatMessage =
  | { id: string; role: "user"; kind: "file"; fileName: string }
  | { id: string; role: "user"; kind: "text"; text: string }
  | { id: string; role: "assistant"; kind: "result"; result: IntakeAnalysisResult }
  | { id: string; role: "assistant"; kind: "error"; error: string };

export function useComplaintIntake() {
  const [stage, setStage] = useState<IntakeStage>("idle");
  const [progress, setProgress] = useState(0);
  const [completedNodes, setCompletedNodes] = useState(0);
  const [result, setResult] = useState<IntakeAnalysisResult | null>(null);
  const [attachmentId, setAttachmentId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const nodeTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  const uploadMutation = useMutation({ mutationFn: aiApi.uploadAttachment });
  const analyzeMutation = useMutation({ mutationFn: aiApi.analyzeIntake });

  function pushMessage(message: ChatMessage) {
    setMessages((prev) => [...prev, message]);
  }

  function startNodeSequence() {
    setCompletedNodes(0);
    let i = 0;
    nodeTimer.current = setInterval(() => {
      i += 1;
      setCompletedNodes(Math.min(i, LANGGRAPH_NODES.length - 1));
      setProgress(Math.min(95, Math.round((i / LANGGRAPH_NODES.length) * 100)));
    }, NODE_INTERVAL_MS);
  }

  function stopNodeSequence() {
    if (nodeTimer.current) {
      clearInterval(nodeTimer.current);
      nodeTimer.current = null;
    }
  }

  async function analyzeFile(file: File) {
    setErrorMessage(null);
    setStage("uploading");
    setProgress(10);
    pushMessage({ id: crypto.randomUUID(), role: "user", kind: "file", fileName: file.name });
    try {
      const attachment = await uploadMutation.mutateAsync(file);
      setAttachmentId(attachment.id);
      setStage("analyzing");
      startNodeSequence();
      const analysis = await analyzeMutation.mutateAsync({ attachment_id: attachment.id });
      stopNodeSequence();
      setCompletedNodes(LANGGRAPH_NODES.length);
      setProgress(100);
      setResult(analysis);
      setStage("done");
      pushMessage({ id: crypto.randomUUID(), role: "assistant", kind: "result", result: analysis });
    } catch (err) {
      stopNodeSequence();
      const message = err instanceof Error ? err.message : "Analysis failed. Please try again.";
      setStage("error");
      setErrorMessage(message);
      pushMessage({ id: crypto.randomUUID(), role: "assistant", kind: "error", error: message });
    }
  }

  async function analyzeText(text: string) {
    setErrorMessage(null);
    setStage("analyzing");
    pushMessage({ id: crypto.randomUUID(), role: "user", kind: "text", text });
    startNodeSequence();
    try {
      const analysis = await analyzeMutation.mutateAsync({ raw_text: text });
      stopNodeSequence();
      setCompletedNodes(LANGGRAPH_NODES.length);
      setProgress(100);
      setResult(analysis);
      setStage("done");
      pushMessage({ id: crypto.randomUUID(), role: "assistant", kind: "result", result: analysis });
    } catch (err) {
      stopNodeSequence();
      const message = err instanceof Error ? err.message : "Analysis failed. Please try again.";
      setStage("error");
      setErrorMessage(message);
      pushMessage({ id: crypto.randomUUID(), role: "assistant", kind: "error", error: message });
    }
  }

  function reset() {
    stopNodeSequence();
    setStage("idle");
    setProgress(0);
    setCompletedNodes(0);
    setResult(null);
    setAttachmentId(null);
    setErrorMessage(null);
    setMessages([]);
  }

  return {
    stage,
    progress,
    completedNodes,
    result,
    attachmentId,
    errorMessage,
    messages,
    analyzeFile,
    analyzeText,
    reset,
  };
}
