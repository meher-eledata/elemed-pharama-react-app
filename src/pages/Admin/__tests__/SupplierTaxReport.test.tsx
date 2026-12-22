global.structuredClone = (val: any) => JSON.parse(JSON.stringify(val));

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { MemoryRouter } from 'react-router-dom';
import SupplierTaxReport from '../SupplierTaxReport';
import { SUPPLIER_TAX_REPORT_LABELS } from '../../../config/label/SupplierTaxReport.labels';
import * as reportsApi from '../../../redux/slices/reportsApi';
import * as masterApi from '../../../redux/slices/masterApi';

const theme = createTheme();

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

// The stub's button half-picks a range: a new start with no end yet.
jest.mock('../../../components/mainDashboard/DateRangeFilter/DateRangeFilter', () => ({
  __esModule: true,
  default: ({ onDateRangeChange }: any) => (
    <button
      data-testid="date-range-filter"
      onClick={() => onDateRangeChange([require('dayjs')('2026-10-10'), null])}
    />
  ),
}));
// Stub the chart component (canvas/measurement machinery jsdom can't run).
jest.mock('../../../components/AdminReports/ReportBarChart', () => ({
  __esModule: true,
  default: () => <div data-testid="report-bar-chart" />,
}));
// The CSV export is a SEPARATE code path from the table columns, so the mock captures
// the rows handed to CSVLink and the tests assert on them directly.
const mockCsvRows: Record<string, string>[] = [];
jest.mock('react-csv', () => ({
  __esModule: true,
  CSVLink: ({ data }: { data: Record<string, string>[] }) => {
    mockCsvRows.length = 0;
    mockCsvRows.push(...data);
    return <div data-testid="csv-link" />;
  },
}));

jest.mock('../../../redux/slices/reportsApi', () => {
  const actual = jest.requireActual('../../../redux/slices/reportsApi');
  return { __esModule: true, ...actual, useGetSupplierTaxReportQuery: jest.fn() };
});
jest.mock('../../../redux/slices/masterApi', () => {
  const actual = jest.requireActual('../../../redux/slices/masterApi');
  return { __esModule: true, ...actual, useGetSuppliersQuery: jest.fn() };
});

const mockedReports = reportsApi as unknown as { useGetSupplierTaxReportQuery: jest.Mock };
const mockedMaster = masterApi as unknown as { useGetSuppliersQuery: jest.Mock };

// level='receipt' fixture — money fields as STRINGS (pg numeric serialization).
// receipt_total drives a ₹-formatted cell.
const RECEIPT_FIXTURE: reportsApi.SupplierTaxReceiptResponse = {
  level: 'receipt',
  rows: [
    {
      receipt_id: 501,
      receipt_number: 'GRN-000501',
      receipt_date: '2026-06-10',
      invoice_number: 'SUP-INV-1',
      supplier_id: 1,
      supplier_name: 'Acme Pharma',
      supplier_gst: 'GST123',
      taxable_value: '5000.00',
      discount: '250.00',
      cgst: '300.00',
      sgst: '300.00',
      igst: '0.00',
      total_tax: '600.00',
      gst_rate: '12.00',
      receipt_total: '1234.50',
    },
  ],
  summary: {
    receipt_count: 1,
    supplier_count: 1,
    total_taxable: '5000.00',
    total_discount: '250.00',
    total_cgst: '300.00',
    total_sgst: '300.00',
    total_igst: '0.00',
    total_tax: '600.00',
    gst_rate: '12.00',
    total_with_tax: '5600.00',
  },
};

const createStore = () =>
  configureStore({
    reducer: {
      auth: (state = { token: 'JWT123', user: null }) => state,
      [reportsApi.reportsApi.reducerPath]: reportsApi.reportsApi.reducer,
      [masterApi.masterApi.reducerPath]: masterApi.masterApi.reducer,
    },
    middleware: (gDM) =>
      gDM().concat(reportsApi.reportsApi.middleware, masterApi.masterApi.middleware),
  });

const renderPage = () =>
  render(
    <Provider store={createStore()}>
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <SupplierTaxReport />
        </MemoryRouter>
      </ThemeProvider>
    </Provider>
  );

beforeEach(() => {
  jest.clearAllMocks();
  mockedMaster.useGetSuppliersQuery.mockReturnValue({ data: [], isLoading: false, error: undefined });
  mockedReports.useGetSupplierTaxReportQuery.mockReturnValue({
    data: RECEIPT_FIXTURE,
    currentData: RECEIPT_FIXTURE,
    isLoading: false,
    isError: false,
    refetch: jest.fn(),
  });
});

describe('SupplierTaxReport page', () => {
  it('renders the page title', () => {
    renderPage();
    expect(screen.getAllByText('Supplier Tax Report').length).toBeGreaterThan(0);
  });

  it('renders the Overview / Receipt-wise / Supplier-wise switcher', () => {
    renderPage();
    expect(screen.getByText('Overview')).toBeInTheDocument();
    expect(screen.getByText('Receipt-wise')).toBeInTheDocument();
    expect(screen.getByText('Supplier-wise')).toBeInTheDocument();
  });

  it('shows the aggregate cards on the default Overview tab, without the table', () => {
    renderPage();
    expect(screen.getByText('Total Taxable')).toBeInTheDocument();
    expect(screen.getByText('₹5,000.00')).toBeInTheDocument();
    // Table columns belong to the detailed tabs only.
    expect(screen.queryByText('Receipt Total')).not.toBeInTheDocument();
  });

  it('shows the Overview charts on the Overview tab only', () => {
    renderPage();
    expect(screen.getByText('Tax by Date')).toBeInTheDocument();
    expect(screen.getByText('Top Suppliers by Total (incl tax)')).toBeInTheDocument();
    expect(screen.getAllByTestId('report-bar-chart')).toHaveLength(2);

    fireEvent.click(screen.getByText('Receipt-wise'));
    expect(screen.queryByTestId('report-bar-chart')).not.toBeInTheDocument();
    expect(screen.queryByText('Tax by Date')).not.toBeInTheDocument();
  });

  it('renders key tax table columns on the Receipt-wise tab, without the aggregate cards', () => {
    renderPage();
    fireEvent.click(screen.getByText('Receipt-wise'));
    expect(screen.getByText('Taxable Value')).toBeInTheDocument();
    expect(screen.getByText('Receipt Total')).toBeInTheDocument();
    expect(screen.getByText('Acme Pharma')).toBeInTheDocument();
    // Aggregates live on Overview only.
    expect(screen.queryByText('Total Taxable')).not.toBeInTheDocument();
  });

  it('formats the receipt total as ₹ and never renders NaN', () => {
    renderPage();
    fireEvent.click(screen.getByText('Receipt-wise'));
    // receipt_total "1234.50" -> ₹1,234.50
    expect(screen.getAllByText('₹1,234.50').length).toBeGreaterThan(0);
    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument();
  });

  // The "Receipt #" column used to render receipt_id (the internal PK). It must show the
  // server-generated GRN number, which is opaque and never rebuilt client-side.
  it('renders the generated receipt number in the Receipt # column, not the internal PK', () => {
    renderPage();
    fireEvent.click(screen.getByText('Receipt-wise'));
    expect(screen.getByText('GRN-000501')).toBeInTheDocument();
    expect(screen.queryByText('501')).not.toBeInTheDocument();
  });

  it('exports the generated receipt number in the CSV, not the internal PK', () => {
    renderPage();
    expect(mockCsvRows[0]['Receipt #']).toBe('GRN-000501');
  });

  it('renders a custom-template receipt number verbatim', () => {
    const custom = {
      ...RECEIPT_FIXTURE,
      rows: [{ ...RECEIPT_FIXTURE.rows[0], receipt_number: 'GRN/26-27/000042' }],
    };
    mockedReports.useGetSupplierTaxReportQuery.mockReturnValue({
      data: custom,
      currentData: custom,
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    });
    renderPage();
    fireEvent.click(screen.getByText('Receipt-wise'));
    expect(screen.getByText('GRN/26-27/000042')).toBeInTheDocument();
    expect(mockCsvRows[0]['Receipt #']).toBe('GRN/26-27/000042');
  });

  // Reproduces the live bug: header "10/10/2026 – DD/MM/YYYY" while August rows stayed
  // listed and the CSV stayed enabled. RTK Query keeps `data` across a skipped query;
  // only `currentData` is cleared.
  it('shows no stale rows and disables CSV while the range is half-picked', () => {
    mockedReports.useGetSupplierTaxReportQuery.mockImplementation((_args: unknown, opts: { skip?: boolean }) =>
      opts?.skip
        ? { data: RECEIPT_FIXTURE, currentData: undefined, isError: false, refetch: jest.fn() }
        : { data: RECEIPT_FIXTURE, currentData: RECEIPT_FIXTURE, isError: false, refetch: jest.fn() }
    );
    renderPage();
    fireEvent.click(screen.getByText('Receipt-wise'));
    expect(screen.getByText('GRN-000501')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Download CSV' })).toBeEnabled();

    fireEvent.click(screen.getByTestId('date-range-filter'));

    const calls = mockedReports.useGetSupplierTaxReportQuery.mock.calls;
    expect(calls[calls.length - 1][1]).toMatchObject({ skip: true });
    expect(screen.queryByText('GRN-000501')).not.toBeInTheDocument();
    expect(screen.getByText('Select an end date to load the report.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Download CSV' })).toBeDisabled();
    expect(mockCsvRows).toHaveLength(0);
  });

  it('shows a loader, not an empty table, while a tab switch fetches the other level', () => {
    mockedReports.useGetSupplierTaxReportQuery.mockImplementation((args: { level: string }) => ({
      data: RECEIPT_FIXTURE,
      currentData: args.level === 'receipt' ? RECEIPT_FIXTURE : undefined,
      isError: false,
      refetch: jest.fn(),
    }));
    renderPage();
    fireEvent.click(screen.getByText('Supplier-wise'));

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    expect(screen.queryByText(SUPPLIER_TAX_REPORT_LABELS.EMPTY_TABLE)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Download CSV' })).toBeDisabled();
  });

  // A failed refetch keeps the cached rows in currentData, but the page shows the
  // error panel, so the CSV must be off too.
  it('disables CSV while the error panel shows', () => {
    mockedReports.useGetSupplierTaxReportQuery.mockReturnValue({
      data: RECEIPT_FIXTURE,
      currentData: RECEIPT_FIXTURE,
      isError: true,
      error: { status: 500 },
      refetch: jest.fn(),
    });
    renderPage();
    fireEvent.click(screen.getByText('Receipt-wise'));
    expect(screen.getByText('Failed to load report data. Please try again later.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Download CSV' })).toBeDisabled();
  });
});
