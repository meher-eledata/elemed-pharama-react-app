import * as React from 'react';
import { Card, Box, Typography, IconButton, Link } from '@mui/material';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import { LineChart } from '@mui/x-charts/LineChart';
import { CSVLink } from 'react-csv';
import DownloadSvg from '../../../assets/Download.svg';
import { DASHBOARD_LABELS } from '../../../config/label/ChartsCard.labels';
import { CHART_CARD_BRAND, DASHBOARD_CONSTANTS } from '../../../config/constants/ChartsCard.constants';
import { useBrandUi } from '../../../theme/brandAppTheme';

const compactNumber = new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 });

interface ChartData {
  xAxis: string[];
  series1: number[];
  series2: number[];
}

interface YAxisConfig {
  min: number;
  max: number;
  tickInterval: number[];
}

interface ChartCardProps {
  title: string;
  metric: string;
  chartData: ChartData;
  colors: { main: string; area: string; percentBg: string; percentText: string };
  yAxisConfig: YAxisConfig;
  csvData: object[];
  filename: string;
}

const ChartCard: React.FC<ChartCardProps> = ({
  title,
  metric,
  chartData,
  colors,
  yAxisConfig,
  csvData,
  filename,
}) => {
  const csvLinkRef = React.useRef<any>(null);
  const brand = useBrandUi();

  const handleDownload = () => csvLinkRef.current?.link?.click();

  const bandTickInterval = React.useMemo(() => {
    const n = chartData.xAxis.length;
    if (n === 0) return () => false;
    if (n <= 5) return () => true; 

    const last = n - 1;
    const candidateIndices = [
      0,
      Math.round(last / 4),
      Math.round(last / 2),
      Math.round((3 * last) / 4),
      last,
    ];

    const uniqueSorted = Array.from(new Set(candidateIndices)).sort((a, b) => a - b);

    while (uniqueSorted.length < 5) {
      const probe = uniqueSorted[uniqueSorted.length - 1] + 1 < n
        ? uniqueSorted[uniqueSorted.length - 1] + 1
        : uniqueSorted[0] > 0
          ? uniqueSorted[0] - 1
          : uniqueSorted[uniqueSorted.length - 1];
      if (!uniqueSorted.includes(probe) && probe >= 0 && probe < n) uniqueSorted.push(probe);
      else break;
      uniqueSorted.sort((a, b) => a - b);
    }

    const indicesSet = new Set(uniqueSorted);
    return (_value: string, index: number) => indicesSet.has(index);
  }, [chartData.xAxis.length]);

  return (
    <Card sx={{ 
      width: DASHBOARD_CONSTANTS.CARD.WIDTH,
      flex: DASHBOARD_CONSTANTS.CARD.FLEX,
      borderRadius: brand ? CHART_CARD_BRAND.CARD_RADIUS : DASHBOARD_CONSTANTS.CARD.BORDER_RADIUS,
      p: 0, 
      mt: DASHBOARD_CONSTANTS.CARD.MARGIN_TOP 
    }}>
      <Box sx={{ p: '16px 16px 0 16px', position: 'relative' }}>
        <Box sx={{ cursor: 'pointer', position: 'relative' }}>
          <LineChart
            xAxis={[{
              data: chartData.xAxis,          
              scaleType: 'band',
              tickPlacement: 'middle',
              disableLine: true,
              disableTicks: true,
              tickLabelStyle: brand ? CHART_CARD_BRAND.X_TICK : { fill: '#000', fontSize: 10 },
              tickInterval: bandTickInterval,
              // Brand: "18 Nov" — the long "November 18" labels collide on narrower cards.
              valueFormatter: (date) =>
                brand
                  ? new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
                  : new Date(date).toLocaleDateString('en-US', { day: 'numeric', month: 'long' }),
            }]}
            yAxis={[{
              min: yAxisConfig.min,
              max: yAxisConfig.max,
              tickInterval: yAxisConfig.tickInterval,
              disableLine: true,
              disableTicks: true,
              tickLabelStyle: brand ? CHART_CARD_BRAND.Y_TICK : { fill: '#000', fontSize: 8, fontWeight: 900 },
              // Brand: compact values ("8.6K") so the larger tick labels fit the axis.
              ...(brand && { valueFormatter: (value: number) => compactNumber.format(value) }),
            }]}
            series={[{
              data: chartData.series1,
              color: colors.main,
              area: true,
              curve: 'catmullRom',
              showMark: false,
              valueFormatter: (value, context) => {
                const date = new Date(chartData.xAxis[context.dataIndex]).toLocaleDateString('en-US', { 
                  day: 'numeric', 
                  month: 'short', 
                  year: 'numeric' 
                });
                return `${title} - ${date} - Value: ${value}`;
              }
            }]}
            height={DASHBOARD_CONSTANTS.CHART.HEIGHT}
            margin={{ top: 20, bottom: 20, left: -18, right: brand ? 16 : 40 }}
            disableAxisListener
            grid={{ horizontal: true, vertical: false }}
            slots={{ tooltip: undefined }}
            sx={{
              '.MuiChartsAxis-bottom .MuiChartsAxis-line, .MuiChartsAxis-left .MuiChartsAxis-line': { stroke: 'none' },
              '.MuiChartsAxis-bottom .MuiChartsAxis-tick, .MuiChartsAxis-left .MuiChartsAxis-tick': { stroke: 'none' },
              '.MuiChartsGrid-line': { 
                stroke: brand ? CHART_CARD_BRAND.GRID_COLOR : DASHBOARD_CONSTANTS.CHART.GRID_COLOR,
                strokeWidth: brand ? CHART_CARD_BRAND.GRID_WIDTH : DASHBOARD_CONSTANTS.CHART.GRID_WIDTH,
                shapeRendering: 'crispEdges' 
              },
              '.MuiChartsGrid-root': { zIndex: 2 },
              '.MuiAreaElement-root': brand
                ? { fill: colors.area, fillOpacity: 1, filter: 'none' }
                : { fillOpacity: 0.6, mixBlendMode: 'normal' },
              '.MuiLineElement-root': { strokeWidth: 2 },
            }}
          />
        </Box>
      </Box>

      {brand ? (
        <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 2, px: 2, pb: 2 }}>
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={CHART_CARD_BRAND.TITLE}>{title}</Typography>
            <Typography sx={CHART_CARD_BRAND.METRIC}>{metric}</Typography>
          </Box>
          <Link
            component="button"
            type="button"
            onClick={handleDownload}
            sx={{ ...CHART_CARD_BRAND.ACTION, ml: 'auto', mr: '-4px', display: 'inline-flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap', p: '4px' }}
          >
            <FileDownloadOutlinedIcon sx={{ fontSize: 18 }} />
            {DASHBOARD_LABELS.DOWNLOAD_REPORT}
          </Link>
        </Box>
      ) : (
        <Box sx={{ mt: 2, px: 2, pb: 2, display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mt: 1, width: '100%' }}>
            <Typography variant="h4" fontWeight="bold" sx={{ lineHeight: 1.2, fontFamily: DASHBOARD_CONSTANTS.CHART.FONT_FAMILY }}>
              {metric}
            </Typography>
            <Typography variant="body1" sx={{ ml: 1, color: 'text.secondary', fontSize: '1rem', flexGrow: 1, fontFamily: DASHBOARD_CONSTANTS.CHART.FONT_FAMILY }}>
              {title}
            </Typography>

            <Box onClick={handleDownload} sx={{ display: 'flex', alignItems: 'center', ml: 'auto', cursor: 'pointer' }}>
              <IconButton aria-label="download" size="small" sx={{ borderRadius: '8px', mr: 0.5 }}>
                <img src={DownloadSvg} alt={DASHBOARD_LABELS.DOWNLOAD_ALT} style={{ width: '18px', height: '18px', color: '#0F172A' }} />
              </IconButton>
              <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8rem', fontFamily: DASHBOARD_CONSTANTS.CHART.FONT_FAMILY }}>
                {DASHBOARD_LABELS.DOWNLOAD_REPORT}
              </Typography>
            </Box>
          </Box>
        </Box>
      )}

      <CSVLink data={csvData} filename={filename} ref={csvLinkRef} style={{ display: 'none' }} />
    </Card>
  );
};

export default ChartCard;

