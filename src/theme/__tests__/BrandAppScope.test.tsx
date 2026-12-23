global.structuredClone = (val: any) => JSON.parse(JSON.stringify(val));

import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import dayjs from 'dayjs';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import BrandAppScope from '../BrandAppScope';
import { useBrandUi } from '../brandAppTheme';
import { brandColors } from '../brandTokens';
import { StandardButton } from '../../components/Common';
import DateRangeFilter from '../../components/mainDashboard/DateRangeFilter/DateRangeFilter';
import SummaryCard from '../../components/mainDashboard/InventoryMetrics/SummaryCard';
import ChartCard from '../../components/mainDashboard/Charts/ChartsCard';

jest.mock('react-csv', () => ({ CSVLink: () => null }));

const BrandProbe = () => <span>{useBrandUi() ? 'BRAND' : 'DEFAULT'}</span>;

// Renders the same tree twice: once inside BrandAppScope, once outside it.
const renderBoth = (ui: React.ReactElement) => {
  const inside = render(<BrandAppScope>{ui}</BrandAppScope>);
  const outside = render(ui);
  return { inside: inside.container, outside: outside.container };
};

describe('BrandAppScope', () => {
  it('sets the brand marker only inside the scope', () => {
    const { inside, outside } = renderBoth(<BrandProbe />);
    expect(inside).toHaveTextContent('BRAND');
    expect(outside).toHaveTextContent('DEFAULT');
  });

  it('StandardButton: iris-300 primary with ink text and iris-100 secondary inside; old purple outside', () => {
    render(
      <BrandAppScope>
        <StandardButton variant="primary">Brand primary</StandardButton>
        <StandardButton variant="secondary">Brand secondary</StandardButton>
      </BrandAppScope>
    );
    render(<StandardButton variant="primary">Old primary</StandardButton>);

    expect(screen.getByRole('button', { name: 'Brand primary' })).toHaveStyle({
      backgroundColor: brandColors.iris300,
      color: brandColors.ink,
      height: '40px',
    });
    expect(screen.getByRole('button', { name: 'Brand secondary' })).toHaveStyle({
      backgroundColor: brandColors.iris100,
      color: brandColors.iris700,
    });
    expect(screen.getByRole('button', { name: 'Old primary' })).toHaveStyle({
      backgroundColor: '#5C17E5',
      color: '#FFFFFF',
    });
  });

  it('StandardButton: large is 48px and sized to its label inside the scope; 48px with a 120px floor outside', () => {
    render(<BrandAppScope><StandardButton size="large">Brand large</StandardButton></BrandAppScope>);
    render(<StandardButton size="large">Old large</StandardButton>);
    expect(screen.getByRole('button', { name: 'Brand large' })).toHaveStyle({ height: '48px', minHeight: '48px', minWidth: '0', padding: '0px 20px' });
    expect(screen.getByRole('button', { name: 'Old large' })).toHaveStyle({ height: '48px', minWidth: '120px' });
  });

  // The brand theme gives every MuiButton a 44px floor; StandardButton's own
  // minHeight must win so small and medium keep their heights.
  it('StandardButton: small and medium keep 32px and 40px inside the scope', () => {
    render(
      <BrandAppScope>
        <StandardButton size="small">Brand small</StandardButton>
        <StandardButton size="medium">Brand medium</StandardButton>
      </BrandAppScope>
    );
    expect(screen.getByRole('button', { name: 'Brand small' })).toHaveStyle({ height: '32px', minHeight: '32px' });
    expect(screen.getByRole('button', { name: 'Brand medium' })).toHaveStyle({ height: '40px', minHeight: '40px' });
  });

  it('DateRangeFilter: 48px iris-200 field inside; 40px field with the old border outside', () => {
    const range: [dayjs.Dayjs, dayjs.Dayjs] = [dayjs('2026-11-19'), dayjs('2026-12-18')];
    const field = (container: HTMLElement) =>
      Array.from(container.querySelectorAll('div')).find((el) => el.textContent === '19/11/2026–18/12/2026')!;
    const { inside, outside } = renderBoth(
      <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="en-gb">
        <DateRangeFilter dateRange={range} onDateRangeChange={jest.fn()} />
      </LocalizationProvider>
    );
    expect(field(inside)).toHaveStyle({
      height: '48px',
      border: `1px solid ${brandColors.iris200}`,
      fontSize: '16px',
      fontWeight: '500',
      padding: '0px 16px',
    });
    expect(field(outside)).toHaveStyle({ height: '40px' });
    expect(field(outside)).not.toHaveStyle({ border: `1px solid ${brandColors.iris200}` });
  });

  it('DateRangeFilter: labelPlacement "start" puts the label beside the field', () => {
    const range: [dayjs.Dayjs, dayjs.Dayjs] = [dayjs('2026-11-19'), dayjs('2026-12-18')];
    const { container } = render(
      <BrandAppScope>
        <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="en-gb">
          <DateRangeFilter dateRange={range} onDateRangeChange={jest.fn()} labelPlacement="start" />
        </LocalizationProvider>
      </BrandAppScope>
    );
    const label = screen.getByText('Filter by Dates');
    expect(label).toHaveStyle({ fontSize: '15px', color: brandColors.slate });
    expect(label.parentElement).toHaveStyle({ flexDirection: 'row', alignItems: 'center' });
    expect(container).toHaveTextContent('Filter by Dates19/11/2026–18/12/2026');
  });

  it('SummaryCard: icon before an ink title, 32px value in its accent and an iris-700 action inside the scope', () => {
    render(
      <BrandAppScope>
        <SummaryCard
          title="Low Stock Items"
          value={5}
          actionText="View Items"
          onActionClick={jest.fn()}
          leadingIcon={<svg data-testid="lead" />}
          valueColor={brandColors.warning700}
        />
      </BrandAppScope>
    );
    const title = screen.getByRole('heading', { level: 3, name: 'Low Stock Items' });
    expect(title).toHaveStyle({ color: brandColors.ink, fontSize: '16px', fontWeight: '600' });
    expect(title.previousElementSibling).toBe(screen.getByTestId('lead'));
    expect(screen.getByText('5')).toHaveStyle({ fontSize: '32px', fontWeight: '700', color: brandColors.warning700 });
    expect(screen.getByRole('button', { name: 'View Items' })).toHaveStyle({ color: brandColors.iris700, minHeight: '44px' });
  });

  it('SummaryCard: no leading icon and the old title outside the scope', () => {
    render(<SummaryCard title="Low Stock Items" value={5} leadingIcon={<svg data-testid="lead" />} />);
    expect(screen.queryByTestId('lead')).toBeNull();
    expect(screen.getByRole('heading', { level: 6, name: 'Low Stock Items' })).toBeInTheDocument();
  });

  it('ChartsCard: one "Download Report" button inside the scope; the old icon button outside', () => {
    const props = {
      title: 'Revenue',
      metric: '₹100.00',
      chartData: { xAxis: ['2026-12-01', '2026-12-02'], series1: [1, 2], series2: [1, 2] },
      colors: { main: '#000', area: '#ccc', percentBg: '#eee', percentText: '#111' },
      yAxisConfig: { min: 0, max: 2, tickInterval: [0, 1, 2] },
      csvData: [],
      filename: 'r.csv',
    };
    const { inside, outside } = renderBoth(<ChartCard {...props} />);
    expect(inside.querySelector('button')).toHaveTextContent('Download Report');
    expect(inside.querySelector('[aria-label="download"]')).toBeNull();
    expect(outside.querySelector('[aria-label="download"]')).not.toBeNull();
  });
});
