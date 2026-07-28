import {
  Dialog,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ListSubheader,
  TextField,
  Typography,
} from "@mui/material";
import { Clock, FilePlus, Search, type LucideIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { setCommandPaletteOpen } from "../../app/uiSlice";
import { navItems } from "./navConfig";

interface Action {
  id: string;
  label: string;
  path: string;
  icon: LucideIcon;
  section: "Actions" | "Navigate";
}

const RECENTS_KEY = "aiventra_command_palette_recents";
const MAX_RECENTS = 4;

function loadRecents(): string[] {
  try {
    return JSON.parse(localStorage.getItem(RECENTS_KEY) ?? "[]");
  } catch {
    return [];
  }
}

function saveRecent(id: string) {
  const current = loadRecents().filter((r) => r !== id);
  current.unshift(id);
  localStorage.setItem(RECENTS_KEY, JSON.stringify(current.slice(0, MAX_RECENTS)));
}

/** Bold the substring of `label` that matches `query`, case-insensitively. */
function HighlightedLabel({ label, query }: { label: string; query: string }) {
  if (!query.trim()) return <>{label}</>;
  const index = label.toLowerCase().indexOf(query.toLowerCase());
  if (index === -1) return <>{label}</>;
  return (
    <>
      {label.slice(0, index)}
      <Typography component="span" sx={{ fontWeight: 700, color: "primary.main" }}>
        {label.slice(index, index + query.length)}
      </Typography>
      {label.slice(index + query.length)}
    </>
  );
}

export function CommandPalette() {
  const dispatch = useAppDispatch();
  const open = useAppSelector((s) => s.ui.commandPaletteOpen);
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [recentIds, setRecentIds] = useState<string[]>([]);

  useEffect(() => {
    if (open) setRecentIds(loadRecents());
  }, [open]);

  const close = () => {
    dispatch(setCommandPaletteOpen(false));
    setQuery("");
  };

  useEffect(() => {
    function handler(e: KeyboardEvent) {
      const isMod = e.metaKey || e.ctrlKey;
      if (isMod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        dispatch(setCommandPaletteOpen(!open));
      }
      if (e.key === "Escape" && open) close();
    }
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const actions: Action[] = useMemo(
    () => [
      { id: "new-complaint", label: "New Complaint", path: "/complaints/new", icon: FilePlus, section: "Actions" },
      ...navItems.map((n) => ({
        id: n.path,
        label: n.label,
        path: n.path,
        icon: n.icon,
        section: "Navigate" as const,
      })),
    ],
    []
  );

  const filtered = actions.filter((a) => a.label.toLowerCase().includes(query.toLowerCase()));
  const recents = !query.trim()
    ? (recentIds.map((id) => actions.find((a) => a.id === id)).filter(Boolean) as Action[])
    : [];

  const sections: { title: string; items: Action[] }[] = query.trim()
    ? [{ title: "Results", items: filtered }]
    : [
        ...(recents.length ? [{ title: "Recent", items: recents }] : []),
        { title: "Actions", items: actions.filter((a) => a.section === "Actions") },
        { title: "Navigate", items: actions.filter((a) => a.section === "Navigate") },
      ];

  const totalResults = sections.reduce((sum, s) => sum + s.items.length, 0);

  function handleSelect(action: Action) {
    saveRecent(action.id);
    navigate(action.path);
    close();
  }

  return (
    <Dialog open={open} onClose={close} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 2 } }}>
      <TextField
        autoFocus
        fullWidth
        placeholder="Type a command or search…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        variant="standard"
        InputProps={{
          disableUnderline: true,
          startAdornment: <Search size={16} style={{ marginRight: 10, opacity: 0.5 }} />,
        }}
        sx={{ px: 2, py: 1.5, borderBottom: "1px solid", borderColor: "divider" }}
      />
      <List sx={{ py: 0.5, maxHeight: 360, overflowY: "auto" }}>
        {sections.map(
          (section) =>
            section.items.length > 0 && (
              <li key={section.title}>
                <ul style={{ padding: 0, margin: 0 }}>
                  <ListSubheader
                    sx={{
                      fontSize: "0.6875rem",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: "0.04em",
                      lineHeight: "28px",
                      bgcolor: "transparent",
                    }}
                  >
                    {section.title}
                  </ListSubheader>
                  {section.items.map((action) => {
                    const Icon = section.title === "Recent" ? Clock : action.icon;
                    return (
                      <ListItemButton key={action.id} onClick={() => handleSelect(action)}>
                        <ListItemIcon sx={{ minWidth: 34 }}>
                          <Icon size={16} />
                        </ListItemIcon>
                        <ListItemText
                          primaryTypographyProps={{ fontSize: "0.8125rem" }}
                          primary={<HighlightedLabel label={action.label} query={query} />}
                        />
                      </ListItemButton>
                    );
                  })}
                </ul>
              </li>
            )
        )}
        {totalResults === 0 && <ListItemText sx={{ px: 2, py: 1 }} secondary="No matching commands" />}
      </List>
    </Dialog>
  );
}
