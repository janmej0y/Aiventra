import {
  Box,
  Chip,
  IconButton,
  LinearProgress,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
  type SxProps,
  type Theme,
} from "@mui/material";
import {
  AlertCircle,
  File as FileIcon,
  Loader2,
  Mic,
  MicOff,
  Paperclip,
  Send,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useVoiceInput } from "../../hooks/useVoiceInput";
import { useVoiceOutput } from "../../hooks/useVoiceOutput";
import { elevation } from "../../theme/tokens";
import { LANGGRAPH_NODES, type ChatMessage, type IntakeStage } from "./useComplaintIntake";

interface Props {
  stage: IntakeStage;
  progress: number;
  completedNodes: number;
  messages: ChatMessage[];
  onFileSelected: (file: File) => void;
  onTextSubmit: (text: string) => void;
}

const FILE_TYPES = ["PDF", "DOCX", "TXT", "EML"];
const SUGGESTIONS = ["Analyze the last uploaded document", "Summarize this complaint in 2 lines"];
const THREAD_PAD = 1.75;

export function AIIntakeAssistant({
  stage,
  progress,
  completedNodes,
  messages,
  onFileSelected,
  onTextSubmit,
}: Props) {
  const [draft, setDraft] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [isScrollable, setIsScrollable] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const voiceInput = useVoiceInput();
  const voiceOutput = useVoiceOutput();

  const busy = stage === "uploading" || stage === "analyzing";
  const hasDraft = draft.trim().length > 0;

  function toggleVoiceInput() {
    if (voiceInput.isListening) {
      voiceInput.stop();
      return;
    }
    voiceInput.start((finalText) => {
      setDraft((prev) => (prev.trim() ? `${prev.trim()} ${finalText}` : finalText));
    });
  }

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const check = () => setIsScrollable(el.scrollHeight - el.scrollTop - el.clientHeight > 8);
    check();
    el.addEventListener("scroll", check);
    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", check);
      observer.disconnect();
    };
  }, [messages, busy]);

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) onFileSelected(file);
  }

  function submitDraft() {
    if (!hasDraft || busy) return;
    onTextSubmit(draft);
    setDraft("");
  }

  return (
    <Paper
      variant="outlined"
      sx={{
        borderRadius: 2,
        position: { xs: "static", lg: "sticky" },
        top: 72,
        borderTop: "2px solid",
        borderTopColor: "primary.main",
        display: "flex",
        flexDirection: "column",
        height: { xs: 560, lg: "calc(100vh - 96px)" },
        maxHeight: 920,
        overflow: "hidden",
        boxShadow: (theme) => (theme.palette.mode === "dark" ? elevation.dark : elevation.light),
      }}
    >
      {/* Header */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ px: 2, py: 1.5, borderBottom: "1px solid", borderColor: "divider", flexShrink: 0 }}
      >
        <Stack direction="row" alignItems="center" spacing={0.875}>
          <Box
            sx={{
              width: 26,
              height: 26,
              borderRadius: 1,
              bgcolor: "rgba(37,99,235,0.1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              fontSize: "0.9375rem",
              lineHeight: 1,
            }}
            aria-hidden
          >
            ✨
          </Box>
          <Typography variant="h5" sx={{ fontSize: "0.875rem", fontWeight: 700 }}>
            AI Complaint Intake Assistant
          </Typography>
        </Stack>
        <Chip label="BETA" size="small" color="primary" variant="outlined" sx={{ fontWeight: 700 }} />
      </Stack>

      {/* Message thread */}
      <Box sx={{ position: "relative", flex: 1, minHeight: 0 }}>
        <Box
          ref={scrollRef}
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          sx={{
            height: "100%",
            overflowY: "auto",
            p: THREAD_PAD,
            display: "flex",
            flexDirection: "column",
            gap: 1.5,
            bgcolor: dragActive ? "rgba(37,99,235,0.04)" : "transparent",
            outline: dragActive ? "2px dashed" : "none",
            outlineColor: "primary.main",
            outlineOffset: "-2px",
            transition: "background-color 100ms ease-out",
          }}
        >
          {messages.length === 0 && !busy && (
            <EmptyThread onBrowse={() => fileInputRef.current?.click()} />
          )}

          {messages.map((m) => (
            <MessageBubble key={m.id} message={m} voiceOutput={voiceOutput} />
          ))}

          {busy && (
            <AssistantBubble fullWidth>
              <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
                <Loader2 size={13} className="spin" color="#2563eb" />
                <Typography variant="body2" sx={{ fontSize: "0.75rem", fontWeight: 700 }}>
                  {stage === "uploading" ? "📄 Reading document…" : "🧠 Analyzing…"}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{ fontFamily: "'JetBrains Mono', monospace", color: "text.secondary", ml: "auto" }}
                >
                  {progress}%
                </Typography>
              </Stack>
              <LinearProgress
                variant="determinate"
                value={progress}
                sx={{ height: 3, borderRadius: 3, mb: 1.25 }}
              />
              <NodeProgressList
                currentIndex={stage === "uploading" ? -1 : completedNodes}
                active={stage === "analyzing"}
              />
            </AssistantBubble>
          )}
        </Box>

        {/* Fade hint indicating more content is scrolled above */}
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 20,
            pointerEvents: "none",
            opacity: isScrollable ? 1 : 0,
            transition: "opacity 150ms ease-out",
            background: (theme) =>
              `linear-gradient(to bottom, ${theme.palette.background.paper}, transparent)`,
          }}
        />
      </Box>

      {/* Composer */}
      <Box
        sx={{
          borderTop: "1px solid",
          borderColor: "divider",
          p: THREAD_PAD,
          flexShrink: 0,
          bgcolor: "action.hover",
        }}
      >
        {messages.length === 0 && (
          <Stack direction="row" spacing={0.75} sx={{ mb: 1, flexWrap: "wrap", gap: 0.75 }}>
            {SUGGESTIONS.map((s) => (
              <Chip
                key={s}
                label={s}
                size="small"
                variant="outlined"
                onClick={() => setDraft(s)}
                sx={{ fontSize: "0.6875rem", cursor: "pointer", bgcolor: "background.paper" }}
              />
            ))}
          </Stack>
        )}

        <Stack direction="row" spacing={0.625} sx={{ mb: 0.75 }}>
          {FILE_TYPES.map((t) => (
            <Chip
              key={t}
              label={t}
              size="small"
              variant="outlined"
              sx={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: "0.625rem",
                height: 18,
                bgcolor: "background.paper",
              }}
            />
          ))}
          <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.625rem", alignSelf: "center", ml: "auto" }}>
            Max 10MB
          </Typography>
        </Stack>

        <Stack
          direction="row"
          alignItems="flex-end"
          spacing={0.75}
          sx={{
            bgcolor: "background.paper",
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
            p: 0.5,
            "&:focus-within": { borderColor: "primary.main" },
            transition: "border-color 100ms ease-out",
          }}
        >
          <Tooltip title="Attach a complaint document">
            <IconButton
              size="small"
              onClick={() => fileInputRef.current?.click()}
              disabled={busy}
              sx={{ mb: 0.25 }}
            >
              <Paperclip size={16} />
            </IconButton>
          </Tooltip>
          {voiceInput.isSupported && (
            <Tooltip title={voiceInput.isListening ? "Stop listening" : "Dictate by voice"}>
              <IconButton
                size="small"
                onClick={toggleVoiceInput}
                disabled={busy}
                sx={{
                  mb: 0.25,
                  color: voiceInput.isListening ? "error.main" : undefined,
                  animation: voiceInput.isListening ? "aiventra-mic-pulse 1.4s ease-in-out infinite" : "none",
                }}
              >
                {voiceInput.isListening ? <MicOff size={16} /> : <Mic size={16} />}
              </IconButton>
            </Tooltip>
          )}
          <TextField
            fullWidth
            multiline
            maxRows={4}
            size="small"
            variant="standard"
            placeholder={
              voiceInput.isListening
                ? voiceInput.interimTranscript || "Listening…"
                : "Paste complaint text, or ask the assistant…"
            }
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submitDraft();
              }
            }}
            InputProps={{ disableUnderline: true }}
            sx={{ "& .MuiInputBase-root": { fontSize: "0.8125rem", py: 0.75 } }}
          />
          <Tooltip title="Send">
            <span>
              <IconButton
                size="small"
                onClick={submitDraft}
                disabled={!hasDraft || busy}
                sx={{
                  mb: 0.25,
                  bgcolor: hasDraft && !busy ? "primary.main" : "transparent",
                  color: hasDraft && !busy ? "primary.contrastText" : "text.disabled",
                  transition: "background-color 100ms ease-out, color 100ms ease-out",
                  "&:hover": {
                    bgcolor: hasDraft && !busy ? "primary.dark" : "action.hover",
                  },
                }}
              >
                <Send size={15} />
              </IconButton>
            </span>
          </Tooltip>
          <input
            ref={fileInputRef}
            type="file"
            hidden
            accept=".pdf,.docx,.txt,.eml"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onFileSelected(file);
              e.target.value = "";
            }}
          />
        </Stack>

        {voiceInput.error ? (
          <Typography
            variant="caption"
            sx={{ display: "block", mt: 0.75, textAlign: "center", fontSize: "0.625rem", color: "error.main" }}
          >
            {voiceInput.error}
          </Typography>
        ) : (
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: "block", mt: 0.75, textAlign: "center", fontSize: "0.625rem" }}
          >
            AI responses may contain errors. Please verify information.
          </Typography>
        )}
      </Box>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .spin { animation: spin 700ms linear infinite; }
      `}</style>
    </Paper>
  );
}

function EmptyThread({ onBrowse }: { onBrowse: () => void }) {
  return (
    <Box sx={{ flex: 1, display: "flex", p: 1 }}>
      <div className="tw:flex tw:flex-1 tw:flex-col tw:items-center tw:justify-center tw:rounded-md tw:border tw:border-dashed tw:border-slate-300 tw:px-6 tw:py-8 tw:text-center tw:dark:border-zinc-700">
        <div className="tw:mb-3 tw:text-2xl tw:opacity-70" aria-hidden>
          📋✨
        </div>
        <p className="tw:mb-1 tw:text-[13px] tw:font-bold tw:text-slate-700 tw:dark:text-zinc-200">
          Drop a complaint document, or start typing below
        </p>
        <p className="tw:text-xs tw:text-slate-500 tw:dark:text-zinc-500">
          I'll extract the fields and populate the form automatically —{" "}
          <button
            type="button"
            onClick={onBrowse}
            className="tw:cursor-pointer tw:border-0 tw:bg-transparent tw:p-0 tw:font-mono tw:font-semibold tw:text-blue-600 tw:dark:text-blue-400"
          >
            browse a file
          </button>{" "}
          to get started.
        </p>
      </div>
    </Box>
  );
}

function UserBubble({ children }: { children: React.ReactNode }) {
  return (
    <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
      <Box
        sx={{
          maxWidth: "85%",
          bgcolor: "primary.main",
          color: "primary.contrastText",
          borderRadius: 1.5,
          borderBottomRightRadius: 4,
          px: 1.5,
          py: 1,
        }}
      >
        {children}
      </Box>
    </Box>
  );
}

function AssistantBubble({
  children,
  fullWidth,
  sx,
}: {
  children: React.ReactNode;
  fullWidth?: boolean;
  sx?: SxProps<Theme>;
}) {
  return (
    <Box sx={{ display: "flex", justifyContent: "flex-start" }}>
      <Box
        sx={[
          {
            maxWidth: "92%",
            width: fullWidth ? "100%" : "auto",
            bgcolor: "background.paper",
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 1.5,
            borderBottomLeftRadius: 4,
            px: 1.5,
            py: 1,
          },
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
      >
        {children}
      </Box>
    </Box>
  );
}

function MessageBubble({
  message,
  voiceOutput,
}: {
  message: ChatMessage;
  voiceOutput: ReturnType<typeof useVoiceOutput>;
}) {
  if (message.role === "user" && message.kind === "file") {
    return (
      <UserBubble>
        <Stack direction="row" alignItems="center" spacing={0.75}>
          <FileIcon size={13} />
          <Typography variant="body2" sx={{ fontSize: "0.75rem", fontWeight: 500 }}>
            {message.fileName}
          </Typography>
        </Stack>
      </UserBubble>
    );
  }

  if (message.role === "user" && message.kind === "text") {
    return (
      <UserBubble>
        <Typography variant="body2" sx={{ fontSize: "0.75rem", whiteSpace: "pre-wrap" }}>
          {message.text}
        </Typography>
      </UserBubble>
    );
  }

  if (message.role === "assistant" && message.kind === "error") {
    return (
      <AssistantBubble
        sx={{
          bgcolor: (theme) => (theme.palette.mode === "dark" ? "rgba(248,113,113,0.08)" : "rgba(220,38,38,0.05)"),
          borderColor: (theme) => (theme.palette.mode === "dark" ? "rgba(248,113,113,0.35)" : "rgba(220,38,38,0.3)"),
        }}
      >
        <Stack direction="row" spacing={0.75} alignItems="flex-start">
          <AlertCircle size={14} color="#dc2626" style={{ flexShrink: 0, marginTop: 1 }} />
          <Typography variant="body2" sx={{ fontSize: "0.75rem", color: "#b91c1c", fontWeight: 600 }}>
            {message.error}
          </Typography>
        </Stack>
      </AssistantBubble>
    );
  }

  // assistant result
  const { result } = message;
  const severity = result.classification.initial_severity;
  const isCritical = severity === "critical";
  const isMajor = severity === "major";
  const accentColor = isCritical ? "#dc2626" : isMajor ? "#d97706" : "#059669";
  const emoji = isCritical ? "🚨" : isMajor ? "⚠️" : "✅";

  const f = result.extracted_fields;
  const quickFacts = [
    f.customer_name,
    f.product_name,
    f.batch_lot_number ? `batch ${f.batch_lot_number}` : null,
  ].filter(Boolean);

  const speechText = [
    `${severity ?? "Unclassified"} severity, ${result.classification.complaint_type?.replace(/_/g, " ") ?? "uncategorized issue"}.`,
    result.summary,
    result.risk_assessment?.reasoning ? `Risk assessment: ${result.risk_assessment.reasoning}` : null,
  ]
    .filter(Boolean)
    .join(" ");
  const isSpeaking = voiceOutput.speakingId === message.id;

  return (
    <AssistantBubble
      fullWidth
      sx={
        isCritical
          ? {
              bgcolor: (theme) => (theme.palette.mode === "dark" ? "rgba(248,113,113,0.08)" : "rgba(220,38,38,0.05)"),
              borderColor: (theme) => (theme.palette.mode === "dark" ? "rgba(248,113,113,0.35)" : "rgba(220,38,38,0.3)"),
            }
          : undefined
      }
    >
      <Stack direction="row" alignItems="flex-start" spacing={0.75} sx={{ mb: 0.75 }}>
        <Stack direction="row" spacing={0.75} alignItems="flex-start" sx={{ flex: 1, minWidth: 0 }}>
          <Box component="span" sx={{ fontSize: "0.8125rem", lineHeight: 1.4, flexShrink: 0 }} aria-hidden>
            {emoji}
          </Box>
          <Box>
            <Typography variant="body2" sx={{ fontSize: "0.75rem", fontWeight: 600 }}>
              <Box component="span" sx={{ color: accentColor, fontWeight: 700, textTransform: "capitalize" }}>
                {severity ?? "Unclassified"}
              </Box>{" "}
              — {result.classification.complaint_type?.replace(/_/g, " ") ?? "uncategorized issue"}
              {quickFacts.length > 0 && (
                <Box component="span" sx={{ fontWeight: 400, color: "text.secondary" }}>
                  {" "}
                  ({quickFacts.join(" · ")})
                </Box>
              )}
            </Typography>
          </Box>
        </Stack>
        {voiceOutput.isSupported && (
          <Tooltip title={isSpeaking ? "Stop reading" : "Read aloud"}>
            <IconButton
              size="small"
              onClick={() => (isSpeaking ? voiceOutput.stop() : voiceOutput.speak(message.id, speechText))}
              sx={{ flexShrink: 0, mt: -0.25 }}
            >
              {isSpeaking ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </IconButton>
          </Tooltip>
        )}
      </Stack>

      {result.summary && (
        <Typography variant="body2" sx={{ fontSize: "0.75rem", color: "text.secondary", lineHeight: 1.5, mb: 0.75 }}>
          {result.summary}
        </Typography>
      )}

      {result.risk_assessment?.reasoning && (
        <Typography
          variant="caption"
          sx={{ display: "block", fontSize: "0.6875rem", color: "text.secondary", lineHeight: 1.5, mb: 0.75 }}
        >
          <b>Risk:</b> {result.risk_assessment.reasoning}
        </Typography>
      )}

      <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.6875rem" }}>
        Form updated below with the extracted details.
      </Typography>
    </AssistantBubble>
  );
}

// Terminal-style extraction log — the LangGraph node sequence rendered as if it were server
// stdout, matching the "technical drop zone" the workstation brief calls for.
function NodeProgressList({ currentIndex, active }: { currentIndex: number; active: boolean }) {
  return (
    <div className="tw:rounded-md tw:bg-slate-900 tw:p-3 tw:font-mono tw:text-xs tw:dark:bg-black">
      {LANGGRAPH_NODES.map((node, i) => {
        const done = i < currentIndex || (!active && currentIndex >= LANGGRAPH_NODES.length - 1);
        const isCurrent = active && i === currentIndex;
        const pending = !done && !isCurrent;
        return (
          <div
            key={node.key}
            className={`tw:flex tw:items-center tw:gap-2 tw:py-0.5 ${pending ? "tw:opacity-40" : "tw:opacity-100"}`}
          >
            <span className="tw:w-3 tw:shrink-0 tw:text-center">
              {done ? (
                <span className="tw:text-emerald-400">✓</span>
              ) : isCurrent ? (
                <Loader2 size={11} className="spin" style={{ display: "inline", color: "#60a5fa" }} />
              ) : (
                <span className="tw:text-slate-600">·</span>
              )}
            </span>
            <span className={done ? "tw:text-slate-200" : isCurrent ? "tw:text-blue-400" : "tw:text-slate-500"}>
              {node.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
