import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { getTableColumns } from '../SalesPage.columns';
import { Product } from '../SalesPage.types';
import { brandColors } from '../../../theme/brandTokens';

const localDay = (offsetDays: number) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const item = (overrides: Partial<Product> = {}): Product => ({
  id: '1',
  name: '10 CC',
  batch: 'B-1',
  avlQty: '10',
  mrp: 600,
  sp: 1213.5,
  unit_selling_price: 11,
  expiry: `${localDay(30)}T00:00:00.000Z`,
  quantity: 10,
  type: 'Surgical',
  discount: 0,
  ...overrides,
});

const columns = (brand: boolean) =>
  getTableColumns({
    editingRowId: null,
    selectedItems: [],
    dispatch: jest.fn(),
    handleEditClick: jest.fn(),
    handleSaveClick: jest.fn(),
    handleCancelClick: jest.fn(),
    handleDeleteClick: jest.fn(),
    apiProducts: [],
    brand,
  });

const cell = (key: string, product: Product, brand = true) => {
  const column = columns(brand).find((c) => c.key === key)!;
  return render(<div data-testid="cell">{column.render!(product)}</div>);
};

describe('sale cart columns', () => {
  it('formats the money columns as rupees with 2 decimals', () => {
    cell('unit_price', item());
    expect(screen.getByTestId('cell')).toHaveTextContent(/^₹11\.00$/);
  });

  it('groups thousands and shows the total in bold', () => {
    cell('sp', item());
    expect(screen.getByTestId('cell')).toHaveTextContent(/^₹1,213\.50$/);
    cell('total_amount', item({ discount: 10 }));
    const total = screen.getByText('₹99.00');
    expect(total).toHaveStyle({ fontWeight: 700 });
  });

  it('right-aligns the numeric columns', () => {
    const right = columns(true).filter((c) => c.align === 'right').map((c) => c.key);
    expect(right).toEqual(['avlQty', 'unit_price', 'mrp', 'sp', 'total_amount', 'discount']);
  });

  it('wraps a near-expiry date in the amber pill in the brand look', () => {
    cell('expiry', item());
    const [y, m, d] = localDay(30).split('-');
    const pill = screen.getByText(`${d}/${m}/${y}`);
    expect(pill).toHaveStyle({
      backgroundColor: brandColors.warning50,
      border: `1px solid ${brandColors.apricot400}`,
      borderRadius: '99px',
    });
    expect(pill).toHaveTextContent('(Near expiry)');
  });

  it('wraps an expired date in the danger pill, with the status spoken', () => {
    cell('expiry', item({ expiry: `${localDay(-1)}T00:00:00.000Z` }));
    const [y, m, d] = localDay(-1).split('-');
    const pill = screen.getByText(`${d}/${m}/${y}`);
    expect(pill).toHaveStyle({
      backgroundColor: brandColors.danger50,
      border: `1px solid ${brandColors.danger700}`,
      color: brandColors.danger700,
    });
    expect(pill).toHaveTextContent('(Expired)');
  });

  it('leaves a far expiry unmarked', () => {
    cell('expiry', item({ expiry: `${localDay(200)}T00:00:00.000Z` }));
    expect(screen.getByTestId('cell').firstElementChild).toBeNull();
  });

  it('leaves a near-expiry date unmarked outside the brand look', () => {
    cell('expiry', item(), false);
    expect(screen.getByTestId('cell').firstElementChild).toBeNull();
  });
});
