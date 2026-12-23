import React from "react";
import { Grid, Typography, Box, Skeleton } from "@mui/material";
import { useNavigate } from "react-router-dom";
import SummaryCard from "./SummaryCard";
import { useGetInvoiceStatsQuery } from "../../../redux/slices/dashboardApi";
import {
  useGetLowStockQuery,
  useGetExcessStockQuery,
  useGetExpiredStockQuery,
  useGetNearExpiryStockQuery,
} from "../../../redux/slices/inventoryApi";
import { INVENTORY_METRICS_CONSTANTS } from "../../../config/constants/InventoryMetric.constants";
import { INVENTORY_METRICS_LABELS } from "../../../config/label/InventoryMetric.label";
import { useBrandUi } from "../../../theme/brandAppTheme";
import { brandColors } from "../../../theme/brandTokens";
import {
  ActiveDaysIcon,
  BrandIcon,
  ExcessStockIcon,
  ExpiredIcon,
  ICON_TONES,
  IconTone,
  LowStockIcon,
  NearExpiryIcon,
  ReturnsIcon,
  TruckIcon,
} from "../../icons/brand";

interface InventoryMetricsCardProps {
  dateRange: {
    startDate: string | null;
    endDate: string | null;
  };
}
const InventoryMetrics: React.FC<InventoryMetricsCardProps> = ({
  dateRange,
}) => {
  const navigate = useNavigate();
  const brand = useBrandUi();

  const shouldFetchData = dateRange.startDate && dateRange.endDate;
  const {
    data: invoiceStats,
    isLoading: isInvoiceStatsLoading,
    error: invoiceStatsError,
  } = useGetInvoiceStatsQuery(
    {
      startDate: dateRange.startDate || '',
      endDate: dateRange.endDate || '',
    },
    {
      skip: !shouldFetchData,
      refetchOnMountOrArgChange: true,
    }
  );

  // Stock cards consume the SAME live inventory endpoints the inventory page uses
  // (inventory_balance + per-batch expiry), so the numbers match the /inventory tabs
  // by construction. These are live-state queries — intentionally NOT wired to the
  // dashboard date picker (stock state has no date range). The legacy
  // dashboard/inventory-by-date endpoint (dead product.current_qty column) is no
  // longer consumed here.
  const {
    data: lowStockItems = [],
    isLoading: isLowStockLoading,
    error: lowStockError,
  } = useGetLowStockQuery();

  const {
    data: excessStockItems = [],
    isLoading: isExcessStockLoading,
    error: excessStockError,
  } = useGetExcessStockQuery();

  const {
    data: expiredStockItems = [],
    isLoading: isExpiredStockLoading,
    error: expiredStockError,
  } = useGetExpiredStockQuery();

  // Full near-expiry horizon (0..90 days — `withinThreeMonths` is a superset of
  // `withinOneMonth`). The card is labelled "Near Expiry Stock" with no window
  // qualifier, and both the notification bell and the inventory tab this card
  // links to (which defaults to 3 months) count that same horizon; querying
  // months: 1 made the card read 0 while the bell read 3 and then dropped the
  // user on a tab showing rows the card had not counted.
  const {
    data: nearExpiryItems = [],
  } = useGetNearExpiryStockQuery({ months: 3 });

  const isLoading =
    isInvoiceStatsLoading || isLowStockLoading || isExcessStockLoading || isExpiredStockLoading;
  const error = invoiceStatsError || lowStockError || excessStockError || expiredStockError;

  if (isLoading && brand) {
    return (
      <>
        {INVENTORY_METRICS_CONSTANTS.BRAND_GRID_SIZES.map((count) => (
          <Box key={count} sx={INVENTORY_METRICS_CONSTANTS.BRAND_GRID}>
            {Array.from({ length: count }, (_, i) => (
              <Skeleton
                key={i}
                variant="rectangular"
                height={INVENTORY_METRICS_CONSTANTS.BRAND_SKELETON_HEIGHT}
                sx={{ borderRadius: "16px" }}
              />
            ))}
          </Box>
        ))}
      </>
    );
  }

  if (isLoading) {
    return (
      <Grid container spacing={2}>
        {[1, 2, 3].map((i) => (
          <Grid item xs={12} sm={6} md={4} key={i}>
            <Skeleton
              variant="rectangular"
              height={INVENTORY_METRICS_CONSTANTS.SKELETON_HEIGHT}
            />
          </Grid>
        ))}
      </Grid>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 2, textAlign: "center" }}>
        <Typography color="error">
          {INVENTORY_METRICS_LABELS.ERROR_MESSAGE}
        </Typography>
        <Typography variant="caption" color="textSecondary">
          {JSON.stringify(error)}
        </Typography>
      </Box>
    );
  }


  // Brand icon and value accent per card (2026-12-22 mockup): amber for low
  // and near-expiry stock, red for expired, iris elsewhere with ink values.
  const tone = (Icon: BrandIcon, iconTone: IconTone, accent = false) => ({
    leadingIcon: <Icon size={34} strokeWidth={1.5} tone={iconTone} />,
    valueColor: accent ? ICON_TONES[iconTone].stroke : brandColors.ink,
  });

  const cards = [
    {
      title: INVENTORY_METRICS_LABELS.CARDS.LOW_STOCK.TITLE,
      value: lowStockItems.length,
      actionText: INVENTORY_METRICS_LABELS.CARDS.LOW_STOCK.ACTION_TEXT,
      onActionClick: () => navigate('/inventory', { state: { tab: 'low' } }),
      ...tone(LowStockIcon, 'warning', true),
    },
    {
      title: INVENTORY_METRICS_LABELS.CARDS.EXCESS_STOCK.TITLE,
      value: excessStockItems.length,
      actionText: INVENTORY_METRICS_LABELS.CARDS.EXCESS_STOCK.ACTION_TEXT,
      onActionClick: () => navigate('/inventory', { state: { tab: 'excess' } }),
      ...tone(ExcessStockIcon, 'iris', true),
    },
    {
      title: "Near Expiry Stock",
      value: nearExpiryItems.length,
      actionText: INVENTORY_METRICS_LABELS.CARDS.LOW_STOCK.ACTION_TEXT,
      onActionClick: () => navigate('/inventory', { state: { tab: 'nearExpiry' } }),
      ...tone(NearExpiryIcon, 'warning', true),
    },
    {
      title: INVENTORY_METRICS_LABELS.CARDS.EXPIRED_STOCK.TITLE,
      value: expiredStockItems.length,
      actionText: INVENTORY_METRICS_LABELS.CARDS.EXPIRED_STOCK.ACTION_TEXT,
      onActionClick: () => navigate('/inventory', { state: { tab: 'expired' } }),
      ...tone(ExpiredIcon, 'danger', true),
    },
    {
      title: INVENTORY_METRICS_LABELS.CARDS.LATEST_BATCH.TITLE,
      content: invoiceStats?.latestBatchReceivedOn
        ? new Date(invoiceStats.latestBatchReceivedOn).toLocaleDateString('en-GB')
        : INVENTORY_METRICS_LABELS.CARDS.LATEST_BATCH.DEFAULT,
      ...tone(TruckIcon, 'iris'),
    },
    {
      title: INVENTORY_METRICS_LABELS.CARDS.RETURN_PERCENT.TITLE,
      content: `${invoiceStats?.returns || 0}`,
      ...tone(ReturnsIcon, 'iris'),
    },
    {
      title: INVENTORY_METRICS_LABELS.CARDS.ACTIVE_SALES_DAYS.TITLE,
      content: `${invoiceStats?.activeSalesDays || 0} ${INVENTORY_METRICS_LABELS.CARDS.ACTIVE_SALES_DAYS.SUFFIX
        }`,
      ...tone(ActiveDaysIcon, 'iris'),
    },
  ];

  if (brand) {
    const [stockCount] = INVENTORY_METRICS_CONSTANTS.BRAND_GRID_SIZES;
    return (
      <>
        {[cards.slice(0, stockCount), cards.slice(stockCount)].map((group, g) => (
          <Box key={g} sx={INVENTORY_METRICS_CONSTANTS.BRAND_GRID}>
            {group.map((card) => (
              <SummaryCard key={card.title} {...card} />
            ))}
          </Box>
        ))}
      </>
    );
  }

  return (
    <Grid container spacing={2}>
      {cards.map((card, idx) => (
        <Grid item xs={12} sm={6} md={4} key={idx}>
          <SummaryCard {...card} />
        </Grid>
      ))}
    </Grid>
  );
};

export default InventoryMetrics;