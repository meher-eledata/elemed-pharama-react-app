import { brandColors } from "../../theme/brandTokens";

export const DASHBOARD_CONSTANTS = {
    CHART_HEIGHT: 300,
    Y_AXIS_TICKS: 5,
    DEFAULT_FILE_DURATION: "NA_to_NA",
    SERIES_COLORS: {
      PATIENTS: { main: '#6A8EFF', area: '#CEDEFF', percentBg: '#F0FDF4', percentText: '#22C55E' },
      REVENUE: { main: '#FF6AA6', area: '#FFCEE6', percentBg: '#F0FDF4', percentText: '#22C55E' },
      SALES: { main: '#6AFF9E', area: '#CEFFEE', percentBg: '#F0FDF4', percentText: '#22C55E' },
    },
  };

const brandPercent = { percentBg: brandColors.success50, percentText: brandColors.success700 };

// Elemed brand series colours, used only inside BrandAppScope: every chart is
// an iris-700 line over a solid lavender area.
const brandSeries = { main: brandColors.iris700, area: brandColors.iris200, ...brandPercent };

export const BRAND_SERIES_COLORS: typeof DASHBOARD_CONSTANTS.SERIES_COLORS = {
  PATIENTS: brandSeries,
  REVENUE: brandSeries,
  SALES: brandSeries,
};
  