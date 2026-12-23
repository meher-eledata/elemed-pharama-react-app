import React from 'react';
import { Box, TextField, IconButton, Tooltip } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import { TableColumn } from '../../components/PharmaTable';
import { TrashIcon } from '../../components/icons/brand';
import { Product } from './SalesPage.types';
import { expiryCalendarDay, isNearExpiry } from './SalesPage.utils';
import { formatCurrency } from '../../utils/reportFormat';
import { brandColors as c } from '../../theme/brandTokens';
import { AppDispatch } from '../../redux/store';
import { updateItemDetails } from '../../redux/slices/cartSlice';

interface GetTableColumnsParams {
  editingRowId: string | null;
  selectedItems: string[];
  dispatch: AppDispatch;
  handleEditClick: (productId: string) => void;
  handleSaveClick: () => void;
  handleCancelClick: () => void;
  handleDeleteClick: (productId?: string) => void;
  apiProducts: any[];
  // Brand look (inside BrandAppScope): near-expiry dates get the amber pill.
  brand?: boolean;
}

// Row edit fields (Units, Type, Disc %).
const editFieldSx = (width: number) => ({
  width,
  '& .MuiOutlinedInput-root': { borderRadius: '8px', height: '36px' },
});

// 44px icon hit areas: iris-50 hover, iris-700 keyboard ring.
const actionButtonSx = {
  width: 44,
  height: 44,
  borderRadius: '12px',
  color: c.slate,
  '&:hover': { backgroundColor: c.iris50 },
  '&.Mui-focusVisible': { outline: `3px solid ${c.iris700}`, outlineOffset: '-3px' },
};

// Amber outline pill on an expiry within the near-expiry horizon (or past it).
// The negative margin keeps the date where an unmarked date sits.
const nearExpiryPillSx = {
  display: 'inline-block',
  marginLeft: '-11px',
  padding: '3px 10px',
  borderRadius: '99px',
  whiteSpace: 'nowrap',
  border: `1px solid ${c.apricot400}`,
  backgroundColor: c.warning50,
};

// DD/MM/YYYY of the expiry's own calendar day (no UTC-midnight shift).
const formatExpiry = (expiry: string) => {
  const d = expiryCalendarDay(expiry) ?? new Date(expiry);
  if (isNaN(d.getTime())) return expiry;
  return d.toLocaleDateString('en-GB');
};

// Discount Field Component
const DiscountField: React.FC<{
  item: Product;
  dispatch: AppDispatch;
  isEditing: boolean;
}> = ({ item, dispatch, isEditing }) => {
  if (!isEditing) {
    return <span>{item.discount}</span>;
  }

  return (
    <TextField
      value={item.discount}
      onChange={(e) => {
        let inputValue = e.target.value;
        // Prevent leading zero (e.g., "05" -> "5")
        if (inputValue.length > 1 && inputValue.startsWith('0')) {
          inputValue = inputValue.substring(1);
          e.target.value = inputValue; // Force browser to sync immediately
        }
        const value = parseInt(inputValue) || 0;
        dispatch(updateItemDetails({
          id: item.id,
          updates: {
            discount: Math.max(0, Math.min(100, value)),
          }
        }));
      }}
      onFocus={(e) => {
        e.target.select();
      }}
      size="small"
      type="number"
      inputProps={{ min: 0, max: 100, step: "1", style: { textAlign: 'center' } }}
      sx={editFieldSx(80)}
    />
  );
};

export const getTableColumns = ({
  editingRowId,
  selectedItems,
  dispatch,
  handleEditClick,
  handleSaveClick,
  handleCancelClick,
  handleDeleteClick,
  apiProducts,
  brand = false,
}: GetTableColumnsParams): TableColumn<Product>[] => [
    {
      key: "checkbox",
      header: "",
      sortable: false,
    },
    {
      key: "name",
      header: "Product",
      render: (item) => <Box component="span" sx={{ fontWeight: 600 }}>{item.name}</Box>
    },
    {
      key: "avlQty",
      header: "Units",
      align: 'right',
      render: (item) => (
        editingRowId === item.id ? (
          <TextField
            value={item.avlQty}
            onChange={(e) => {
              dispatch(updateItemDetails({
                id: item.id,
                updates: { avlQty: e.target.value }
              }));
            }}
            size="small"
            sx={editFieldSx(100)}
          />
        ) : (
          Math.floor(parseFloat(item.avlQty || '0'))
        )
      )
    },
    {
      key: "pack_qty",
      header: "Package Info",
      render: (item) => item.pack_qty || 1
    },
    {
      key: "unit_price",
      header: "Unit Price",
      align: 'right',
      nowrap: true,
      render: (item) => formatCurrency(item.unit_selling_price || 0)
    },
    {
      key: "mrp",
      header: "Box MRP",
      align: 'right',
      nowrap: true,
      render: (item) => formatCurrency(item.mrp || 0)
    },
    {
      key: "sp",
      header: "Box SP",
      align: 'right',
      nowrap: true,
      render: (item) => formatCurrency(item.sp || 0)
    },
    {
      key: "total_amount",
      header: "Total Amount",
      align: 'right',
      nowrap: true,
      render: (item) => {
        const discountMultiplier = 1 - ((item.discount || 0) / 100);
        const total = (item.unit_selling_price || 0) * item.quantity * discountMultiplier;
        return <Box component="span" sx={{ fontWeight: 700 }}>{formatCurrency(total)}</Box>;
      }
    },
    {
      key: "expiry",
      header: "Expiry",
      nowrap: true,
      render: (item) => {
        if (!item.expiry) return '—';
        const label = formatExpiry(item.expiry);
        return brand && isNearExpiry(item.expiry)
          ? <Box component="span" sx={nearExpiryPillSx}>{label}</Box>
          : label;
      }
    },

    {
      key: "type",
      header: "Type",
      render: (item) => (
        editingRowId === item.id ? (
          <TextField
            value={item.type}
            onChange={(e) => {
              dispatch(updateItemDetails({
                id: item.id,
                updates: { type: e.target.value }
              }));
            }}
            size="small"
            sx={editFieldSx(100)}
          />
        ) : (
          item.type
        )
      )
    },
    {
      key: "discount",
      header: "Disc %",
      align: 'right',
      render: (item) => (
        <DiscountField
          item={item}
          dispatch={dispatch}
          isEditing={editingRowId === item.id}
        />
      )
    },

    {
      key: "actions",
      header: "Actions",
      sortable: false,
      render: (item) => (
        <Box sx={{ display: 'flex', gap: '4px', justifyContent: 'center', alignItems: 'center', width: '100%' }}>
          {editingRowId === item.id ? (
            <>
              <IconButton aria-label="Save" disableFocusRipple onClick={handleSaveClick} sx={{ ...actionButtonSx, color: c.ink }}>
                <CheckIcon fontSize="small" />
              </IconButton>
              <IconButton aria-label="Cancel edit" disableFocusRipple onClick={handleCancelClick} sx={{ ...actionButtonSx, color: c.ink }}>
                <CloseIcon fontSize="small" />
              </IconButton>
            </>
          ) : (
            <>
              <IconButton aria-label="Edit" disableFocusRipple onClick={() => handleEditClick(item.id)} sx={actionButtonSx}>
                <EditIcon fontSize="small" />
              </IconButton>
              <Tooltip
                title={
                  selectedItems.length > 1
                    ? `Delete this item (${selectedItems.length} items selected)`
                    : "Delete this item"
                }
                arrow
              >
                <IconButton
                  disableFocusRipple
                  onClick={() => handleDeleteClick(item.id)}
                  sx={actionButtonSx}
                >
                  {/* Red while this row is part of a multi-row selection. */}
                  <TrashIcon
                    size={20}
                    tone={selectedItems.includes(item.id) && selectedItems.length > 1 ? 'danger' : 'slate'}
                  />
                </IconButton>
              </Tooltip>
            </>
          )}
        </Box>
      )
    },
  ];
