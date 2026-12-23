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
  // The mockup's 400 x 164 chart (drawn ~395px wide, so ~162px tall): plot
  // from 52 to 396 and 14 to 134, y labels end 8px left of the plot, x labels
  // 24px under it. The first and last dates are anchored to the plot's ends
  // (see ChartsCard), so the grid can run to within 4px of the card padding.
  HEIGHT: 162,
  MARGIN: { top: 14, right: 4, bottom: 0, left: 12 },
  Y_AXIS_WIDTH: 40,
  X_AXIS_HEIGHT: 30,
  // Puts the x labels ~24px under the plot (the tick itself is hidden by CSS).
  X_TICK_SIZE: 10,
  LINE_WIDTH: 2.5,
  AREA_OPACITY: 0.6,
  GRID_COLOR: brandColors.line,
  GRID_WIDTH: 1,
  // The textAnchor values only steer x-charts' label shortening, which would
  // otherwise blank the last date and the top value at these tight margins
  // ('end' lets an x label run back to the chart's left edge, 'start' lets a y
  // label run down to its bottom). ChartsCard's CSS sets the drawn anchors:
  // dates centred with the first and last flush to the plot's ends, values
  // right-aligned to the axis.
  X_TICK: { fill: brandColors.slate, fontSize: 11.5, fontWeight: 400, textAnchor: "end" as const },
  Y_TICK: { fill: brandColors.slate, fontSize: 11.5, fontWeight: 400, textAnchor: "start" as const },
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
