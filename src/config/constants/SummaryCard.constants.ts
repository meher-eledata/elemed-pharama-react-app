import { brandColors, brandFontFamily } from "../../theme/brandTokens";

export const SUMMARY_CARD_CONSTANTS = {
    BORDER_RADIUS: "1.5rem", // 24px = 1.5rem
    BORDER_COLOR: "#CBD5E1",
  
    TITLE: {
      FONT_FAMILY: "lexend",
      FONT_WEIGHT: "500",
      COLOR: "#475569",
      SIZE: "1.125rem", // 18px = 1.125rem
    },
  
    VALUE: {
      FONT_FAMILY: "lexend",
      FONT_WEIGHT: "400",
      FONT_SIZE: "2rem", // 32px = 2rem
    },
  
    TREND: {
      ICON_SIZE: 16,
      UP_COLOR: "green",
      DOWN_COLOR: "red",
    },
  
    ACTION: {
      FONT_FAMILY: "lexend",
      ENABLED_COLOR: "#5C17E5",
      DISABLED_COLOR: "#94A3B8",
    },
  };

// Elemed brand styles for the summary cards, used only inside BrandAppScope:
// an optional 34px icon beside the title, then the value (in its accent
// colour) and the action on one row.
export const SUMMARY_CARD_BRAND = {
  CARD: { borderRadius: "16px", border: `1px solid ${brandColors.line}`, boxShadow: "none", height: "100%", boxSizing: "border-box" },
  CONTENT: { padding: "18px 20px 12px", "&:last-child": { paddingBottom: "12px" }, display: "flex", flexDirection: "column", gap: "10px" },
  TITLE_ROW: { display: "flex", alignItems: "center", gap: "12px" },
  TITLE: { fontFamily: brandFontFamily, fontSize: "16px", fontWeight: 600, lineHeight: 1.3, color: brandColors.ink, m: 0 },
  VALUE_ROW: { gap: "12px", minHeight: "44px" },
  VALUE: { fontFamily: brandFontFamily, fontSize: "32px", lineHeight: 1.2, fontWeight: 700, fontVariantNumeric: "tabular-nums" },
  ACTION: {
    fontFamily: brandFontFamily,
    fontSize: "15px",
    fontWeight: 600,
    minHeight: "44px",
    display: "inline-flex",
    alignItems: "center",
    color: brandColors.iris700,
    disabledColor: brandColors.waiting,
  },
};
