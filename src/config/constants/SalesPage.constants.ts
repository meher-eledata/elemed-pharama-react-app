import { brandColors as c, brandShadow } from '../../theme/brandTokens';

export const SALES_PAGE_CONSTANTS = {
  // Default Values
  DEFAULT_QUANTITY: 0,
  DEFAULT_DISCOUNT: 0,
  MIN_QUANTITY: 0,
  MIN_DISCOUNT: 0,
  MAX_DISCOUNT: 100,

  // Price Types
  PRICE_TYPE_SP: 'SP',
  PRICE_TYPE_MRP: 'MRP',

  // Product Types
  PRODUCT_TYPES: ["CAPSULE", "TABLET", "SYRUP"],

  // Brands (if needed)
  BRANDS: ["Brand A", "Brand B", "Brand C"],

  // Table Pagination
  DEFAULT_ROWS_PER_PAGE: 15,
  DEFAULT_CURRENT_PAGE: 1,

  // Sort Configuration
  DEFAULT_SORT_KEY: 'name',
  SORT_DIRECTION_ASC: 'asc' as const,
  SORT_DIRECTION_DESC: 'desc' as const,

  // Routes
  ROUTE_SALES_RECEIPT: '/sales/receipt',

  // Field Widths
  AUTOCOMPLETE_WIDTH: 300,
  QUANTITY_FIELD_WIDTH: 60,
  DISCOUNT_FIELD_WIDTH: 100,
  TYPE_DROPDOWN_MIN_WIDTH: 180,

  // Styling
  PRIMARY_COLOR: '#5C17E5',
  PRIMARY_HOVER_COLOR: '#4A12C7',
  GRAY_TEXT_COLOR: '#728197',
  BORDER_RADIUS: '0.5rem', // 8px = 0.5rem

  // Default Product Structure
  DEFAULT_PRODUCT_STRUCTURE: {
    id: '',
    name: '',
    batch: '',
    avlQty: '',
    mrp: 100,
    sp: 80,
    expiry: '2 Jun, 2025',
    quantity: 0,
    type: 'UNKNOWN',
    discount: 0,
  },
};

// Elemed colours for /sales/new. Colour only: sizes, spacing and fonts stay as above.
export const SALES_PAGE_BRAND = {
  // White form card on the brand surface; the shadow gives it an edge (it has no border).
  FORM_PANEL: { background: c.white, boxShadow: brandShadow.card },
  TABLE_HEAD: { '& .MuiTableHead-root .MuiTableCell-root': { backgroundColor: c.iris100, color: c.ink } },
  TOTAL_TEXT: c.ink,
  // Cart inline-edit field hover / focus border and the active sort arrow.
  ACCENT: c.iris700,
  STEPPER_BUTTON: {
    bgcolor: c.iris100,
    color: c.iris700,
    '&:hover': { bgcolor: c.iris200 },
    '&.Mui-disabled': { bgcolor: c.iris50, color: c.iris300 },
  },
  // Line between a stepper button and the qty field.
  STEPPER_DIVIDER: `1px solid ${c.line}`,
  // The cart icon asset is white; drawn dark so it reads on the iris-300 button.
  CART_ICON_FILTER: 'brightness(0)',
  // Add to Cart before a product is validated (or on a validation error): still
  // clickable, so it looks muted with opaque colours (slate on iris-100, 5.45:1)
  // instead of a faded iris-300, and does not darken on hover or press.
  ADD_TO_CART_MUTED: {
    backgroundColor: c.iris100,
    color: c.slate,
    '&:hover': { backgroundColor: c.iris100, color: c.slate, boxShadow: 'none' },
    '&:active': { backgroundColor: c.iris100, color: c.slate, boxShadow: 'none' },
  },
  // The white cart icon drawn in slate (#5E5B70) for the muted state.
  CART_ICON_FILTER_MUTED: 'brightness(0) invert(36%) sepia(7%) saturate(932%) hue-rotate(209deg)',
};
