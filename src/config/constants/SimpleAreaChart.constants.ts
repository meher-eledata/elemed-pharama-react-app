import { alpha } from "@mui/material/styles";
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

// Elemed brand series colours, used only inside BrandAppScope. The area is a
// light wash of the line colour (the 50/100 tints are too faint on white).
const brandSeries = (main: string) => ({ main, area: alpha(main, 0.14), ...brandPercent });

export const BRAND_SERIES_COLORS: typeof DASHBOARD_CONSTANTS.SERIES_COLORS = {
  PATIENTS: brandSeries(brandColors.iris700),
  REVENUE: brandSeries(brandColors.apricot400),
  SALES: brandSeries(brandColors.success700),
};
  