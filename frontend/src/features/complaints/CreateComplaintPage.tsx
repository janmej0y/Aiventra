import { zodResolver } from "@hookform/resolvers/zod";
import {
  Box,
  Button,
  Chip,
  Grid,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { useMutation } from "@tanstack/react-query";
import { RotateCcw, Save } from "lucide-react";
import { useEffect, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { complaintsApi } from "../../api/endpoints/complaints";
import { PageHeader } from "../../components/ui/PageHeader";
import { useAppDispatch } from "../../app/hooks";
import { pushToast } from "../../app/uiSlice";
import {
  COMPLAINT_TYPE_LABELS,
  PRIORITY_LABELS,
  SEVERITY_LABELS,
} from "../../types/enums";
import { AIFieldTag } from "./AIFieldTag";
import { AIIntakeAssistant } from "./AIIntakeAssistant";
import { AICopilotSummaryPanel } from "../copilot/AICopilotSummaryPanel";
import { useComplaintIntake } from "./useComplaintIntake";

const schema = z.object({
  source: z.string(),
  customer_name: z.string().optional(),
  customer_email: z.string().optional(),
  product_name: z.string().optional(),
  product_strength_grade: z.string().optional(),
  batch_lot_number: z.string().optional(),
  manufacturing_date: z.string().optional(),
  expiry_date: z.string().optional(),
  quantity_affected: z.string().optional(),
  quantity_unit: z.string().optional(),
  complaint_type: z.string(),
  complaint_date: z.string().min(1, "Complaint date is required"),
  description: z.string().min(1, "Description is required"),
  severity: z.string().optional(),
  priority: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;
type FieldName = keyof FormValues;

const DEFAULTS: FormValues = {
  source: "manual",
  customer_name: "",
  customer_email: "",
  product_name: "",
  product_strength_grade: "",
  batch_lot_number: "",
  manufacturing_date: "",
  expiry_date: "",
  quantity_affected: "",
  quantity_unit: "",
  complaint_type: "other",
  complaint_date: new Date().toISOString().slice(0, 10),
  description: "",
  severity: "",
  priority: "",
};

const AWAITING = "Awaiting AI extraction…";

export default function CreateComplaintPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { stage, progress, completedNodes, result, attachmentId, messages, analyzeFile, analyzeText } =
    useComplaintIntake();

  const { control, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: DEFAULTS,
  });

  // Before the AI has run, fields render muted with an "Awaiting AI extraction…" placeholder.
  // Once a result lands, fields become normal, editable, AI-populated inputs — each one tagged
  // with the pipeline's confidence so the investigator knows what to double-check.
  const awaitingExtraction = !result;
  const confidence = result?.risk_assessment?.confidence ?? null;

  // Fields the AI actually managed to extract — used to decide which ones earn a confidence tag.
  const aiFilledFields = useMemo(() => {
    if (!result) return new Set<FieldName>();
    const f = result.extracted_fields;
    const filled = new Set<FieldName>();
    if (f.customer_name) filled.add("customer_name");
    if (f.product_name) filled.add("product_name");
    if (f.product_strength_grade) filled.add("product_strength_grade");
    if (f.batch_lot_number) filled.add("batch_lot_number");
    if (f.manufacturing_date) filled.add("manufacturing_date");
    if (f.expiry_date) filled.add("expiry_date");
    if (f.quantity_affected != null) filled.add("quantity_affected");
    if (f.description) filled.add("description");
    if (result.classification.complaint_type) filled.add("complaint_type");
    if (result.classification.initial_severity) filled.add("severity");
    if (result.classification.initial_priority) filled.add("priority");
    return filled;
  }, [result]);

  function applyResultToForm() {
    if (!result) return;
    const f = result.extracted_fields;
    reset({
      source: attachmentId ? "pdf" : "manual",
      customer_name: f.customer_name ?? "",
      customer_email: f.customer_email ?? "",
      product_name: f.product_name ?? "",
      product_strength_grade: f.product_strength_grade ?? "",
      batch_lot_number: f.batch_lot_number ?? "",
      manufacturing_date: f.manufacturing_date ?? "",
      expiry_date: f.expiry_date ?? "",
      quantity_affected: f.quantity_affected != null ? String(f.quantity_affected) : "",
      quantity_unit: f.quantity_unit ?? "",
      complaint_type: result.classification.complaint_type ?? "other",
      complaint_date: f.complaint_date ?? new Date().toISOString().slice(0, 10),
      description: f.description ?? "",
      severity: result.classification.initial_severity ?? "",
      priority: result.classification.initial_priority ?? "",
    });
  }

  // Auto-apply once when a new AI result lands; the "Apply to Form" button in the Copilot panel
  // lets the investigator snap back to these values later if they've since edited fields by hand.
  useEffect(() => {
    applyResultToForm();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);

  const createMutation = useMutation({
    mutationFn: complaintsApi.create,
    onSuccess: (complaint) => {
      dispatch(pushToast({ severity: "success", message: `Complaint ${complaint.complaint_number} logged successfully.` }));
      navigate(`/complaints/${complaint.id}`);
    },
    onError: () => {
      dispatch(pushToast({ severity: "error", message: "Failed to save complaint. Please check the form and try again." }));
    },
  });

  const onSubmit = (values: FormValues) => {
    createMutation.mutate({
      source: values.source as never,
      customer_name: values.customer_name || null,
      customer_email: values.customer_email || null,
      product_name: values.product_name || null,
      product_strength_grade: values.product_strength_grade || null,
      batch_lot_number: values.batch_lot_number || null,
      manufacturing_date: values.manufacturing_date || null,
      expiry_date: values.expiry_date || null,
      quantity_affected: values.quantity_affected ? Number(values.quantity_affected) : null,
      quantity_unit: values.quantity_unit || null,
      complaint_type: values.complaint_type as never,
      complaint_date: values.complaint_date,
      description: values.description,
      severity: (values.severity || null) as never,
      priority: (values.priority || null) as never,
      attachment_ids: attachmentId ? [attachmentId] : [],
    });
  };

  const handleReset = () => reset(DEFAULTS);

  // Ctrl/Cmd+S saves, Esc resets — standard enterprise-form shortcuts for QA engineers who
  // live in this form all day and don't want to reach for the mouse.
  useEffect(() => {
    function handler(e: KeyboardEvent) {
      const isMod = e.metaKey || e.ctrlKey;
      if (isMod && e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleSubmit(onSubmit)();
      }
      if (e.key === "Escape") {
        handleReset();
      }
    }
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handleSubmit]);

  return (
    <Box>
      <PageHeader
        title="Log Customer Complaint"
        subtitle="API & FDF Quality Assurance Module"
        actions={
          <>
            <ShortcutHint keys="Ctrl+S" label="Save" />
            <ShortcutHint keys="Esc" label="Reset" />
            <Chip label="Pending Triage" size="small" color="warning" variant="outlined" />
          </>
        }
      />

      <Grid container spacing={2.5} alignItems="flex-start">
        <Grid size={{ xs: 12, lg: 6.5 }}>
          <Paper variant="outlined" sx={{ borderRadius: 2, p: 2.5 }}>
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <Stack spacing={2.5}>
                <FormSection title="1. Origin & Customer Details">
                  <Grid container spacing={1.5}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <FieldLabel label="Complaint Source" aiFilled={false} confidence={null} />
                      <Controller
                        name="source"
                        control={control}
                        render={({ field }) => (
                          <TextField {...field} select size="small" fullWidth>
                            {["manual", "email", "pdf", "phone", "portal", "image"].map((s) => (
                              <MenuItem key={s} value={s}>
                                {s[0].toUpperCase() + s.slice(1)}
                              </MenuItem>
                            ))}
                          </TextField>
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <FieldLabel label="Customer Name" aiFilled={aiFilledFields.has("customer_name")} confidence={confidence} />
                      <Controller
                        name="customer_name"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            size="small"
                            fullWidth
                            placeholder={awaitingExtraction ? AWAITING : undefined}
                          />
                        )}
                      />
                    </Grid>
                  </Grid>
                </FormSection>

                <FormSection title="2. Product & Batch Identification">
                  <Grid container spacing={1.5}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <FieldLabel label="Product Name" aiFilled={aiFilledFields.has("product_name")} confidence={confidence} />
                      <Controller
                        name="product_name"
                        control={control}
                        render={({ field }) => (
                          <TextField {...field} size="small" fullWidth placeholder={awaitingExtraction ? AWAITING : undefined} />
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <FieldLabel label="Product Strength/Grade" aiFilled={aiFilledFields.has("product_strength_grade")} confidence={confidence} />
                      <Controller
                        name="product_strength_grade"
                        control={control}
                        render={({ field }) => (
                          <TextField {...field} size="small" fullWidth placeholder={awaitingExtraction ? AWAITING : undefined} />
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <FieldLabel label="Batch/Lot Number" aiFilled={aiFilledFields.has("batch_lot_number")} confidence={confidence} />
                      <Controller
                        name="batch_lot_number"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            size="small"
                            fullWidth
                            placeholder={awaitingExtraction ? AWAITING : undefined}
                            slotProps={{ htmlInput: { style: { fontFamily: "'JetBrains Mono', monospace", fontSize: "0.8125rem" } } }}
                          />
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <FieldLabel label="Manufacturing Date" aiFilled={aiFilledFields.has("manufacturing_date")} confidence={confidence} />
                      <Controller
                        name="manufacturing_date"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            type="date"
                            size="small"
                            fullWidth
                            InputLabelProps={{ shrink: true }}
                            placeholder={awaitingExtraction ? AWAITING : undefined}
                          />
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <FieldLabel label="Expiry Date" aiFilled={aiFilledFields.has("expiry_date")} confidence={confidence} />
                      <Controller
                        name="expiry_date"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            type="date"
                            size="small"
                            fullWidth
                            InputLabelProps={{ shrink: true }}
                            placeholder={awaitingExtraction ? AWAITING : undefined}
                          />
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <FieldLabel label="Quantity Affected" aiFilled={aiFilledFields.has("quantity_affected")} confidence={confidence} />
                      <Stack direction="row" spacing={1}>
                        <Controller
                          name="quantity_affected"
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              type={awaitingExtraction ? "text" : "number"}
                              size="small"
                              fullWidth
                              placeholder={awaitingExtraction ? AWAITING : undefined}
                            />
                          )}
                        />
                        <Controller
                          name="quantity_unit"
                          control={control}
                          render={({ field }) => <TextField {...field} label="Unit" size="small" sx={{ width: 90 }} />}
                        />
                      </Stack>
                    </Grid>
                  </Grid>
                </FormSection>

                <FormSection title="3. Complaint Details">
                  <Grid container spacing={1.5}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <FieldLabel label="Complaint Type" aiFilled={aiFilledFields.has("complaint_type")} confidence={confidence} />
                      <Controller
                        name="complaint_type"
                        control={control}
                        render={({ field }) => (
                          <TextField {...field} select size="small" fullWidth>
                            {Object.entries(COMPLAINT_TYPE_LABELS).map(([value, label]) => (
                              <MenuItem key={value} value={value}>
                                {label}
                              </MenuItem>
                            ))}
                          </TextField>
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <FieldLabel label="Complaint Date" aiFilled={false} confidence={null} />
                      <Controller
                        name="complaint_date"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            type="date"
                            size="small"
                            fullWidth
                            error={!!errors.complaint_date}
                            helperText={errors.complaint_date?.message}
                          />
                        )}
                      />
                    </Grid>
                    <Grid size={12}>
                      <FieldLabel label="Detailed Complaint Description" aiFilled={aiFilledFields.has("description")} confidence={confidence} />
                      <Controller
                        name="description"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            size="small"
                            fullWidth
                            multiline
                            minRows={3}
                            error={!!errors.description}
                            helperText={errors.description?.message}
                            placeholder={awaitingExtraction ? AWAITING : undefined}
                          />
                        )}
                      />
                    </Grid>
                  </Grid>
                </FormSection>

                <FormSection title="4. Initial Assessment & Priority">
                  <Grid container spacing={1.5}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <FieldLabel label="Initial Severity" aiFilled={aiFilledFields.has("severity")} confidence={confidence} />
                      <Controller
                        name="severity"
                        control={control}
                        render={({ field }) => (
                          <TextField {...field} select size="small" fullWidth SelectProps={{ displayEmpty: true }}>
                            <MenuItem value="">
                              <Typography variant="body2" color="text.secondary" sx={{ fontStyle: "italic" }}>
                                {AWAITING}
                              </Typography>
                            </MenuItem>
                            {Object.entries(SEVERITY_LABELS).map(([value, label]) => (
                              <MenuItem key={value} value={value}>
                                {label}
                              </MenuItem>
                            ))}
                          </TextField>
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <FieldLabel label="Priority" aiFilled={aiFilledFields.has("priority")} confidence={confidence} />
                      <Controller
                        name="priority"
                        control={control}
                        render={({ field }) => (
                          <TextField {...field} select size="small" fullWidth SelectProps={{ displayEmpty: true }}>
                            <MenuItem value="">
                              <Typography variant="body2" color="text.secondary" sx={{ fontStyle: "italic" }}>
                                {AWAITING}
                              </Typography>
                            </MenuItem>
                            {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
                              <MenuItem key={value} value={value}>
                                {label}
                              </MenuItem>
                            ))}
                          </TextField>
                        )}
                      />
                    </Grid>
                  </Grid>
                </FormSection>

                <Stack direction="row" justifyContent="space-between">
                  <Button
                    type="button"
                    variant="text"
                    color="inherit"
                    startIcon={<RotateCcw size={14} />}
                    onClick={handleReset}
                  >
                    Reset Form
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    startIcon={<Save size={15} />}
                    disabled={createMutation.isPending}
                  >
                    {createMutation.isPending ? "Saving…" : "Save Complaint"}
                  </Button>
                </Stack>
              </Stack>
            </form>
          </Paper>

          {result && (
            <Box sx={{ mt: 2.5 }}>
              <AICopilotSummaryPanel analysis={result} onApplyToForm={applyResultToForm} />
            </Box>
          )}
        </Grid>

        <Grid size={{ xs: 12, lg: 5.5 }}>
          <AIIntakeAssistant
            stage={stage}
            progress={progress}
            completedNodes={completedNodes}
            messages={messages}
            onFileSelected={analyzeFile}
            onTextSubmit={analyzeText}
          />
        </Grid>
      </Grid>
    </Box>
  );
}

function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Box>
      <Typography
        variant="h6"
        sx={{
          mb: 1.25,
          fontWeight: 800,
          color: "primary.main",
          letterSpacing: "0.04em",
        }}
      >
        {title}
      </Typography>
      {children}
    </Box>
  );
}

function FieldLabel({
  label,
  aiFilled,
  confidence,
}: {
  label: string;
  aiFilled: boolean;
  confidence: number | null;
}) {
  return (
    <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 0.375 }}>
      <Typography
        variant="caption"
        sx={{ fontSize: "0.75rem", fontWeight: 700, color: "text.primary" }}
      >
        {label}
      </Typography>
      {aiFilled && confidence != null && <AIFieldTag confidence={confidence} />}
    </Stack>
  );
}

function ShortcutHint({ keys, label }: { keys: string; label: string }) {
  return (
    <Tooltip title={label}>
      <Box
        sx={{
          display: { xs: "none", sm: "inline-flex" },
          alignItems: "center",
          px: 0.75,
          py: 0.25,
          borderRadius: 1,
          border: "1px solid",
          borderColor: "divider",
          bgcolor: "action.hover",
        }}
      >
        <Typography sx={{ fontSize: "0.6875rem", fontFamily: "'JetBrains Mono', monospace", color: "text.secondary" }}>
          {keys}
        </Typography>
      </Box>
    </Tooltip>
  );
}
