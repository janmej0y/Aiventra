import { Box, IconButton, Paper, Stack, TextField, Typography } from "@mui/material";
import { useMutation } from "@tanstack/react-query";
import { Send, Sparkles } from "lucide-react";
import { useState } from "react";
import { aiApi } from "../../api/endpoints/ai";

interface ChatEntry {
  question: string;
  answer: string;
}

export function CopilotAskBox({ complaintId }: { complaintId: string }) {
  const [question, setQuestion] = useState("");
  const [history, setHistory] = useState<ChatEntry[]>([]);

  const askMutation = useMutation({
    mutationFn: (q: string) => aiApi.ask(complaintId, q),
    onSuccess: (res, q) => {
      setHistory((h) => [...h, { question: q, answer: res.answer }]);
      setQuestion("");
    },
  });

  return (
    <Paper variant="outlined" sx={{ borderRadius: 2, p: 2.5, mt: 3 }}>
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
        <Sparkles size={16} />
        <Typography variant="h5">Ask AI Copilot</Typography>
      </Stack>

      {history.length > 0 && (
        <Stack spacing={1.5} sx={{ mb: 2, maxHeight: 260, overflowY: "auto" }}>
          {history.map((entry, i) => (
            <Box key={i}>
              <Typography variant="body2" fontWeight={600}>
                {entry.question}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: "pre-wrap" }}>
                {entry.answer}
              </Typography>
            </Box>
          ))}
        </Stack>
      )}

      <Stack direction="row" spacing={1}>
        <TextField
          fullWidth
          size="small"
          placeholder="Ask anything about this complaint…"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && question.trim()) {
              askMutation.mutate(question);
            }
          }}
        />
        <IconButton
          color="primary"
          disabled={!question.trim() || askMutation.isPending}
          onClick={() => askMutation.mutate(question)}
        >
          <Send size={16} />
        </IconButton>
      </Stack>
      <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
        AI responses may contain errors. Please verify information.
      </Typography>
    </Paper>
  );
}
