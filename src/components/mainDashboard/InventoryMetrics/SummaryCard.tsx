import React from "react";
import { Card, CardContent, Typography, Box, Link } from "@mui/material";

import { SUMMARY_CARD_BRAND, SUMMARY_CARD_CONSTANTS } from "../../../config/constants/SummaryCard.constants";
import { SUMMARY_CARD_LABELS } from "../../../config/label/SummaryCard.labels";
import { useBrandUi } from "../../../theme/brandAppTheme";

interface SummaryCardProps {
  title: string;
  value?: number | string;
  content?: string;
  trend?: {
    percentage: number | null;
    direction: "up" | "down" | null;
  };
  actionText?: string;
  icon?: React.ReactNode;
  onActionClick?: () => void;
  disabled?: boolean;
  /** Brand only: status colour for the value (defaults to ink). */
  valueColor?: string;
}

const SummaryCard: React.FC<SummaryCardProps> = ({
  title,
  value,
  content,
  trend,
  actionText,
  icon,
  onActionClick,
  disabled = false,
  valueColor,
}) => {
  const brand = useBrandUi();
  return (
    <Card
      sx={{
        flex: 1,
        mt: 0,
        ...(brand
          ? SUMMARY_CARD_BRAND.CARD
          : {
              borderRadius: SUMMARY_CARD_CONSTANTS.BORDER_RADIUS,
              border: `1px solid ${SUMMARY_CARD_CONSTANTS.BORDER_COLOR}`,
            }),
      }}
    >
      <CardContent>
        {/* Title */}
        <Typography
          variant="h6"
          component={brand ? "h3" : "h6"}
          gutterBottom
          sx={
            brand
              ? SUMMARY_CARD_BRAND.TITLE
              : {
                  fontFamily: SUMMARY_CARD_CONSTANTS.TITLE.FONT_FAMILY,
                  fontWeight: SUMMARY_CARD_CONSTANTS.TITLE.FONT_WEIGHT,
                  color: SUMMARY_CARD_CONSTANTS.TITLE.COLOR,
                  size: SUMMARY_CARD_CONSTANTS.TITLE.SIZE,
                }
          }
        >
          {title}
        </Typography>

        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box display="flex" alignItems="center">
            {(value !== undefined || content) && (
              <Typography
                variant="h4"
                component={brand ? "p" : "h4"}
                sx={
                  brand
                    ? { ...SUMMARY_CARD_BRAND.VALUE, ...(valueColor && { color: valueColor }) }
                    : {
                        fontFamily: SUMMARY_CARD_CONSTANTS.VALUE.FONT_FAMILY,
                        fontWeight: SUMMARY_CARD_CONSTANTS.VALUE.FONT_WEIGHT,
                        fontSize: SUMMARY_CARD_CONSTANTS.VALUE.FONT_SIZE,
                      }
                }
              >
                {value ?? content}
              </Typography>
            )}

            {/* Trend */}
            {trend && typeof trend.percentage === "number" && (
              <Box display="flex" alignItems="center" mt={1} ml={1}>
                {trend.direction === "up" ? (
                  <img
                    // src={TrendUpIcon}
                    alt={SUMMARY_CARD_LABELS.TREND_UP_ALT}
                    width={SUMMARY_CARD_CONSTANTS.TREND.ICON_SIZE}
                    height={SUMMARY_CARD_CONSTANTS.TREND.ICON_SIZE}
                  />
                ) : (
                  <img
                    // src={TrendDownIcon}
                    alt={SUMMARY_CARD_LABELS.TREND_DOWN_ALT}
                    width={SUMMARY_CARD_CONSTANTS.TREND.ICON_SIZE}
                    height={SUMMARY_CARD_CONSTANTS.TREND.ICON_SIZE}
                  />
                )}
                <Typography
                  variant="body2"
                  sx={{ ml: 0.5 }}
                  color={
                    trend.direction === "up"
                      ? SUMMARY_CARD_CONSTANTS.TREND.UP_COLOR
                      : SUMMARY_CARD_CONSTANTS.TREND.DOWN_COLOR
                  }
                >
                  {trend.percentage}%
                </Typography>
              </Box>
            )}
          </Box>

          <Box display="flex" alignItems="center">
            {actionText && (
              <Link
                component="button"
                underline="hover"
                onClick={!disabled ? onActionClick : undefined}
                sx={{
                  display: "inline-block",
                  ...(brand
                    ? {
                        fontFamily: SUMMARY_CARD_BRAND.ACTION.fontFamily,
                        fontSize: SUMMARY_CARD_BRAND.ACTION.fontSize,
                        fontWeight: SUMMARY_CARD_BRAND.ACTION.fontWeight,
                        color: disabled ? SUMMARY_CARD_BRAND.ACTION.disabledColor : SUMMARY_CARD_BRAND.ACTION.color,
                      }
                    : {
                        fontFamily: SUMMARY_CARD_CONSTANTS.ACTION.FONT_FAMILY,
                        color: disabled
                          ? SUMMARY_CARD_CONSTANTS.ACTION.DISABLED_COLOR
                          : SUMMARY_CARD_CONSTANTS.ACTION.ENABLED_COLOR,
                      }),
                  pointerEvents: disabled ? "none" : "auto",
                  cursor: disabled ? "not-allowed" : "pointer",
                }}
              >
                {actionText}
              </Link>
            )}
            {icon && <Box sx={{ height: "32px", width: "32px", ml: 1 }}>{icon}</Box>}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default SummaryCard;