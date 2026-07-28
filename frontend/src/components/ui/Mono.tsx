import { Typography, type TypographyProps } from "@mui/material";
import { monoFontFamily } from "../../theme/tokens";

/**
 * Monospace text for IDs, batch numbers, dates, and confidence scores.
 * Defaults to a slightly muted weight (vs. full text.primary) so numeric/ID data visually
 * clusters as its own category when scanning a row — pass `color` explicitly to override.
 */
export function Mono({ sx, color, ...props }: TypographyProps<"span", { component?: "span" }>) {
  return (
    <Typography
      component="span"
      color={color}
      {...props}
      sx={{
        fontFamily: monoFontFamily,
        fontSize: "0.8125rem",
        fontVariantNumeric: "tabular-nums",
        ...(color ? {} : { opacity: 0.92 }),
        ...sx,
      }}
    />
  );
}
