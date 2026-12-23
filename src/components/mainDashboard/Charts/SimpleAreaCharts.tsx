import * as React from 'react';
import { Box, Stack, Grid, Typography, Skeleton } from '@mui/material';
import dayjs from 'dayjs';
import ChartCard from './ChartsCard';
import { useGetInvoiceKpisQuery } from '../../../redux/slices/dashboardApi';
import { DASHBOARD_LABELS } from '../../../config/label/SimpleAreaChart.label';
import {
  BRAND_CHART_GRID,
  BRAND_CHART_SKELETON_HEIGHT,
  BRAND_SERIES_COLORS,
  DASHBOARD_CONSTANTS,
} from '../../../config/constants/SimpleAreaChart.constants';
import { niceIntegerAxis } from '../../../utils/chartAxis';
import { useBrandUi } from '../../../theme/brandAppTheme';

interface DailyData {
  date: string;
  amount?: number;
  count?: number;
}

interface InvoiceKpisData {
  startDate: string;
  endDate: string;
  dateField: string;
  totalRevenue: number;
  totalSales: number;
  uniquePatients: number;
  grossRevenue?: number;
  returnsAmount?: number;
  netRevenue?: number;
  revenueByDay: DailyData[];
  salesByDay: DailyData[];
  uniquePatientsByDay: DailyData[];
}

interface ThreeChartsComponentProps {
  dateRange: {
    startDate: string | null;
    endDate: string | null;
  };
}

const ThreeChartsComponent: React.FC<ThreeChartsComponentProps> = ({ dateRange }) => {
  const brand = useBrandUi();
  const seriesColors = brand ? BRAND_SERIES_COLORS : DASHBOARD_CONSTANTS.SERIES_COLORS;
  const { data: kpis, isLoading, error } = useGetInvoiceKpisQuery({
    startDate: dateRange.startDate || '',
    endDate: dateRange.endDate || '',
  }, {
    refetchOnMountOrArgChange: true
  });

  if (isLoading) {
    if (brand) {
      return (
        <Box sx={BRAND_CHART_GRID}>
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} variant="rectangular" height={BRAND_CHART_SKELETON_HEIGHT} sx={{ borderRadius: '16px' }} />
          ))}
        </Box>
      );
    }
    return (
      <Grid container spacing={4} mt={1}>
        {[1, 2, 3].map((i) => (
          <Grid item xs={12} md={4} key={i}>
            <Skeleton variant="rectangular" height={DASHBOARD_CONSTANTS.CHART_HEIGHT} />
          </Grid>
        ))}
      </Grid>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 2, textAlign: 'center' }}>
        <Typography color="error">{DASHBOARD_LABELS.ERROR_LOADING}</Typography>
      </Box>
    );
  }

  if (!kpis) return null;

  // Parse a date value as a LOCAL calendar date, ignoring any timezone marker
  // on the incoming string. Using dayjs on the raw "YYYY-MM-DD" portion avoids
  // the UTC midnight -> previous-day shift that `new Date(...)` + toLocaleDateString
  // produced in non-UTC environments (the one-day-shift bug).
  const toLocalCalendarDate = (dateStr: string | null) => {
    if (!dateStr) return null;
    // Strip any time/timezone component so the date is interpreted in local time.
    const datePart = dateStr.split('T')[0];
    const d = dayjs(datePart);
    return d.isValid() ? d : null;
  };

  const formatDateForFile = (dateStr: string | null) => {
    const d = toLocalCalendarDate(dateStr);
    if (!d) return 'NA';
    // DD-MMM-YYYY (e.g. 01-Sep-2025)
    return d.format('DD-MMM-YYYY');
  };

  const fileDuration = `${formatDateForFile(dateRange.startDate)}_to_${formatDateForFile(
    dateRange.endDate
  )}` || DASHBOARD_CONSTANTS.DEFAULT_FILE_DURATION;

  const prepareChartProps = (
    title: string,
    dataKey: keyof InvoiceKpisData,
    totalKey: keyof InvoiceKpisData,
    totalPrefix = ''
  ) => {
    const dailyData = (kpis[dataKey] as DailyData[]) ?? [];

    if (!Array.isArray(dailyData)) {
      return {
        title,
        metric: `${totalPrefix}0`,
        chartData: {
          xAxis: [],
          series1: [],
          series2: [],
        },
        yAxisConfig: {
          min: 0,
          max: 4,
          tickInterval: niceIntegerAxis(0).ticks,
        },
      };
    }

    const startDate = dateRange.startDate ? new Date(dateRange.startDate) : null;
    const endDate = dateRange.endDate ? new Date(dateRange.endDate) : null;

    const filteredData = dailyData
      .filter((item) => {
        if (!item || !item.date) return false;
        const d = new Date(item.date);
        return (!startDate || d >= startDate) && (!endDate || d <= endDate);
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const seriesData = filteredData.map((d) => Number(d.amount ?? d.count ?? 0));
    // Local midnight of each calendar day, so the axis labels never show the
    // previous day west of UTC.
    const xAxisDates = filteredData.map((d) => (toLocalCalendarDate(d.date) ?? dayjs(d.date)).toISOString());

    // Prioritize total value from API if available for the specific key
    const apiTotal = kpis[totalKey];
    const totalValue = (typeof apiTotal === 'number' && !isNaN(apiTotal))
      ? apiTotal
      : seriesData.reduce((acc, val) => acc + val, 0);

    // Whole-number ticks from 0 (never 0.3 / 0.5 / 0.8 on a small count).
    const yAxis = niceIntegerAxis(Math.max(0, ...seriesData), DASHBOARD_CONSTANTS.Y_AXIS_TICKS);

    const isRevenue = totalPrefix === '₹';
    const formattedValue = isRevenue
      ? totalValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      : totalValue.toLocaleString('en-IN');

    return {
      title,
      metric: `${totalPrefix}${formattedValue}`,
      chartData: {
        xAxis: xAxisDates,
        series1: seriesData,
        series2: seriesData,
      },
      yAxisConfig: {
        min: 0,
        max: yAxis.max,
        tickInterval: yAxis.ticks,
      },
    };
  };

  const getCsvData = (data: DailyData[], valueKey: 'amount' | 'count', header: string) => {
    // Add safety check for undefined data
    if (!data || !Array.isArray(data)) {
      return [];
    }

    const startDate = dateRange.startDate ? new Date(dateRange.startDate) : null;
    const endDate = dateRange.endDate ? new Date(dateRange.endDate) : null;

    return data
      .filter((item) => {
        if (!item || !item.date) return false;
        const d = new Date(item.date);
        return (!startDate || d >= startDate) && (!endDate || d <= endDate);
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map((item) => ({
        // D MMM YYYY (e.g. 1 Sep 2025) from the local calendar date in the
        // payload, so the exported date is not shifted by the runner timezone.
        Date: toLocalCalendarDate(item.date)?.format('D MMM YYYY') ?? '',
        [header]: item[valueKey] ?? 0,
      }));
  };

  const revenueProps = prepareChartProps(DASHBOARD_LABELS.CHART_REVENUE, 'revenueByDay', 'totalRevenue', '₹');
  const salesProps = prepareChartProps(DASHBOARD_LABELS.CHART_SALES, 'salesByDay', 'totalSales');
  const patientsProps = prepareChartProps(DASHBOARD_LABELS.CHART_PATIENTS, 'uniquePatientsByDay', 'uniquePatients');

  const cards = (
    <>
        <ChartCard
          {...patientsProps}
          colors={seriesColors.PATIENTS}
          csvData={getCsvData(kpis?.uniquePatientsByDay || [], 'count', DASHBOARD_LABELS.CSV_UNIQUE_PATIENTS)}
          filename={`unique_patients_report_${fileDuration}.csv`}
        />
        <ChartCard
          {...revenueProps}
          colors={seriesColors.REVENUE}
          csvData={getCsvData(kpis?.revenueByDay || [], 'amount', DASHBOARD_LABELS.CSV_TOTAL_REVENUE)}
          filename={`total_revenue_report_${fileDuration}.csv`}
        />
        <ChartCard
          {...salesProps}
          colors={seriesColors.SALES}
          csvData={getCsvData(kpis?.salesByDay || [], 'count', DASHBOARD_LABELS.CSV_TOTAL_SALES)}
          filename={`total_sales_report_${fileDuration}.csv`}
        />
    </>
  );

  // Brand: DashboardMain renders the "Sales Contracts" heading beside the date filter.
  if (brand) return <Box sx={BRAND_CHART_GRID}>{cards}</Box>;

  return (
    <Box sx={{ p: 0, width: '100%' }}>
      <Typography
        component="p"
        sx={{
          fontFamily: "'Lexend', sans-serif",
          fontWeight: 600,
          mb: '12px',
          mt: '28px',
        }}
      >
        {DASHBOARD_LABELS.SALES_CONTRACTS_TITLE}
      </Typography>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={4}
        flexWrap="wrap"
        justifyContent={{ xs: 'stretch', md: 'flex-start' }}
        alignItems={{ xs: 'stretch', md: 'stretch' }}
      >
        {cards}
      </Stack>
    </Box>
  );
};

const arePropsEqual = (prevProps: ThreeChartsComponentProps, nextProps: ThreeChartsComponentProps) => {
  return (
    prevProps.dateRange.startDate === nextProps.dateRange.startDate &&
    prevProps.dateRange.endDate === nextProps.dateRange.endDate
  );
};

const MemoizedThreeChartsComponent = React.memo(ThreeChartsComponent, arePropsEqual);
MemoizedThreeChartsComponent.displayName = 'ThreeChartsComponent';

export default MemoizedThreeChartsComponent;


