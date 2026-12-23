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

// Elemed brand styles for the chart cards, used only inside BrandAppScope:
// a white chart over an iris-100 footer band with the total.
export const CHART_CARD_BRAND = {
  CARD: { borderRadius: "16px", overflow: "hidden", display: "flex", flexDirection: "column" },
  CHART_PADDING: "18px 14px 10px",
  // Plot inset close to the mockup's 400 x 162 chart: y labels end 8px left of
  // the plot, x labels 24px under it. The top and right margins are the room
  // x-charts needs to show the top y label and the last date in full.
  HEIGHT: 162,
  MARGIN: { top: 18, right: 22, bottom: 0, left: 12 },
  Y_AXIS_WIDTH: 40,
  X_AXIS_HEIGHT: 30,
  // Puts the x labels ~24px under the plot (the tick itself is hidden by CSS).
  X_TICK_SIZE: 10,
  LINE_WIDTH: 2.5,
  AREA_OPACITY: 0.6,
  GRID_COLOR: brandColors.line,
  GRID_WIDTH: 1,
  X_TICK: { fill: brandColors.slate, fontSize: 11.5, fontWeight: 400 },
  Y_TICK: { fill: brandColors.slate, fontSize: 11.5, fontWeight: 400 },
  FOOTER: {
    backgroundColor: brandColors.iris100,
    padding: "14px 20px 12px",
    display: "flex",
    flexWrap: "wrap",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: "4px 16px",
    flex: 1,
  },
  TITLE: { fontFamily: brandFontFamily, fontSize: "15px", fontWeight: 500, lineHeight: 1.5, color: brandColors.slate },
  METRIC: { fontFamily: brandFontFamily, fontSize: "30px", fontWeight: 700, lineHeight: 1.2, fontVariantNumeric: "tabular-nums", color: brandColors.ink },
  ACTION: {
    fontFamily: brandFontFamily,
    fontSize: "15px",
    fontWeight: 600,
    color: brandColors.iris700,
    minHeight: "44px",
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    whiteSpace: "nowrap",
  },
};
