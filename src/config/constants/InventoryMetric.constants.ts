import { brandColors } from "../../theme/brandTokens";

export const INVENTORY_METRICS_CONSTANTS = {
    SKELETON_HEIGHT: 150,
    DEFAULT_SORT: {
      key: "name",
      direction: "asc" as "asc" | "desc",
    },
    TABLE: {
      ROWS_PER_PAGE: 10,
      DEFAULT_PAGE: 1,
    },
  };

// Brand value colours for the stock cards (BrandAppScope only): stock that needs
// attention is amber, excess is iris, expired is red. Other cards stay ink.
export const INVENTORY_METRICS_TONES = {
  LOW_STOCK: brandColors.warning700,
  EXCESS_STOCK: brandColors.iris700,
  NEAR_EXPIRY: brandColors.warning700,
  EXPIRED: brandColors.danger700,
};
