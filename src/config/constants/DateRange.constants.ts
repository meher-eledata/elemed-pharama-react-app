import { brandColors, brandFontFamily, brandShadow } from "../../theme/brandTokens";

export const DATE_RANGE_CONSTANTS = {
    CONTAINER_BG: "#F5F5F5",
    CONTAINER_RADIUS: "1rem", // 16px = 1rem
    CONTAINER_PADDING: "0.75rem", // 12px = 0.75rem
    BOX_WIDTH: "17.125rem", // 274px = 17.125rem
    BOX_RADIUS: "0.75rem", // 12px = 0.75rem
    BOX_BORDER: "0.0625rem solid #9AA8BC", // 1px = 0.0625rem
    BOX_BORDER_HOVER: "0.0625rem solid #9AA8BC",
    BOX_BORDER_OPEN: "2px solid #728197",
    BOX_SHADOW_OPEN: "none",
    BOX_PADDING: "0.625rem 0.875rem", // 10px = 0.625rem, 14px = 0.875rem
    FIELD_HEIGHT: "40px",
    BOX_BG: "#ffffff",
    BOX_TEXT_COLOR: "inherit",
    SEPARATOR_COLOR: "#666",
    FONT_FAMILY: "'Lexend', sans-serif",
    FONT_SIZE: "0.875rem", // 14px = 0.875rem
    FONT_WEIGHT: "inherit" as number | string,
    // The start / separator / end parts share the field width 2 : 3 : 1.
    START_FLEX: 2 as number | string,
    SEPARATOR_FLEX: 3 as number | string,
    END_FLEX: 1 as number | string,
    SEPARATOR_MX: 2,
    BOX_GAP: 0 as number | string,

    LABEL_COLOR: "#728197",

    POPPER_RADIUS: "0.75rem",
    POPPER_BORDER: "none",
    POPPER_SHADOW: 3 as number | string,

    DATE_SELECTED_BG: "#5C17E5",
    DATE_SELECTED_BORDER: "#6C63FF",
    DATE_SELECTED_TEXT: "#ffffff",
    DATE_SELECTED_HOVER_BG: "#4A14C7",
    DATE_HOVER_BG: "#F3E8FF",
    DATE_HOVER_TEXT: "#5C17E5",

    HEADER_COLOR: "#5C17E5",
    HEADER_FONT_SIZE: "0.875rem", // 14px = 0.875rem
    MONTH_LABEL_COLOR: "#202B3C",
    MONTH_LABEL_WEIGHT: 400,
    NAV_ICON_COLOR: "#5C17E5",
    YEAR_CALENDAR_OFFSET: "-20px",
    YEAR_CALENDAR_WIDTH: "273px",
    MONTH_CALENDAR_OFFSET: "-16px",
    MONTH_CALENDAR_WIDTH: "283px",
  };

// Elemed brand values, used only inside BrandAppScope (useBrandUi).
export const DATE_RANGE_BRAND_CONSTANTS: typeof DATE_RANGE_CONSTANTS = {
    ...DATE_RANGE_CONSTANTS,
    // A 48px field sized to its dates (the 2026-12-22 mockup's `.in`).
    BOX_RADIUS: "12px",
    BOX_WIDTH: "auto",
    BOX_BORDER: `1px solid ${brandColors.iris200}`,
    BOX_BORDER_HOVER: `1px solid ${brandColors.iris400}`,
    BOX_BORDER_OPEN: `1px solid ${brandColors.iris700}`,
    BOX_SHADOW_OPEN: brandShadow.focus,
    BOX_PADDING: "0 16px",
    FIELD_HEIGHT: "48px",
    BOX_BG: brandColors.white,
    BOX_TEXT_COLOR: brandColors.ink,
    SEPARATOR_COLOR: brandColors.ink,
    FONT_FAMILY: brandFontFamily,
    FONT_SIZE: "16px",
    FONT_WEIGHT: 500,
    START_FLEX: "none",
    SEPARATOR_FLEX: "none",
    END_FLEX: "none",
    SEPARATOR_MX: 0,
    BOX_GAP: "14px",

    LABEL_COLOR: brandColors.slate,

    POPPER_RADIUS: "16px",
    POPPER_BORDER: `1px solid ${brandColors.line}`,
    POPPER_SHADOW: brandShadow.card,

    DATE_SELECTED_BG: brandColors.iris300,
    DATE_SELECTED_BORDER: brandColors.iris700,
    DATE_SELECTED_TEXT: brandColors.ink,
    DATE_SELECTED_HOVER_BG: brandColors.iris400,
    DATE_HOVER_BG: brandColors.iris50,
    DATE_HOVER_TEXT: brandColors.iris700,

    HEADER_COLOR: brandColors.slate,
    HEADER_FONT_SIZE: "13px",
    MONTH_LABEL_COLOR: brandColors.ink,
    MONTH_LABEL_WEIGHT: 600,
    NAV_ICON_COLOR: brandColors.iris700,
    // Keep the year/month grids inside the card so the first column's
    // selected pill is not clipped.
    YEAR_CALENDAR_OFFSET: "0",
    YEAR_CALENDAR_WIDTH: "242px",
    MONTH_CALENDAR_OFFSET: "0",
    MONTH_CALENDAR_WIDTH: "242px",
  };
