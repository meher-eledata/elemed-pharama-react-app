import React from 'react';
import {
  Box,
  Typography,
  TextField,
  FormControl,
  Select,
  MenuItem,
  Autocomplete,
  IconButton,
  InputAdornment,
} from '@mui/material';
import { StandardButton } from '../../../components/Common';
import RemoveIcon from '@mui/icons-material/Remove';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import { CartIcon, ChevronDownIcon, SearchIcon } from '../../../components/icons/brand';
import { ProductSelectionContainer, FormFieldsContainer } from '../SalesPage.styles';
import { brandColors as c, brandShadow } from '../../../theme/brandTokens';
import { SALES_PAGE_LABELS } from '../../../config/label/SalesPage.labels';
import { SALES_PAGE_CONSTANTS } from '../../../config/constants/SalesPage.constants';
import { useGetDoctorNamesQuery } from '../../../redux/slices/salesApi';
import { CircularProgress } from '@mui/material';
import dayjs from 'dayjs';

// Field labels: 15px/600 ink, 6px above the field.
const labelSx = { display: 'block', mb: '6px', fontSize: '15px', fontWeight: 600, lineHeight: 1.5, color: c.ink };

// Disabled fields keep the brand look (iris-200 outline) with slate text.
const disabledTextSx = {
  '& .MuiInputBase-input.Mui-disabled': { color: c.slate, WebkitTextFillColor: c.slate },
  '& .MuiOutlinedInput-root.Mui-disabled .MuiOutlinedInput-notchedOutline': { borderColor: c.iris200 },
};

// Discount, Discount Authorized by and Add to Cart: one bottom-aligned group
// that wraps internally; the button stays right-aligned via margin-left auto.
const discountGroupSx = {
  display: 'flex',
  alignItems: 'flex-end',
  flexWrap: 'wrap',
  gap: '16px 24px',
  flex: '1 1 auto',
  minWidth: 0,
};

// The 48px search fields (Find product, Discount Authorized by): a 22px iris
// search icon at the left and the popup toggle as a 40px iris-50 square inside
// the right edge. `&&&` outranks Autocomplete's own input-root padding.
const searchFieldSx = {
  '&&& .MuiOutlinedInput-root': { height: 48, padding: '0 48px 0 14px', backgroundColor: c.white },
  '&&& .MuiAutocomplete-input': {
    padding: 0,
    fontSize: '16px',
    fontWeight: 500,
    color: c.ink,
    '&::placeholder': { color: c.ink, opacity: 1, fontWeight: 400 },
  },
  '&&& .MuiAutocomplete-endAdornment': { right: 4 },
  '& .MuiAutocomplete-popupIndicator': {
    width: 40,
    height: 40,
    margin: 0,
    padding: 0,
    borderRadius: '10px',
    backgroundColor: c.iris50,
    '&:hover': { backgroundColor: c.iris100 },
  },
  ...disabledTextSx,
};

const searchAdornment = (
  <InputAdornment position="start" sx={{ mr: '10px', ml: 0 }}>
    <SearchIcon size={22} strokeWidth={2} tone="iris" />
  </InputAdornment>
);

const popupToggleIcon = <ChevronDownIcon size={20} strokeWidth={2} tone="iris" />;

// Dropdown list: white card with an iris-200 border, 44px rows with an iris-50
// hover. Nested selectors outrank the listbox's own option styles.
const searchPopperSx = {
  '& .MuiPaper-root': {
    marginTop: '8px',
    backgroundColor: c.white,
    border: `1px solid ${c.iris200}`,
    borderRadius: '16px',
    boxShadow: brandShadow.popover,
    padding: '8px',
    '& .MuiAutocomplete-noOptions, & .MuiAutocomplete-loading': { fontSize: '15px', color: c.slate, padding: '10px 12px' },
    '& .MuiAutocomplete-listbox': {
      padding: 0,
      maxHeight: '336px',
      '& .MuiAutocomplete-option': {
        minHeight: '44px',
        padding: '8px 12px',
        borderRadius: '10px',
        fontSize: '15px',
        fontWeight: 500,
        color: c.ink,
        '&.Mui-focused': { backgroundColor: c.iris50 },
        '&[aria-selected="true"], &[aria-selected="true"].Mui-focused': { backgroundColor: c.iris100 },
      },
    },
  },
};

// Brand / Type / Batch selects (48px via the brand theme).
const selectSx = { '& .MuiSelect-icon': { color: c.iris700 }, ...disabledTextSx };

// Qty stepper minus/plus segments.
const stepperButtonSx = {
  width: 48,
  height: 46,
  borderRadius: 0,
  backgroundColor: c.iris100,
  color: c.iris700,
  '&:hover': { backgroundColor: c.iris200 },
  '&.Mui-focusVisible': { outline: `3px solid ${c.iris700}`, outlineOffset: '-3px' },
  '&.Mui-disabled': { backgroundColor: c.iris100, color: c.iris400 },
  '& svg': { fontSize: '20px' },
};

const hideNumberSpinners = {
  '& input[type=number]': { MozAppearance: 'textfield' },
  '& input[type=number]::-webkit-outer-spin-button, & input[type=number]::-webkit-inner-spin-button': { WebkitAppearance: 'none', margin: 0 },
};

interface ProductSelectionFormProps {
  // Product Search
  findProduct: string;
  isProductSelected: boolean;
  isProductsLoading: boolean;
  productOptions: Array<{ name: string; currentQuantity?: number }>;
  onProductInputChange: (value: string) => void;
  onProductChange: (value: string | null) => void;
  onClearProduct: () => void;

  // Brand
  showBrandDropdown: boolean;
  availableBrands: Array<{ id: number; brand_name: string; currentQuantity?: number }>;
  brand: string;
  brandId: number | null;
  onBrandChange: (brandId: number, brandName: string) => void;
  isBrandsLoading: boolean;

  // Type
  showTypeDropdown: boolean;
  availableTypes: Array<{ type: string; product_id: number; currentQuantity?: number }>;
  productType: string;
  selectedTypeProductId: number | null;
  onTypeChange: (type: string, productId: number) => void;
  isTypesLoading: boolean;

  // Batch
  showBatchDropdown: boolean;
  availableBatches: Array<{ batch_number: string; current_qty: number; expiry_date?: string }>;
  batch: string;
  onBatchChange: (value: string) => void;
  isBatchesLoading: boolean;

  // Quantity
  qty: number;
  onQtyChange: (value: number) => void;

  // Discount
  discount: number;
  onDiscountChange: (value: number) => void;

  // Discount Authorized By
  discountAuthorizedBy?: string;
  discountAuthorizedById?: number;
  onDiscountAuthorizedByChange: (value: string, doctorId?: number) => void;

  // Add to Cart
  onAddToCart: () => void;
  isValidating: boolean;
  validationError: string;
  validatedData: any;
}

const ProductSelectionForm: React.FC<ProductSelectionFormProps> = ({
  findProduct,
  isProductSelected,
  isProductsLoading,
  productOptions,
  onProductInputChange,
  onProductChange,
  onClearProduct,
  showBrandDropdown,
  availableBrands,
  brand,
  brandId,
  onBrandChange,
  isBrandsLoading,
  showTypeDropdown,
  availableTypes,
  productType,
  selectedTypeProductId,
  onTypeChange,
  isTypesLoading,
  showBatchDropdown,
  availableBatches,
  batch,
  onBatchChange,
  isBatchesLoading,
  qty,
  onQtyChange,
  discount,
  onDiscountChange,
  discountAuthorizedBy,
  discountAuthorizedById,
  onDiscountAuthorizedByChange,
  onAddToCart,
  isValidating,
  validationError,
  validatedData,
}) => {
  const { data: doctorNames = [], isLoading: isLoadingDoctorNames } = useGetDoctorNamesQuery();
  const [productSearchOpen, setProductSearchOpen] = React.useState(false);

  // Reset dropdown state when product selection changes or products load
  React.useEffect(() => {
    if (isProductSelected) {
      setProductSearchOpen(false);
    }
  }, [isProductSelected]);

  // Close dropdown when products are loading to prevent stale state
  React.useEffect(() => {
    if (isProductsLoading) {
      setProductSearchOpen(false);
    }
  }, [isProductsLoading]);

  const handleOpen = () => {
    // Only open if not loading - show no options text if empty
    if (!isProductsLoading) {
      setProductSearchOpen(true);
    }
  };

  return (
    <ProductSelectionContainer>
      <FormFieldsContainer>
        {/* Find Product: takes the row's spare width ahead of the Discount group
            (which only grows to fill a row it wraps onto alone). */}
        <Box sx={{ display: 'flex', flexDirection: 'column', flex: '1000 1 360px', minWidth: 240 }}>
          <Typography component="label" htmlFor="sale-find-product" variant="body2" sx={labelSx}>
            {SALES_PAGE_LABELS.FIND_PRODUCT_LABEL}
          </Typography>
          <Autocomplete
            key={`${isProductSelected ? 'selected' : 'not-selected'}-${productOptions.length}`}
            id="sale-find-product"
            freeSolo
            forcePopupIcon
            open={productSearchOpen && !isProductsLoading}
            onOpen={handleOpen}
            onClose={() => setProductSearchOpen(false)}
            options={
              isProductsLoading
                ? []
                : productOptions.length > 0
                  ? productOptions
                  : []
            }
            getOptionLabel={(option) => typeof option === 'string' ? option : option.name}
            renderOption={(props, option) => (
              <li {...props} key={typeof option === 'string' ? option : option.name}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: '12px', width: '100%', alignItems: 'center' }}>
                  <Typography sx={{ fontSize: '15px', fontWeight: 500, color: c.ink }}>{typeof option === 'string' ? option : option.name}</Typography>
                  <Typography sx={{ fontSize: '15px', fontWeight: 600, color: c.ink, whiteSpace: 'nowrap', minWidth: 52, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                    {typeof option === 'string' ? 0 : (option.currentQuantity || 0)}
                  </Typography>
                </Box>
              </li>
            )}
            value={findProduct || ''}
            noOptionsText={isProductsLoading ? "Loading products..." : "No products found"}
            loading={isProductsLoading}
            onInputChange={(_, v) => {
              onProductInputChange(v);
            }}
            onChange={(_, v) => {
              const value = typeof v === 'string' ? v : v?.name || "";
              if (value && value !== "Loading products..." && value !== "No products found") {
                onProductChange(value);
                setProductSearchOpen(false);
              } else {
                onProductChange("");
              }
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && findProduct) {
                e.preventDefault();
              }
            }}
            disableClearable
            popupIcon={popupToggleIcon}
            slotProps={{ popper: { sx: searchPopperSx } }}
            sx={searchFieldSx}
            renderInput={(params) => (
              <TextField
                {...params}
                placeholder={
                  isProductsLoading
                    ? "Loading products..."
                    : "Search for a product..."
                }
                variant="outlined"
                InputProps={{
                  ...params.InputProps,
                  startAdornment: searchAdornment,
                  endAdornment: (
                    <>
                      {isProductSelected && (
                        <InputAdornment
                          position="end"
                          sx={{
                            opacity: 0,
                            transition: 'opacity 0.2s',
                            '&:hover': {
                              opacity: 1,
                            },
                            '.MuiOutlinedInput-root:hover &': {
                              opacity: 1,
                            },
                            // Shown while the field or the button itself has focus,
                            // so a keyboard user tabbing onto it can see it.
                            '.MuiOutlinedInput-root:focus-within &': {
                              opacity: 1,
                            },
                          }}
                        >
                          <IconButton
                            size="small"
                            aria-label={SALES_PAGE_LABELS.CLEAR_PRODUCT_LABEL}
                            disableFocusRipple
                            onClick={(e) => {
                              e.stopPropagation();
                              onClearProduct();
                            }}
                            sx={{
                              padding: '4px',
                              color: c.slate,
                              '&:hover': { backgroundColor: c.iris50, color: c.ink },
                              '&.Mui-focusVisible': { outline: `2px solid ${c.iris700}`, outlineOffset: '0px', color: c.ink },
                            }}
                          >
                            <CloseIcon fontSize="small" />
                          </IconButton>
                        </InputAdornment>
                      )}
                      {params.InputProps.endAdornment}
                    </>
                  ),
                }}
              />
            )}
          />
        </Box>

        {/* Quantity */}
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
          <Typography component="label" htmlFor="sale-qty" variant="body2" sx={labelSx}>{SALES_PAGE_LABELS.QUANTITY_LABEL}</Typography>
          <Box sx={{
            display: 'flex',
            boxSizing: 'border-box',
            height: '48px',
            border: `1px solid ${c.iris200}`,
            borderRadius: '12px',
            overflow: 'hidden',
            backgroundColor: c.white,
          }}>
            <IconButton
              aria-label={SALES_PAGE_LABELS.DECREASE_QTY_LABEL}
              disableFocusRipple
              onClick={() => onQtyChange(Math.max(SALES_PAGE_CONSTANTS.MIN_QUANTITY, qty - 1))}
              disabled={!isProductSelected}
              sx={stepperButtonSx}
            >
              <RemoveIcon />
            </IconButton>
            <TextField
              id="sale-qty"
              value={qty}
              onChange={(e) => onQtyChange(parseInt(e.target.value) || SALES_PAGE_CONSTANTS.MIN_QUANTITY)}
              disabled={!isProductSelected}
              variant="standard"
              InputProps={{ disableUnderline: true }}
              sx={{
                width: '64px',
                '& .MuiInput-root': { height: '46px' },
                // Inset iris-700 ring, as on the stepper buttons either side.
                '& .MuiInput-root.Mui-focused': { outline: `3px solid ${c.iris700}`, outlineOffset: '-3px' },
                '& .MuiInput-input': {
                  textAlign: 'center',
                  padding: 0,
                  fontSize: '16px',
                  fontWeight: 600,
                  color: c.ink,
                },
                ...disabledTextSx,
              }}
            />
            <IconButton
              aria-label={SALES_PAGE_LABELS.INCREASE_QTY_LABEL}
              disableFocusRipple
              onClick={() => onQtyChange(qty + 1)}
              disabled={!isProductSelected}
              sx={stepperButtonSx}
            >
              <AddIcon />
            </IconButton>
          </Box>
        </Box>

        {/* Brand Dropdown */}
        {showBrandDropdown && (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <Typography variant="body2" sx={labelSx}>Brand</Typography>
            <FormControl sx={{ width: '160px' }}>
              <Select
                value={brandId || ""}
                onChange={(e) => {
                  const selectedBrand = availableBrands.find(b => b.id === Number(e.target.value));
                  if (selectedBrand) {
                    onBrandChange(selectedBrand.id, selectedBrand.brand_name);
                  }
                }}
                displayEmpty
                disabled={isBrandsLoading}
                renderValue={(selected) => {
                  if (!selected) return <em>Select Brand</em>;
                  const selectedBrand = availableBrands.find(b => b.id === selected);
                  return selectedBrand ? selectedBrand.brand_name : '';
                }}
                sx={selectSx}
              >
                <MenuItem value="" disabled>
                  <em>Select Brand</em>
                </MenuItem>
                {isBrandsLoading ? (
                  <MenuItem disabled>
                    <CircularProgress size={16} sx={{ mr: 1 }} />
                    Loading brands...
                  </MenuItem>
                ) : (
                  availableBrands.map((brandItem) => (
                    <MenuItem key={brandItem.id} value={brandItem.id}>
                      <Typography sx={{ fontSize: '15px' }}>{brandItem.brand_name}</Typography>
                    </MenuItem>
                  ))
                )}
              </Select>
            </FormControl>
          </Box>
        )}

        {/* Type Dropdown */}
        {showTypeDropdown && (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <Typography variant="body2" sx={labelSx}>{SALES_PAGE_LABELS.TYPE_LABEL}</Typography>
            <FormControl sx={{ width: '160px' }}>
              <Select
                value={productType || ""}
                onChange={(e) => {
                  const selectedType = availableTypes.find(t => t.type === e.target.value);
                  if (selectedType) {
                    onTypeChange(selectedType.type, selectedType.product_id);
                  }
                }}
                displayEmpty
                disabled={isTypesLoading}
                renderValue={(selected) => {
                  if (!selected) return <em>{SALES_PAGE_LABELS.TYPE_PLACEHOLDER}</em>;
                  const selectedType = availableTypes.find(t => t.type === selected);
                  return selectedType ? selectedType.type : '';
                }}
                sx={selectSx}
              >
                <MenuItem value="" disabled>
                  <em>{SALES_PAGE_LABELS.TYPE_PLACEHOLDER}</em>
                </MenuItem>
                {isTypesLoading ? (
                  <MenuItem disabled>
                    <CircularProgress size={16} sx={{ mr: 1 }} />
                    Loading types...
                  </MenuItem>
                ) : (
                  availableTypes.map((typeItem) => (
                    <MenuItem key={`${typeItem.type}-${typeItem.product_id}`} value={typeItem.type}>
                      <Typography sx={{ fontSize: '15px' }}>{typeItem.type}</Typography>
                    </MenuItem>
                  ))
                )}
              </Select>
            </FormControl>
          </Box>
        )}

        {/* Batch Dropdown */}
        {showBatchDropdown && (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <Typography variant="body2" sx={labelSx}>Batch Number</Typography>
            <FormControl sx={{ width: '180px' }}>
              <Select
                value={batch || ""}
                onChange={(e) => onBatchChange(e.target.value)}
                displayEmpty
                disabled={isBatchesLoading}
                renderValue={(selected) => {
                  if (!selected) return <em>Select Batch</em>;
                  // Find matching batch to show number only in the select box
                  return selected as string;
                }}
                sx={{
                  ...selectSx,
                  '& .MuiSelect-select': {
                    whiteSpace: 'nowrap',
                    overflow: 'visible',
                    textOverflow: 'clip',
                    paddingRight: '32px !important',
                  },
                }}
              >
                <MenuItem value="" disabled>
                  <em>Select Batch</em>
                </MenuItem>
                {isBatchesLoading ? (
                  <MenuItem disabled>
                    <CircularProgress size={16} sx={{ mr: 1 }} />
                    Loading batches...
                  </MenuItem>
                ) : (
                  availableBatches.map((batchItem) => {
                    const expiry = batchItem.expiry_date ? dayjs(batchItem.expiry_date) : null;
                    const expiryLabel = expiry && expiry.isValid() ? expiry.format('MMM YYYY') : '';
                    return (
                      <MenuItem key={batchItem.batch_number} value={batchItem.batch_number} sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center', gap: '8px' }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                          <Typography sx={{ fontSize: '15px', fontWeight: 500 }}>{batchItem.batch_number}</Typography>
                          {expiryLabel && (
                            <Typography sx={{ fontSize: '13px', color: c.slate, fontWeight: 400, whiteSpace: 'nowrap' }}>
                              {`Exp: ${expiryLabel}`}
                            </Typography>
                          )}
                        </Box>
                        <Typography sx={{ fontSize: '14px', color: c.slate, whiteSpace: 'nowrap', ml: 2, fontWeight: 400 }}>
                          {`Qty: ${batchItem.current_qty ?? 0}`}
                        </Typography>
                      </MenuItem>
                    );
                  })
                )}
              </Select>
            </FormControl>
          </Box>
        )}
      </FormFieldsContainer>

      {/* Discount, Discount Authorized by and Add to Cart wrap as one group, so
          the button keeps its fields' row instead of wrapping alone. */}
      <Box sx={discountGroupSx}>
        {/* Discount */}
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
          <Typography component="label" htmlFor="sale-discount" variant="body2" sx={labelSx}>{SALES_PAGE_LABELS.DISCOUNT_LABEL}</Typography>
          <TextField
            id="sale-discount"
            value={discount}
            onChange={(e) => {
              let inputValue = e.target.value;
              // Prevent leading zero (e.g., "05" -> "5")
              if (inputValue.length > 1 && inputValue.startsWith('0')) {
                inputValue = inputValue.substring(1);
                e.target.value = inputValue; // Force browser to sync immediately
              }
              // Allow empty string or valid number
              if (inputValue === '') {
                onDiscountChange(0);
                onDiscountAuthorizedByChange(''); // Clear authorization when discount is 0
              } else {
                const numValue = parseFloat(inputValue);
                if (!isNaN(numValue)) {
                  onDiscountChange(Math.max(SALES_PAGE_CONSTANTS.MIN_DISCOUNT, Math.min(SALES_PAGE_CONSTANTS.MAX_DISCOUNT, numValue)));
                  if (numValue === 0) {
                    onDiscountAuthorizedByChange(''); // Clear authorization when discount is 0
                  }
                }
              }
            }}
            onFocus={(e) => {
              // Select all text when focused so typing replaces the value
              e.target.select();
            }}
            disabled={!isProductSelected}
            sx={{
              width: '104px',
              '& .MuiOutlinedInput-root': { height: '48px' },
              '& .MuiInputBase-input': {
                textAlign: 'center',
                fontSize: '16px',
                fontWeight: 500,
                color: c.ink,
              },
              ...hideNumberSpinners,
              ...disabledTextSx,
            }}
            type="number"
            inputProps={{
              step: "1",
              min: 0,
              max: 100
            }}
          />
        </Box>

        {/* Discount Authorized By - appears when discount > 0 (mandatory) */}
        {discount > 0 && (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <Typography variant="body2" sx={labelSx}>
              Discount Authorized by <span style={{ color: c.danger700 }}>*</span>
            </Typography>
            <Autocomplete
              freeSolo
              forcePopupIcon
              openOnFocus
              options={isLoadingDoctorNames ? [] : doctorNames}
              value={doctorNames.find(d => d.name === discountAuthorizedBy) || null}
              getOptionLabel={(option: { id: string; name: string } | string | null) => {
                if (typeof option === 'string') return option;
                if (option && typeof option === 'object' && option !== null && 'name' in option) {
                  return option.name;
                }
                return '';
              }}
              onChange={(_, newValue: { id: string; name: string } | string | null) => {
                if (!newValue) {
                  onDiscountAuthorizedByChange('', undefined);
                  return;
                }

                // Handle both object and string formats
                if (typeof newValue === 'string') {
                  // If it's a string, try to find matching doctor
                  const matchingDoctor = doctorNames.find(d =>
                    d.name.toLowerCase().trim() === newValue.toLowerCase().trim()
                  );
                  if (matchingDoctor) {
                    onDiscountAuthorizedByChange(matchingDoctor.name, parseInt(matchingDoctor.id));
                  } else {
                    onDiscountAuthorizedByChange(newValue, undefined);
                  }
                } else if (newValue && typeof newValue === 'object' && 'name' in newValue) {
                  // If it's an object, extract name and ID
                  onDiscountAuthorizedByChange(newValue.name, parseInt(newValue.id));
                }
              }}
              onInputChange={(_, newInputValue) => {
                // When typing, try to find matching doctor (case-insensitive)
                if (!newInputValue) {
                  onDiscountAuthorizedByChange('', undefined);
                  return;
                }

                // Try exact match first
                let matchingDoctor = doctorNames.find(d =>
                  d.name.toLowerCase().trim() === newInputValue.toLowerCase().trim()
                );

                // If exact match not found, try partial match
                if (!matchingDoctor && newInputValue.length > 2) {
                  matchingDoctor = doctorNames.find(d =>
                    d.name.toLowerCase().trim().startsWith(newInputValue.toLowerCase().trim()) ||
                    newInputValue.toLowerCase().trim().startsWith(d.name.toLowerCase().trim())
                  );
                }

                if (matchingDoctor) {
                  onDiscountAuthorizedByChange(matchingDoctor.name, parseInt(matchingDoctor.id));
                } else {
                  onDiscountAuthorizedByChange(newInputValue, undefined);
                }
              }}
              disabled={!isProductSelected}
              loading={isLoadingDoctorNames}
              noOptionsText="No doctors found"
              popupIcon={popupToggleIcon}
              slotProps={{ popper: { sx: searchPopperSx } }}
              sx={{ width: '264px', ...searchFieldSx }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  placeholder="Search doctor name..."
                  variant="outlined"
                  InputProps={{
                    ...params.InputProps,
                    startAdornment: searchAdornment,
                  }}
                />
              )}
            />
          </Box>
        )}

        {/* Add to Cart Button */}
        <StandardButton
          startIcon={<CartIcon size={22} tone="ink" />}
          onClick={onAddToCart}
          disabled={isValidating} // Only disable when actively validating, allow clicks to show warnings
          variant="primary"
          size="large"
          sx={{
            '& .MuiButton-startIcon': { margin: '0 8px 0 0' },
            marginLeft: 'auto', // Right-aligned when it wraps onto its own row
            opacity: (!!validationError || !validatedData) ? 0.6 : 1, // Visual indicator when disabled
            minWidth: '140px', // Fixed width to prevent layout shift across systems
            flexShrink: 0, // Prevent button from shrinking
          }}
        >
          {isValidating ? 'Validating...' : SALES_PAGE_LABELS.ADD_TO_CART_BUTTON}
        </StandardButton>
      </Box>
    </ProductSelectionContainer>
  );
};

export default ProductSelectionForm;

