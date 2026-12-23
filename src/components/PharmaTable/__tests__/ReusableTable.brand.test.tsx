import React from 'react';
import { render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import BrandAppScope from '../../../theme/BrandAppScope';
import { brandColors } from '../../../theme/brandTokens';
import { ReusableTable, TableColumn } from '../index';

interface Row { name: string; amount: string }

const columns: TableColumn<Row>[] = [
  { key: 'name', header: 'Name' },
  { key: 'amount', header: 'Amount', align: 'right' },
];

const tableProps = (data: Row[]) => ({
  columns,
  data,
  selectedRows: [],
  setSelectedRows: jest.fn(),
  searchAndFilterConfig: { filterOptions: [] },
  currentSearchTerm: '',
  onSearchChange: jest.fn(),
  showFilters: false,
  onShowFiltersToggle: jest.fn(),
  onFilterSelect: jest.fn(),
  totalRows: data.length,
  rowsPerPage: 10,
  currentPage: 1,
  onPageChange: jest.fn(),
  onSortRequest: jest.fn(),
  sortConfig: { key: '', direction: 'asc' as const },
  summaryContent: <div>Cart summary</div>,
});

const rows: Row[] = [{ name: 'Alpha', amount: '₹10.00' }];

describe('ReusableTable brand look', () => {
  it('draws an iris-100 header with ink text inside BrandAppScope', () => {
    render(<BrandAppScope><ReusableTable {...tableProps(rows)} /></BrandAppScope>);
    expect(screen.getByRole('columnheader', { name: 'Name' })).toHaveStyle({
      backgroundColor: brandColors.iris100,
      color: brandColors.ink,
      padding: '13px 12px',
    });
    expect(screen.getByRole('cell', { name: 'Alpha' })).toHaveStyle({ fontSize: '15px', padding: '10px 12px' });
  });

  it('keeps the old grey header outside the scope', () => {
    render(<ReusableTable {...tableProps(rows)} />);
    expect(screen.getByRole('columnheader', { name: 'Name' })).toHaveStyle({
      backgroundColor: '#F9FAFB',
      color: '#374151',
    });
    expect(screen.getByRole('cell', { name: 'Alpha' })).toHaveStyle({ fontSize: '14px', padding: '12px 16px' });
  });

  it.each([
    ['inside', true],
    ['outside', false],
  ])('renders summaryContent after the rows and before the pagination (%s the scope)', (_, inScope) => {
    const table = <ReusableTable {...tableProps(rows)} />;
    render(inScope ? <BrandAppScope>{table}</BrandAppScope> : table);
    const summary = screen.getByText('Cart summary');
    const rowsTable = screen.getByRole('table');
    const pagination = screen.getByText('of 1 pages');
    expect(rowsTable.compareDocumentPosition(summary) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(summary.compareDocumentPosition(pagination) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('puts the rows, summary and pagination in one card inside the scope', () => {
    render(<BrandAppScope><ReusableTable {...tableProps(rows)} /></BrandAppScope>);
    const card = screen.getByText('Cart summary').parentElement as HTMLElement;
    expect(card).toHaveStyle({ border: `1px solid ${brandColors.iris200}`, borderRadius: '16px' });
    expect(within(card).getByRole('table')).toBeInTheDocument();
    expect(within(card).getByText('of 1 pages')).toBeInTheDocument();
  });

  it('shows summaryContent on an empty table too', () => {
    render(<BrandAppScope><ReusableTable {...tableProps([])} /></BrandAppScope>);
    expect(screen.getByText('Cart summary')).toBeInTheDocument();
    expect(screen.getByText('No data available')).toBeInTheDocument();
  });

  it.each([
    ['inside', true],
    ['outside', false],
  ])('applies align right to the header and body cells (%s the scope)', (_, inScope) => {
    const table = <ReusableTable {...tableProps(rows)} />;
    render(inScope ? <BrandAppScope>{table}</BrandAppScope> : table);
    expect(screen.getByRole('columnheader', { name: 'Amount' })).toHaveStyle({ textAlign: 'right' });
    expect(screen.getByRole('cell', { name: '₹10.00' })).toHaveStyle({ textAlign: 'right' });
    expect(screen.getByRole('cell', { name: 'Alpha' })).toHaveStyle({ textAlign: 'left' });
  });
});
