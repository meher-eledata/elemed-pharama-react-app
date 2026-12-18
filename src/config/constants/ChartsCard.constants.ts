import { brandColors, brandFontFamily } from "../../theme/brandTokens";

export const DASHBOARD_CONSTANTS = {
    CARD: {
      WIDTH: "100%",
      MAX_WIDTH: 520,
      FLEX: "1 1 22.5rem", // 360px = 22.5rem
      BORDER_RADIUS: "1.25rem", // 20px = 1.25rem
      MARGIN_TOP: "4rem", // 64px = 4rem
    },
    CHART: {
      HEIGHT: 160,
      GRID_COLOR: "#E6EDF7",
      GRID_WIDTH: 3,
      FONT_FAMILY: "lexend",
    },
  };

// Elemed brand styles for the chart cards, used only inside BrandAppScope.
export const CHART_CARD_BRAND = {
  CARD_RADIUS: "16px",
  GRID_COLOR: brandColors.line,
  GRID_WIDTH: 1,
  X_TICK: { fill: brandColors.slate, fontSize: 11, fontWeight: 500 },
  Y_TICK: { fill: brandColors.slate, fontSize: 10, fontWeight: 500 },
  TITLE: { fontFamily: brandFontFamily, fontSize: "14px", fontWeight: 500, lineHeight: 1.4, color: brandColors.slate },
  METRIC: { fontFamily: brandFontFamily, fontSize: "28px", fontWeight: 700, lineHeight: 1.2, letterSpacing: "-0.01em", color: brandColors.ink },
  ACTION: { fontFamily: brandFontFamily, fontSize: "14px", fontWeight: 600, color: brandColors.iris700 },
};
