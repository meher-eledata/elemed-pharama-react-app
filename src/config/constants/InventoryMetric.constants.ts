export const INVENTORY_METRICS_CONSTANTS = {
    SKELETON_HEIGHT: 150,
    // Brand: stock cards (4) then info cards (3), each grid 250px+ columns.
    BRAND_GRID: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 250px), 1fr))",
      gap: "16px",
    },
    BRAND_GRID_SIZES: [4, 3],
    BRAND_SKELETON_HEIGHT: 120,
    DEFAULT_SORT: {
      key: "name",
      direction: "asc" as "asc" | "desc",
    },
    TABLE: {
      ROWS_PER_PAGE: 10,
      DEFAULT_PAGE: 1,
    },
  };
  