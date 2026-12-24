import { brandColors, brandFontFamily, brandType } from "../../theme/brandTokens";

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

// Elemed brand styles for the summary cards, used only inside BrandAppScope.
export const SUMMARY_CARD_BRAND = {
  CARD: { borderRadius: "16px", border: `1px solid ${brandColors.line}`, boxShadow: "none" },
  TITLE: { fontFamily: brandFontFamily, fontSize: "16px", fontWeight: 500, lineHeight: 1.4, color: brandColors.slate },
  VALUE: { fontFamily: brandFontFamily, ...brandType.h1, color: brandColors.ink },
  ACTION: { fontFamily: brandFontFamily, fontSize: "15px", fontWeight: 600, color: brandColors.iris700, disabledColor: brandColors.waiting },
};
