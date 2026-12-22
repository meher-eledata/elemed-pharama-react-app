// RTK Query serializability check clones state with structuredClone (absent in jsdom).
global.structuredClone = (val: any) => JSON.parse(JSON.stringify(val));

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { MemoryRouter } from 'react-router-dom';
import dayjs from 'dayjs';
import Reports from '../Reports';
import { REPORTS_LABELS } from '../../../config/label/Reports.labels';
import * as reportsApi from '../../../redux/slices/reportsApi';

const theme = createTheme();

// --- Keep the render lean: stub every heavy/irrelevant dependency so we exercise
//     only the Sales Report header (title + the two date pickers). ------------
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

// Charts pull in canvas/measurement machinery we don't need here.
jest.mock('@mui/x-charts/BarChart', () => ({
  __esModule: true,
  BarChart: () => <div data-testid="bar-chart" />,
}));
jest.mock('../../../components/Charts/PaymentTypePieChart', () => ({
  __esModule: true,
  default: () => <div data-testid="pie-chart" />,
}));
jest.mock('../../DashboardMain/DashboardMain', () => ({
  __esModule: true,
  default: () => <div data-testid="dashboard-main" />,
}));
jest.mock('react-csv', () => {
  const ReactLib = require('react');
  return {
    __esModule: true,
    CSVLink: ReactLib.forwardRef((props: any, _ref: any) =>
      ReactLib.createElement(
        'div',
        { 'data-testid': 'csv-link', 'data-csv': JSON.stringify(props.data) },
        props.children
      )
    ),
  };
});

// Render the shared date-range filter as its formatted values so we can assert the default.
jest.mock('../../../components/mainDashboard/DateRangeFilter/DateRangeFilter', () => ({
  __esModule: true,
  // Clicking the stub half-picks a range (a new start with no end yet).
  default: ({ dateRange, onDateRangeChange, disableFuture, maxRangeDays }: any) => (
    <div
      data-testid="date-range-filter"
      onClick={() => onDateRangeChange([require('dayjs')('2026-10-10'), null])}
      data-disable-future={String(!!disableFuture)}
      data-max-range-days={String(maxRangeDays)}
    >
      {dateRange.map((d: any) => (d ? d.format('YYYY-MM-DD') : 'none')).join('_')}
    </div>
  ),
}));

jest.mock('../../../redux/slices/reportsApi', () => {
  const actual = jest.requireActual('../../../redux/slices/reportsApi');
  return {
    __esModule: true,
    ...actual,
    useGetDailySalesReportQuery: jest.fn(),
    useGetDailySalesTableQuery: jest.fn(),
  };
});
jest.mock('../../../redux/slices/activityApi', () => {
  const actual = jest.requireActual('../../../redux/slices/activityApi');
  return {
    __esModule: true,
    ...actual,
    useLogDownloadMutation: jest.fn(() => [jest.fn(() => Promise.resolve())]),
  };
});

const mockedReports = reportsApi as unknown as {
  useGetDailySalesReportQuery: jest.Mock;
  useGetDailySalesTableQuery: jest.Mock;
};

const createStore = () =>
  configureStore({
    reducer: {
      auth: (state = { token: 'JWT123', user: null }) => state,
      // selectOrganization (Invoice-wise table) reads state.org.organization.
      org: (state = { organization: null, activeModules: [], loaded: false }) => state,
      [reportsApi.reportsApi.reducerPath]: reportsApi.reportsApi.reducer,
    },
    middleware: (gDM) => gDM().concat(reportsApi.reportsApi.middleware),
  });

// Deep-link straight into the Detailed tab's Daily Sales report via router state.
const renderReports = () =>
  render(
    <Provider store={createStore()}>
      <ThemeProvider theme={theme}>
        <MemoryRouter
          initialEntries={[
            { pathname: '/reports', state: { activeTab: 'detailed', selectedReport: 'daily-sales' } },
          ]}
        >
          <Reports />
        </MemoryRouter>
      </ThemeProvider>
    </Provider>
  );

beforeEach(() => {
  jest.clearAllMocks();
  // Minimal successful payload: reportData only needs payment_method_breakdown to be
  // an array; every numeric field is COALESCEd to 0 by the component.
  mockedReports.useGetDailySalesReportQuery.mockReturnValue({
    currentData: { payment_method_breakdown: [] },
    isLoading: false,
    isError: false,
  });
  mockedReports.useGetDailySalesTableQuery.mockReturnValue({ currentData: [], isLoading: false, isError: false });
});

describe('Reports — Sales Report header (rename + date-range defaults)', () => {
  it('shows the renamed "Sales Report" title, not the old "Daily Sales Report"', async () => {
    renderReports();
    expect(await screen.findByText('Sales Report')).toBeInTheDocument();
    expect(screen.queryByText('Daily Sales Report')).not.toBeInTheDocument();
  });

  it('guards the title label constant at the source', () => {
    expect(REPORTS_LABELS.DAILY_SALES_REPORT.TITLE).toBe('Sales Report');
  });

  it('defaults the shared date-range filter to the last 30 days', async () => {
    renderReports();
    await screen.findByText('Sales Report');

    const end = dayjs().format('YYYY-MM-DD');
    const start = dayjs().subtract(29, 'day').format('YYYY-MM-DD');
    expect(screen.getByTestId('date-range-filter')).toHaveTextContent(`${start}_${end}`);
  });

  it('renders the Overview / Invoice-wise switcher without the landing tab pair', async () => {
    renderReports();
    await screen.findByText('Sales Report');

    expect(screen.getByText('Overview')).toBeInTheDocument();
    expect(screen.getByText('Invoice-wise')).toBeInTheDocument();
    // A report is open — the KPI's / Detailed Reports landing tabs must be hidden.
    expect(screen.queryByText("KPI's")).not.toBeInTheDocument();
    expect(screen.queryByText('Detailed Reports')).not.toBeInTheDocument();
    // The old bottom link is gone.
    expect(screen.queryByText('View Detailed Sales Table')).not.toBeInTheDocument();
  });

  it('keeps the Overview summary CSV export: enabled header button + summary rows', async () => {
    renderReports();
    await screen.findByText('Sales Report');

    // Overview is the default tab and its summary export stays available.
    expect(screen.getByRole('button', { name: 'Download CSV' })).toBeEnabled();
    const csvRows = JSON.parse(
      screen.getByTestId('csv-link').getAttribute('data-csv') || '[]'
    );
    expect(csvRows.some((r: any) => r.Section === 'Summary' && r.Metric === 'Total Bills')).toBe(true);
    expect(csvRows.some((r: any) => r.Section === 'Tax Summary' && r.Metric === 'CGST (₹)')).toBe(true);
  });

  it('caps the filter at the API window: no future days, at most 366 days', async () => {
    renderReports();
    await screen.findByText('Sales Report');

    const filter = screen.getByTestId('date-range-filter');
    expect(filter).toHaveAttribute('data-disable-future', 'true');
    expect(filter).toHaveAttribute('data-max-range-days', '366');
  });

  it("shows the backend's 400 reason instead of the generic error", async () => {
    mockedReports.useGetDailySalesReportQuery.mockReturnValue({
      currentData: undefined,
      isLoading: false,
      isError: true,
      error: { status: 400, data: { error: 'date range must not exceed 366 days' } },
      refetch: jest.fn(),
    });
    renderReports();

    expect(await screen.findByText('date range must not exceed 366 days')).toBeInTheDocument();
    expect(screen.queryByText(/Failed to load report data/)).not.toBeInTheDocument();
  });

  it('drops the previous KPIs and disables CSV while the range is half-picked', async () => {
    const overview = { payment_method_breakdown: [], total_bills: 7 };
    mockedReports.useGetDailySalesReportQuery.mockImplementation((_args: unknown, opts: { skip?: boolean }) => ({
      data: overview,
      currentData: opts?.skip ? undefined : overview,
      isError: false,
      refetch: jest.fn(),
    }));
    renderReports();
    expect(await screen.findByText(REPORTS_LABELS.DAILY_SALES_REPORT.METRICS.TOTAL_BILLS)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Download CSV' })).toBeEnabled();

    fireEvent.click(screen.getByTestId('date-range-filter'));

    expect(screen.queryByText(REPORTS_LABELS.DAILY_SALES_REPORT.METRICS.TOTAL_BILLS)).not.toBeInTheDocument();
    expect(screen.getByText('Select an end date to load the report.')).toBeInTheDocument();
    expect(screen.queryByText(/Failed to load/)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Download CSV' })).toBeDisabled();

    // The Invoice-wise tab shows the same prompt and keeps its CSV disabled.
    fireEvent.click(screen.getByText('Invoice-wise'));
    expect(screen.getByText('Select an end date to load the report.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Download CSV' })).toBeDisabled();
  });

  it('disables the Invoice-wise CSV once a loaded table is replaced by a half-picked range', async () => {
    const row = {
      transaction_date: '2026-07-16', transaction_type: 'Sale', invoice_number: '42',
      customer_name: 'John Patient', doctor_name: 'Dr. Smith', payment_type: 'CASH',
      sales_amount: '1000.00', discount_amount: '0.00', cgst: '45.00', sgst: '45.00', igst: '0.00',
      total_amount: '1090.00', patient_type: 'OUTPATIENT', customer_details: null,
    };
    mockedReports.useGetDailySalesTableQuery.mockImplementation((_args: unknown, opts: { skip?: boolean }) => ({
      data: [row],
      currentData: opts?.skip ? undefined : [row],
      isError: false,
      refetch: jest.fn(),
    }));
    renderReports();
    fireEvent.click(await screen.findByText('Invoice-wise'));
    expect(screen.getByText('John Patient')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Download CSV' })).toBeEnabled();

    fireEvent.click(screen.getByTestId('date-range-filter'));

    expect(screen.queryByText('John Patient')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Download CSV' })).toBeDisabled();
  });

  it('shows Total Sales with paise like every other KPI', async () => {
    mockedReports.useGetDailySalesReportQuery.mockReturnValue({
      // Returns keep Net Sales (already 2dp) from showing the same strings.
      currentData: {
        payment_method_breakdown: [],
        total_sales: '1198989',
        inpatient_sales: '1000',
        outpatient_sales: '1197989',
        total_returns: '0.50',
        inpatient_returns: '0.25',
        outpatient_returns: '0.25',
      },
      isError: false,
      refetch: jest.fn(),
    });
    renderReports();

    expect(await screen.findByText('₹11,98,989.00')).toBeInTheDocument();
    expect(screen.getByText('In Patient: ₹1,000.00')).toBeInTheDocument();
    expect(screen.getByText('Out Patient: ₹11,97,989.00')).toBeInTheDocument();
  });
});
