import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Box, Snackbar, Alert } from "@mui/material";
import { BrandPage, MainActionButton } from "../../components/Common";
import { ArrowRightIcon, CartIcon } from "../../components/icons/brand";
import { useBrandUi } from "../../theme/brandAppTheme";
import { brandColors } from "../../theme/brandTokens";
import { useDispatch, useSelector } from "react-redux";
import { ReusableTable } from "../../components/PharmaTable";
import ConfirmationDialog from "../../components/DeleteDialogue/ConfirmationDialog";
import {
  useGetProductTypeQuery,
  useLazyGetProductTypeQuery,
  useValidateSaleMutation,
  useGetBatchNumbersByProductIdMutation
} from "../../redux/slices/salesApi";
import {
  useGetBrandsFromProductNameMutation,
  useGetTypesForBrandAndProductMutation,
  useGetBatchesForProductMutation
} from "../../redux/slices/inventoryApi";
import { useGetDoctorNamesQuery } from "../../redux/slices/salesApi";
import { useCreateDraftMutation, useUpdateDraftMutation, DraftRequest } from "../../redux/slices/draftsApi";
import { useGetProductsQuery, receiveApi } from "../../redux/slices/receiveApi";
import { useUpdateProductMutation } from "../../redux/slices/masterApi";
import ScheduleAttributionModal from "../../components/Modal/ScheduleAttribution/ScheduleAttributionModal";
import {
  addToCart,
  removeFromCart,
  updateItemQuantity,
  updateItemDetails,
  clearCart,
  setCartItems,
  saveFormData,
  clearFormData,
  bulkDeleteItems,
  selectCartItems,
  selectCartTotal,
  selectCartItemsCount,
  selectFormData,
  CartItem
} from "../../redux/slices/cartSlice";
import { RootState, AppDispatch } from "../../redux/store";
import { SALES_PAGE_LABELS } from "../../config/label/SalesPage.labels";
import { SALES_PAGE_CONSTANTS } from "../../config/constants/SalesPage.constants";
import { useDebounce } from "../../hooks/useDebounce";
import dayjs from "dayjs";

// Import Types
import { Product } from "./SalesPage.types";

// Import Utilities
import {
  processProductOptions,
  extractProductId,
  calculateCartTotal,
  canAddToCart,
  createCartItem,
  getInitialFormState,
  expiryCalendarDay,
} from "./SalesPage.utils";

// Import Table Columns
import { getTableColumns } from "./SalesPage.columns";

// Import Components
import ProductSelectionForm from "./components/ProductSelectionForm";
import ValidationErrorAlert from "./components/ValidationErrorAlert";
import BulkActionsBar from "./components/BulkActionsBar";

// "Total Cart value : Rs {amount}" drawn as the label and a larger amount.
const TOTAL_LABEL_END = SALES_PAGE_LABELS.TOTAL_CART_VALUE.indexOf(':') + 1;
const TOTAL_CART_LABEL = SALES_PAGE_LABELS.TOTAL_CART_VALUE.slice(0, TOTAL_LABEL_END);
const TOTAL_CART_AMOUNT = SALES_PAGE_LABELS.TOTAL_CART_VALUE.slice(TOTAL_LABEL_END).trim();

// Total band under the cart rows, inside the table card.
const totalBandSx = {
  backgroundColor: brandColors.iris100,
  borderTop: `1px solid ${brandColors.iris200}`,
  padding: '14px 24px',
  textAlign: 'right',
  fontSize: '18px',
  fontWeight: 600,
  lineHeight: 1.5,
  color: brandColors.ink,
} as const;

// Helper function to format stock error messages in a user-friendly way
const formatStockErrorMessage = (errorMessage: string): string => {
  if (!errorMessage) return errorMessage;

  // Check for "maximum available quantity" pattern (from backend validation)
  // Pattern: "the maximum available quantity for this product in batch AMX-2026-02-A is 10"
  const maxQtyPattern = /the maximum available quantity for this product (?:in batch )?([^\s]+) is (\d+)/i;
  const maxQtyMatch = errorMessage.match(maxQtyPattern);

  if (maxQtyMatch) {
    const batchName = maxQtyMatch[1] || 'selected batch';
    const maxQty = maxQtyMatch[2] || '0';
    return `⚠️ Insufficient stock: The maximum available quantity for batch "${batchName}" is ${maxQty}. Please reduce the quantity or select a different batch.`;
  }

  // Check for "No stock found" patterns
  const noStockPattern = /no stock found/i;
  const productIdPattern = /product_id\s*(\d+)/i;
  const batchPattern = /batch_number\s*([^\s,]+)/i;

  if (noStockPattern.test(errorMessage)) {
    const productIdMatch = errorMessage.match(productIdPattern);
    const batchMatch = errorMessage.match(batchPattern);

    if (productIdMatch && batchMatch) {
      return `⚠️ Insufficient stock: The selected batch "${batchMatch[1]}" for this product is not available. Please select a different batch or reduce the quantity.`;
    } else if (productIdMatch) {
      return `⚠️ Insufficient stock: This product is not available in the selected quantity. Please reduce the quantity or select a different batch.`;
    } else {
      return `⚠️ Insufficient stock: The selected product/batch is not available. Please select a different batch or reduce the quantity.`;
    }
  }

  // Check for "Insufficient stock in batch" pattern
  // Pattern: "Insufficient stock in batch CTZ-2026-06-B (have 1, need 2)"
  const insufficientBatchPattern1 = /insufficient stock in batch\s+([^\s(]+)\s*\(have\s+(\d+),\s*need\s+(\d+)\)/i;
  const insufficientMatch1 = errorMessage.match(insufficientBatchPattern1);

  if (insufficientMatch1) {
    const batchName = insufficientMatch1[1].trim();
    const available = insufficientMatch1[2];
    const requested = insufficientMatch1[3];
    return `⚠️ Insufficient stock: Batch "${batchName}" has only ${available} unit${available !== '1' ? 's' : ''} available, but ${requested} unit${requested !== '1' ? 's' : ''} ${requested === '1' ? 'is' : 'are'} requested. Please reduce the quantity or select a different batch.`;
  }

  // Check for alternative pattern: "insufficient stock in batch X for product_id Y. have Z, need W"
  const insufficientBatchPattern2 = /insufficient stock in batch\s+([^\s]+)\s+for product_id\s+(\d+).*?have\s+(\d+).*?need\s+(\d+)/i;
  const insufficientMatch2 = errorMessage.match(insufficientBatchPattern2);

  if (insufficientMatch2) {
    const batchName = insufficientMatch2[1];
    const available = insufficientMatch2[3];
    const requested = insufficientMatch2[4];
    return `⚠️ Insufficient stock: Batch "${batchName}" has only ${available} unit${available !== '1' ? 's' : ''} available, but ${requested} unit${requested !== '1' ? 's' : ''} ${requested === '1' ? 'is' : 'are'} requested. Please reduce the quantity or select a different batch.`;
  }

  // Check for other stock-related errors
  if (/insufficient|not available|out of stock|stock.*not found|maximum available/i.test(errorMessage)) {
    return `⚠️ ${errorMessage}`;
  }

  return errorMessage;
};

// Mock products data
const products: Product[] = [
  {
    id: "1",
    name: "2-0 Mersilk Syringe",
    batch: "2897655790...",
    avlQty: "28 Capsule",
    mrp: 50,
    sp: 50,
    unit_selling_price: 50,
    expiry: "21 May, 2025",
    quantity: 10,
    type: "Capsule",
    discount: 0,
  },
  {
    id: "2",
    name: "3-0 Mersilk 90cm NW 5003 SUTURE",
    batch: "3289765764...",
    avlQty: "3 Capsule",
    mrp: 5,
    sp: 5,
    unit_selling_price: 5,
    expiry: "2 Jun, 2025",
    quantity: 10,
    type: "Capsule",
    discount: 0,
  },
];

export default function SalePage() {
  const navigate = useNavigate();
  const location = useLocation();
  // Typed so cross-slice thunks (receiveApi.util.invalidateTags) dispatch cleanly.
  const dispatch = useDispatch<AppDispatch>();
  const brandUi = useBrandUi();

  // Tracks whether we are leaving this page via the "Next" button toward the
  // receipt (a sanctioned flow that must keep the cart). Any other unmount
  // (navigating away from the sale-creation flow) clears the working cart.
  const goingToReceiptRef = useRef(false);

  // Redux selectors
  const cartItems = useSelector(selectCartItems);
  const cartTotal = useSelector(selectCartTotal);
  const cartItemsCount = useSelector(selectCartItemsCount);
  const formData = useSelector(selectFormData);

  // Fire-and-forget create so a snapshot survives this component's unmount.
  const [createDraft] = useCreateDraftMutation();
  // Update-in-place when resuming an existing draft, so we don't duplicate it.
  const [updateDraft] = useUpdateDraftMutation();

  // Latest cart mirrored into refs every render so the empty-deps cleanup below
  // reads the CURRENT cart at unmount — a direct capture would freeze the
  // (empty) first-render values.
  const cartItemsRef = useRef(cartItems);
  const formDataRef = useRef(formData);
  const cartTotalRef = useRef(cartTotal);
  // Active draft id (present only when resuming/editing an existing draft),
  // mirrored into a ref so the empty-deps cleanup below reads it reliably.
  const draftIdRef = useRef<number | undefined>(undefined);
  // Receipt-owned values threaded from SalesReceipt.handleEditCart (present only
  // when resuming an existing draft). Merged over the salepage cart on the
  // abandon-UPDATE path so the backend's full-replace PUT doesn't reset them.
  const draftPreserveRef = useRef<any>(undefined);
  useEffect(() => {
    cartItemsRef.current = cartItems;
    formDataRef.current = formData;
    cartTotalRef.current = cartTotal;
    const navDraftId = (location.state as any)?.draftId;
    draftIdRef.current = (navDraftId != null && !isNaN(Number(navDraftId))) ? Number(navDraftId) : undefined;
    draftPreserveRef.current = (location.state as any)?.draftPreserve ?? undefined;
  });

  // Snapshot the in-progress cart as a DraftRequest. Mirrors executeSaveDraft,
  // but salepage's cartItems are already CartItem[] (== DraftPayload.items), so
  // no transform is needed. Reads refs, so it is safe from the unmount cleanup.
  const buildDraftBody = useCallback((): DraftRequest => {
    const fd = formDataRef.current;
    const items = cartItemsRef.current;
    const total = cartTotalRef.current;
    const rawDoctorId = (fd as { doctorId?: number } | null)?.doctorId;
    const doctorId = typeof rawDoctorId === 'number' && rawDoctorId > 0 ? rawDoctorId : undefined;

    return {
      customer_name: fd?.customerName || undefined,
      customer_phone: fd?.customerMobile || undefined,
      total_amount: total,
      item_count: items.length,
      payload: {
        formData: fd,
        items,
        // Payment/discount/tax are entered later on the receipt page, so these
        // are the in-progress defaults derived from the running cart total.
        financials: {
          totalValue: String(total),
          totalDiscount: '0',
          taxAmount: '0',
          totalPayableAmount: String(total),
        },
        splitPayments: [],
        patientType: fd?.patientType || '',
        doctorId,
      },
    };
  }, []);

  // Abandon-UPDATE body for a RESUMED draft: override ONLY items + totals +
  // item_count from the current salepage cart, and preserve everything the
  // receipt owns (financials discount/tax, splitPayments, invoice #/date,
  // customer_id, doctorId, patientType) from the snapshot threaded in nav state.
  // Falls back to the lean buildDraftBody when no snapshot rode along (edge:
  // draftId present but no preserve) so the draft still updates in place.
  const buildUpdateDraftBody = useCallback((): DraftRequest => {
    const preserve = draftPreserveRef.current;
    if (!preserve) return buildDraftBody();
    const fd = formDataRef.current;
    const items = cartItemsRef.current;
    const total = cartTotalRef.current;
    return {
      customer_id: preserve.customer_id,
      customer_name: fd?.customerName || undefined,
      customer_phone: fd?.customerMobile || undefined,
      invoice_number: preserve.invoice_number,
      invoice_date: preserve.invoice_date,
      total_amount: total,
      item_count: items.length,
      payload: {
        formData: fd,
        items,
        financials: preserve.financials ?? {
          totalValue: String(total),
          totalDiscount: '0',
          taxAmount: '0',
          totalPayableAmount: String(total),
        },
        splitPayments: preserve.splitPayments ?? [],
        doctorId: preserve.doctorId,
        patientType: preserve.patientType ?? fd?.patientType ?? '',
      },
    };
  }, [buildDraftBody]);

  // Clear the working cart when leaving the sale-creation flow. The only
  // sanctioned exit that keeps the cart is the "Next" hop to the receipt
  // (guarded by goingToReceiptRef). For any other exit, a non-empty cart is
  // silently persisted as a server draft before wiping. clearCart/clearFormData
  // are idempotent, so StrictMode's double cleanup in dev is harmless.
  useEffect(() => {
    return () => {
      if (goingToReceiptRef.current) return;          // sanctioned Next→receipt hop: keep cart, no save
      const items = cartItemsRef.current;
      if (items && items.length > 0) {
        // Fire-and-forget snapshot: the request outlives this unmount. The wipe
        // below must ALWAYS run, so guard both the async rejection (.catch) and
        // any synchronous throw (try/catch) from the snapshot call.
        try {
          const id = draftIdRef.current;
          if (id != null) {
            updateDraft({ id, ...buildUpdateDraftBody() }).catch(() => {});   // editing an existing draft → update in place, preserving receipt-owned fields
          } else {
            createDraft(buildDraftBody()).catch(() => {});              // fresh in-progress cart → new draft
          }
        } catch {
          /* ignore — a failed snapshot must never block the cart wipe */
        }
      }
      dispatch(clearCart());
      dispatch(clearFormData());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Form State
  const [productType, setProductType] = useState("");
  const [availableTypes, setAvailableTypes] = useState<Array<{ type: string; product_id: number }>>([]);
  const [brand, setBrand] = useState("");
  const [brandId, setBrandId] = useState<number | null>(null);
  const [availableBrands, setAvailableBrands] = useState<Array<{ id: number; brand_name: string }>>([]);
  const [showBrandDropdown, setShowBrandDropdown] = useState(false);
  const [qty, setQty] = useState(SALES_PAGE_CONSTANTS.DEFAULT_QUANTITY);
  const [discount, setDiscount] = useState(SALES_PAGE_CONSTANTS.DEFAULT_DISCOUNT);
  const [discountAuthorizedBy, setDiscountAuthorizedBy] = useState<string>("");
  const [discountAuthorizedById, setDiscountAuthorizedById] = useState<number | undefined>(undefined);

  // Get doctor names with IDs from get-doctor-names endpoint
  const { data: doctorNames = [] } = useGetDoctorNamesQuery();
  const [findProduct, setFindProduct] = useState("");
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [productsData, setProductsData] = useState<Product[]>(products);
  const [isProductSelected, setIsProductSelected] = useState(false);
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);
  const [showBatchDropdown, setShowBatchDropdown] = useState(false);
  const [availableBatches, setAvailableBatches] = useState<any[]>([]);
  const [batch, setBatch] = useState("");
  const [selectedTypeProductId, setSelectedTypeProductId] = useState<number | null>(null);
  const [validationError, setValidationError] = useState<string>("");
  const [validatedData, setValidatedData] = useState<any>(null);
  const [productId, setProductId] = useState<string>("");

  // UI State
  const [priceType, setPriceType] = useState<'SP' | 'MRP'>(SALES_PAGE_CONSTANTS.PRICE_TYPE_SP as 'SP');
  const [editingRowId, setEditingRowId] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemsToDelete, setItemsToDelete] = useState<string[]>([]);
  // One-time schedule attribution popup: holds the cart item waiting on a choice.
  const [pendingScheduleItem, setPendingScheduleItem] = useState<Product | null>(null);
  // Expired-batch warn+override popup: holds the cart item deferred until the
  // pharmacist confirms adding an already-expired batch. Frontend-only guard;
  // once acknowledged the normal flow (incl. the schedule popup) resumes.
  const [pendingExpiredItem, setPendingExpiredItem] = useState<{
    item: Product;
    apiProduct: any;
    productSchedule: string | null;
    batchNumber: string;
    expiryDate: string;
  } | null>(null);
  const [updateProduct, { isLoading: isSavingSchedule }] = useUpdateProductMutation();
  // Informational modal shown when the fetched batches contain duplicate batch numbers
  // (data-migration dupes). Lists the offending batch number(s); dismissible — does NOT block the sale.
  const [duplicateBatchNumbers, setDuplicateBatchNumbers] = useState<string[]>([]);

  // Toast State
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState<'success' | 'error' | 'warning' | 'info'>('success');

  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' }>({
    key: SALES_PAGE_CONSTANTS.DEFAULT_SORT_KEY,
    direction: SALES_PAGE_CONSTANTS.SORT_DIRECTION_ASC
  });

  const [currentPage, setCurrentPage] = useState(SALES_PAGE_CONSTANTS.DEFAULT_CURRENT_PAGE);

  // RTK Query hooks
  const {
    data: apiProducts = [],
    isLoading: isProductsLoading,
    error: productsError,
    isFetching: isProductsFetching
  } = useGetProductsQuery();
  const [getProductType, { isLoading: isProductTypeLoading }] = useLazyGetProductTypeQuery();
  const [validateSale, { isLoading: isValidating }] = useValidateSaleMutation();
  const [getBrandsFromProductName, { isLoading: isBrandsLoading }] = useGetBrandsFromProductNameMutation();
  const [getTypesForBrandAndProduct, { isLoading: isTypesLoading }] = useGetTypesForBrandAndProductMutation();
  const [getBatchNumbersByProductId, { isLoading: isBatchesLoading }] = useGetBatchNumbersByProductIdMutation();

  // Effect to find doctor ID when doctor name changes
  useEffect(() => {
    if (discountAuthorizedBy && !discountAuthorizedById && doctorNames.length > 0) {
      // Try exact match first
      let foundDoctor = doctorNames.find(d =>
        d.name.toLowerCase().trim() === discountAuthorizedBy.toLowerCase().trim()
      );

      // If exact match not found, try partial match
      if (!foundDoctor) {
        foundDoctor = doctorNames.find(d =>
          d.name.toLowerCase().trim().includes(discountAuthorizedBy.toLowerCase().trim()) ||
          discountAuthorizedBy.toLowerCase().trim().includes(d.name.toLowerCase().trim())
        );
      }

      if (foundDoctor) {
        setDiscountAuthorizedById(parseInt(foundDoctor.id));
      }
    }
  }, [discountAuthorizedBy, discountAuthorizedById, doctorNames]);

  // Cart is managed by Redux - no need for session storage
  // Removed verbose logging for cleaner test output

  // Helper function to show toast messages
  const showToast = (message: string, severity: 'success' | 'error' | 'warning' | 'info' = 'success') => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  useEffect(() => {
    if (productsError) {
      showToast('Failed to load products. Please check the console for details.', 'error');
    }
    if (apiProducts.length === 0 && !isProductsLoading && !isProductsFetching && !productsError) {
      showToast('No products found. Please check if the products endpoint is working.', 'warning');
    }
  }, [apiProducts, isProductsLoading, productsError, isProductsFetching]);

  // Extract product names for autocomplete
  const productOptions = useMemo(() => {
    return processProductOptions(apiProducts);
  }, [apiProducts]);

  // Monitor validation error state changes
  useEffect(() => {
  }, [validationError]);

  // Debounced validation parameters - increased delay to 800ms for better debouncing
  const debouncedQty = useDebounce(qty, 800);
  const debouncedProductType = useDebounce(productType, 800);
  const debouncedDiscount = useDebounce(discount, 800);

  // Use ref to track previous debounced values and prevent unnecessary API calls
  const prevDebouncedValuesRef = useRef({
    qty: debouncedQty,
    productType: debouncedProductType,
    discount: debouncedDiscount,
    productId: selectedTypeProductId || productId,
    batch: batch
  });

  // Validate sale with debouncing
  useEffect(() => {
    const validateProduct = async () => {
      // Use selectedTypeProductId if available, otherwise fall back to productId
      const productIdToUse = selectedTypeProductId ? String(selectedTypeProductId) : productId;

      // Check if any debounced value actually changed
      const currentValues = {
        qty: debouncedQty,
        productType: debouncedProductType,
        discount: debouncedDiscount,
        productId: productIdToUse,
        batch: batch
      };

      const hasChanged =
        prevDebouncedValuesRef.current.qty !== currentValues.qty ||
        prevDebouncedValuesRef.current.productType !== currentValues.productType ||
        prevDebouncedValuesRef.current.discount !== currentValues.discount ||
        prevDebouncedValuesRef.current.productId !== currentValues.productId ||
        prevDebouncedValuesRef.current.batch !== currentValues.batch;

      // If nothing changed, skip validation
      if (!hasChanged) {
        return;
      }

      // Update ref with current values
      prevDebouncedValuesRef.current = currentValues;

      if (!findProduct || !productIdToUse || debouncedQty <= 0 || !debouncedProductType || !batch) {
        setValidationError("");
        setValidatedData(null);
        return;
      }

      try {
        const requestPayload = {
          product_name: findProduct,
          product_id: productIdToUse,
          quantity: debouncedQty,
          type: debouncedProductType,
          disc: debouncedDiscount / 100,
          batch_number: batch || undefined, // Include batch number for stock validation
        };

        const response = await validateSale(requestPayload).unwrap();

        if (response.message && !response.mrp && !response.selling_price) {
          setValidatedData(null);
          // Make error message more user-friendly
          const userFriendlyMessage = formatStockErrorMessage(response.message);
          setValidationError(userFriendlyMessage);
        } else {
          setValidatedData(response);
          setValidationError("");
        }
      } catch (error: any) {
        setValidatedData(null);

        console.log('🔍 Validation error caught:', error);
        console.log('🔍 Error data:', error?.data);
        console.log('🔍 Error status:', error?.status);

        let errorMessage = "";
        // Check for error in different formats
        if (error?.data) {
          if (typeof error.data === 'string') {
            errorMessage = error.data;
          } else if (error.data.error) {
            errorMessage = error.data.error;
          } else if (error.data.message) {
            errorMessage = error.data.message;
          } else if (error.data.detail) {
            errorMessage = error.data.detail;
          }
        } else if (error?.message) {
          errorMessage = error.message;
        } else if (typeof error === 'string') {
          errorMessage = error;
        } else {
          errorMessage = "Unable to validate product availability";
        }

        console.log('🔍 Extracted error message:', errorMessage);

        // Make error message more user-friendly
        const userFriendlyMessage = formatStockErrorMessage(errorMessage);
        console.log('🔍 Formatted error message:', userFriendlyMessage);
        setValidationError(userFriendlyMessage);

        // Also show toast for immediate feedback
        if (userFriendlyMessage) {
          showToast(userFriendlyMessage, 'error');
        }
      }
    };

    validateProduct();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [findProduct, productId, selectedTypeProductId, debouncedQty, debouncedProductType, debouncedDiscount, batch]);
  // Removed validateSale from dependencies - it's a stable RTK Query mutation function

  // Product Selection Handlers
  const handleProductInputChange = (value: string) => {
    setFindProduct(value);
    if (value !== findProduct) {
      setIsProductSelected(false);
      setProductId("");
      setValidationError("");
      setValidatedData(null);
    }
  };

  const handleProductChange = async (value: string | null) => {
    if (value && typeof value === 'string') {
      setFindProduct(value);
      setIsProductSelected(true);

      // Reset all dependent fields
      setProductType("");
      setAvailableTypes([]);
      setShowTypeDropdown(false);
      setBrand("");
      setBrandId(null);
      setAvailableBrands([]);
      setShowBrandDropdown(false);
      setBatch("");
      setAvailableBatches([]);
      setShowBatchDropdown(false);
      setSelectedTypeProductId(null);
      setValidationError("");
      setValidatedData(null);

      try {
        // Fetch brands for the selected product name
        // API returns an array of brands for a given product name
        const brandsResult = await getBrandsFromProductName({ product_name: value }).unwrap();

        if (brandsResult && brandsResult.length > 0) {
          setAvailableBrands(brandsResult);
          setShowBrandDropdown(true);

          // Auto-select the brand if there is exactly 1
          if (brandsResult.length === 1) {
            setBrandId(brandsResult[0].id);
            setBrand(brandsResult[0].brand_name);

            // Automatically fetch types for the brand
            await handleBrandChange(brandsResult[0].id, brandsResult[0].brand_name, value);
          }
        } else {
          setShowBrandDropdown(false);
        }
      } catch (error) {
        console.error('Error fetching brands:', error);
        setShowBrandDropdown(false);
      }
    } else {
      handleClearProduct();
    }
  };

  const handleBrandChange = async (newBrandId: number, newBrandName: string, productName?: string) => {
    setBrandId(newBrandId);
    setBrand(newBrandName);

    // Reset dependent fields
    setProductType("");
    setAvailableTypes([]);
    setShowTypeDropdown(false);
    setBatch("");
    setAvailableBatches([]);
    setShowBatchDropdown(false);
    setSelectedTypeProductId(null);
    setValidationError("");
    setValidatedData(null);

    const productNameToUse = productName || findProduct;

    if (productNameToUse) {
      try {
        // Fetch types for the selected brand and product
        const typesResult = await getTypesForBrandAndProduct({
          brand_id: newBrandId,
          product_name: productNameToUse
        }).unwrap();

        if (typesResult && Array.isArray(typesResult) && typesResult.length > 0) {
          setAvailableTypes(typesResult);
          setShowTypeDropdown(true);

          // Auto-select if only one type
          if (typesResult.length === 1) {
            await handleTypeChange(typesResult[0].type, typesResult[0].product_id);
          }
        } else {
          setShowTypeDropdown(false);
        }
      } catch (error) {
        console.error('Error fetching types:', error);
        setShowTypeDropdown(false);
      }
    }
  };

  const handleTypeChange = async (newType: string, typeProductId: number) => {
    setProductType(newType);
    setSelectedTypeProductId(typeProductId);

    // Reset batch field
    setBatch("");
    setAvailableBatches([]);
    setShowBatchDropdown(false);
    setValidationError("");
    setValidatedData(null);

    try {
      console.log('🔍 Fetching batches for product_id:', typeProductId);
      console.log('🔍 Product name:', findProduct);
      console.log('🔍 Product type:', newType);

      // Use sales API endpoint: sales/get-batch-numbers-by-product-id
      let batchObjects: { batch_number: string; current_qty: number; expiry_date: string }[] = [];

      try {
        const batchesResult: any = await getBatchNumbersByProductId({ product_id: typeProductId }).unwrap();
        console.log('📦 Sales API batch numbers response (raw):', batchesResult);
        console.log('📦 Response type:', typeof batchesResult, 'Is array:', Array.isArray(batchesResult));

        // Process the response — backend now returns { product: {...}, batches: [{ batch_number, current_qty/quantity, ... }] }
        if (batchesResult && typeof batchesResult === 'object' && Array.isArray(batchesResult.batches)) {
          batchObjects = batchesResult.batches
            .filter((b: any) => b != null && b.batch_number)
            .map((b: any) => ({
              batch_number: b.batch_number,
              // Use exhaustive fallbacks for quantity field names
              current_qty: parseFloat(b.current_qty ?? b.quantity ?? b.batch_qty ?? 0),
              expiry_date: b.expiry_date || b.expiryDate || "",
              mrp: b.mrp || 0,
              pack_qty: b.pack_qty || 1
            }));
          console.log('✅ Processed from batches array (new format), got', batchObjects.length, 'batches');
        } else if (Array.isArray(batchesResult)) {
          // Fallback: plain string array or object array from old format
          batchObjects = batchesResult
            .filter((b: any) => b != null && (typeof b === 'string' ? b !== '' : b.batch_number))
            .map((b: any) => {
              if (typeof b === 'string') {
                return { batch_number: b, current_qty: 0, expiry_date: "", mrp: 0, pack_qty: 1 };
              }
              return {
                batch_number: b.batch_number,
                current_qty: parseFloat(b.current_qty ?? b.quantity ?? b.batch_qty ?? 0),
                expiry_date: b.expiry_date || b.expiryDate || "",
                mrp: b.mrp || 0,
                pack_qty: b.pack_qty || 1
              };
            });
          console.log('✅ Processed as fallback array, got', batchObjects.length, 'batches');
        } else {
          console.warn('⚠️ Unexpected response format:', batchesResult);
        }

        console.log('📦 Final processed batch objects:', batchObjects);

        // Detect duplicate batch numbers (same batch_number appearing more than once — a
        // data-migration artifact). Surface an informational modal naming the duplicates; the
        // user must contact an admin to delete one via the Inventory Adjustment workflow.
        const batchNumberCounts = new Map<string, number>();
        for (const b of batchObjects) {
          const key = String(b.batch_number);
          batchNumberCounts.set(key, (batchNumberCounts.get(key) || 0) + 1);
        }
        const duplicates = Array.from(batchNumberCounts.entries())
          .filter(([, count]) => count > 1)
          .map(([batchNumber]) => batchNumber);
        if (duplicates.length > 0) {
          setDuplicateBatchNumbers(duplicates);
        }

        if (batchObjects.length > 0) {
          setAvailableBatches(batchObjects);
          setShowBatchDropdown(true);
          console.log('✅ Batch dropdown shown with', batchObjects.length, 'batches');

          // Auto-select if only one batch
          if (batchObjects.length === 1) {
            setBatch(batchObjects[0].batch_number);
            console.log('✅ Auto-selected batch:', batchObjects[0].batch_number);
          }
        } else {
          console.warn('⚠️ No batches found in response for product_id:', typeProductId);
          console.warn('⚠️ Product name:', findProduct, 'Type:', newType);
          setShowBatchDropdown(false);
          showToast(`No batch numbers found for product "${findProduct}" (Type: ${newType}). Please ensure inventory batches exist.`, 'warning');
        }
      } catch (salesError: any) {
        console.error('❌ Sales API error:', salesError);
        console.error('Error status:', salesError?.status);
        console.error('Error data:', salesError?.data);
        console.error('Error message:', salesError?.message);

        // Show detailed error message
        const errorMessage = salesError?.data?.error || salesError?.data?.message || salesError?.message || 'Failed to fetch batch numbers';
        setShowBatchDropdown(false);
        showToast(`Error loading batches for product ID ${typeProductId}: ${errorMessage}`, 'error');
      }
    } catch (error: any) {
      console.error('❌ Unexpected error fetching batches:', error);
      setShowBatchDropdown(false);
      const errorMessage = error?.data?.error || error?.data?.message || error?.message || 'Failed to fetch batch numbers';
      showToast(`Error loading batches: ${errorMessage}`, 'error');
    }
  };

  const handleClearProduct = () => {
    const initialState = getInitialFormState(
      SALES_PAGE_CONSTANTS.DEFAULT_QUANTITY,
      SALES_PAGE_CONSTANTS.DEFAULT_DISCOUNT
    );
    setFindProduct(initialState.findProduct);
    setQty(initialState.qty);
    setDiscount(initialState.discount);
    setDiscountAuthorizedBy("");
    setDiscountAuthorizedById(undefined);
    setProductType(initialState.productType);
    setAvailableTypes([]);
    setShowTypeDropdown(false);
    setBrand("");
    setBrandId(null);
    setAvailableBrands([]);
    setShowBrandDropdown(false);
    setBatch("");
    setAvailableBatches([]);
    setShowBatchDropdown(false);
    setSelectedTypeProductId(null);
    setIsProductSelected(initialState.isProductSelected);
    setProductId(initialState.productId);
    setValidationError(initialState.validationError);
    setValidatedData(initialState.validatedData);
  };

  // Add to Cart Handler
  const handleAddToCart = async () => {
    // Try to find doctor ID if name exists but ID is missing
    let finalDoctorId = discountAuthorizedById;
    if (!finalDoctorId && discountAuthorizedBy && doctorNames.length > 0) {
      // Try exact match first
      let foundDoctor = doctorNames.find(d =>
        d.name.toLowerCase().trim() === discountAuthorizedBy.toLowerCase().trim()
      );

      // If exact match not found, try partial match
      if (!foundDoctor) {
        foundDoctor = doctorNames.find(d =>
          d.name.toLowerCase().trim().includes(discountAuthorizedBy.toLowerCase().trim()) ||
          discountAuthorizedBy.toLowerCase().trim().includes(d.name.toLowerCase().trim())
        );
      }

      if (foundDoctor) {
        finalDoctorId = parseInt(foundDoctor.id);
        setDiscountAuthorizedById(parseInt(foundDoctor.id));
      }
    }

    const validation = canAddToCart(
      findProduct,
      qty,
      availableTypes,
      productType,
      validationError,
      validatedData,
      batch,
      discount,
      discountAuthorizedBy // Check for doctor name instead of ID
    );

    if (!validation.canAdd) {
      showToast(validation.message || 'Cannot add product to cart', 'warning');
      return;
    }

    // The product's schedule from the products list. NULL = never attributed →
    // one-time popup; 'NONE' or a real code = already attributed → no prompt.
    const apiProduct = apiProducts.find(
      (p) => Number(p.id) === Number(selectedTypeProductId || productId)
    );
    const productSchedule = apiProduct?.schedule ?? null;

    const newCartItem = createCartItem(
      findProduct,
      qty,
      productType,
      availableTypes,
      discount,
      validatedData,
      SALES_PAGE_CONSTANTS.DEFAULT_PRODUCT_STRUCTURE.expiry,
      selectedTypeProductId || productId,
      discountAuthorizedBy,
      batch,
      finalDoctorId || discountAuthorizedById, // Include ID if found, otherwise undefined
      productSchedule
    );

    // Expired-batch guard (frontend-only warn + override; backend stays permissive).
    // Ask FIRST — before the schedule popup — then resume the normal flow once
    // acknowledged. A missing/invalid expiry, or one expiring today, is NOT expired.
    // Reads the FIRST entry when duplicate batch_numbers exist (that data-migration
    // case is already surfaced by the separate duplicate-batch modal on batch load).
    const selectedBatch = availableBatches.find((b) => b.batch_number === batch);
    const expiryDate = selectedBatch?.expiry_date || "";
    if (isBatchExpired(expiryDate)) {
      setPendingExpiredItem({ item: newCartItem, apiProduct, productSchedule, batchNumber: batch, expiryDate });
      return;
    }

    proceedAddAfterExpiry(newCartItem, apiProduct, productSchedule);
  };

  // A batch is expired only when its expiry calendar-day is strictly BEFORE today
  // (day-to-day compare). "Expires today" is still sellable. Guards invalid/blank input.
  const isBatchExpired = (expiry?: string): boolean => {
    if (!expiry) return false;
    const d = dayjs(expiry);
    if (!d.isValid()) return false;
    return d.startOf("day").isBefore(dayjs().startOf("day"));
  };

  // Continues the add once the expiry guard is cleared: still runs the one-time
  // schedule attribution popup when applicable, otherwise finalizes.
  const proceedAddAfterExpiry = (item: Product, apiProduct: any, productSchedule: string | null) => {
    if (apiProduct && productSchedule === null) {
      // Not yet attributed — ask once before adding to cart (never blocks the sale).
      setPendingScheduleItem(item);
      return;
    }
    finalizeAddToCart(item);
  };

  // "Add anyway": clear the expiry prompt and resume the normal flow (schedule check).
  const handleExpiredConfirm = () => {
    const pending = pendingExpiredItem;
    if (!pending) return;
    setPendingExpiredItem(null);
    proceedAddAfterExpiry(pending.item, pending.apiProduct, pending.productSchedule);
  };

  // Cancel: drop the deferred item; the cart stays unchanged.
  const handleExpiredCancel = () => {
    setPendingExpiredItem(null);
  };

  const finalizeAddToCart = (item: Product) => {
    // Dispatch to Redux instead of local state
    dispatch(addToCart(item));
    handleClearProduct();
    showToast('Product added to cart successfully!', 'success');
  };

  // Popup choice: persist the schedule on the product, refresh the receive products
  // cache (cross-slice — without this the popup re-fires all session), then add to cart.
  const handleScheduleSelect = async (schedule: string) => {
    const item = pendingScheduleItem;
    if (!item) return;
    try {
      if (item.product_id) {
        await updateProduct({ product_id: item.product_id, schedule }).unwrap();
        dispatch(receiveApi.util.invalidateTags(['Receive']));
      }
      finalizeAddToCart({ ...item, schedule });
    } catch {
      // Persist failed — never block the sale; the popup fires again next time.
      finalizeAddToCart(item);
    } finally {
      setPendingScheduleItem(null);
    }
  };

  // Skipping adds to cart without a schedule; the popup fires again next time.
  const handleScheduleCancel = () => {
    if (pendingScheduleItem) finalizeAddToCart(pendingScheduleItem);
    setPendingScheduleItem(null);
  };

  // Edit/Delete Handlers
  const handleEditClick = (productId: string) => {
    setEditingRowId(productId);
  };

  const handleSaveClick = () => {
    setEditingRowId(null);
  };

  const handleCancelClick = () => {
    setEditingRowId(null);
  };

  const handleDeleteClick = (productId?: string) => {
    if (productId) {
      setItemsToDelete([productId]);
    } else {
      setItemsToDelete(selectedItems);
    }
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    const itemCount = itemsToDelete.length;
    // Dispatch to Redux instead of local state
    dispatch(bulkDeleteItems(itemsToDelete));
    setSelectedItems(prev => prev.filter(id => !itemsToDelete.includes(id)));
    setDeleteDialogOpen(false);
    setItemsToDelete([]);
    showToast(`${itemCount} item${itemCount > 1 ? 's' : ''} removed from cart`, 'success');
  };

  const handleCancelDelete = () => {
    setDeleteDialogOpen(false);
    setItemsToDelete([]);
  };

  const handleNext = () => {
    if (cartItems.length === 0) {
      showToast('Please add items to cart before proceeding', 'warning');
      return;
    }

    const totalAmount = cartTotal; // Use Redux selector
    const editState = (location.state as any) || {};

    // Sanctioned new -> receipt hop: skip the unmount clear so the receipt can
    // hydrate the cart from Redux.
    goingToReceiptRef.current = true;
    navigate(SALES_PAGE_CONSTANTS.ROUTE_SALES_RECEIPT, {
      state: {
        ...editState,
        cartItems: cartItems,
        totalAmount: totalAmount
      }
    });
  };

  // Sorting handler
  const handleSortRequest = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    } else if (sortConfig.key === key && sortConfig.direction === 'desc') {
      setSortConfig({ key: SALES_PAGE_CONSTANTS.DEFAULT_SORT_KEY, direction: SALES_PAGE_CONSTANTS.SORT_DIRECTION_ASC });
      return;
    }
    setSortConfig({ key, direction });
  };

  // Apply sorting to cart items
  const sortedProducts = useMemo(() => {
    const currentSort = sortConfig.key || SALES_PAGE_CONSTANTS.DEFAULT_SORT_KEY;
    const currentDirection = sortConfig.key ? sortConfig.direction : SALES_PAGE_CONSTANTS.SORT_DIRECTION_ASC;

    return [...cartItems].sort((a, b) => {
      const aValue = a[currentSort as keyof CartItem];
      const bValue = b[currentSort as keyof CartItem];

      if (typeof aValue === "string" && typeof bValue === "string") {
        return currentDirection === "asc"
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      } else if (typeof aValue === "number" && typeof bValue === "number") {
        return currentDirection === "asc"
          ? aValue - bValue
          : bValue - aValue;
      }
      return 0;
    });
  }, [cartItems, sortConfig]);

  // Get table columns
  const columns = getTableColumns({
    editingRowId,
    selectedItems,
    dispatch,
    handleEditClick,
    handleSaveClick,
    handleCancelClick,
    handleDeleteClick,
    apiProducts,
    brand: brandUi,
  });

  const totalAmount = cartTotal; // Use Redux selector instead of calculation

  return (
    <BrandPage title={SALES_PAGE_LABELS.PAGE_TITLE}>
      {/* Product Selection Form */}
      <Box sx={{ position: 'relative' }}>
        <ProductSelectionForm
          findProduct={findProduct}
          isProductSelected={isProductSelected}
          isProductsLoading={isProductsLoading}
          productOptions={productOptions}
          onProductInputChange={handleProductInputChange}
          onProductChange={handleProductChange}
          onClearProduct={handleClearProduct}
          showBrandDropdown={showBrandDropdown}
          availableBrands={availableBrands}
          brand={brand}
          brandId={brandId}
          onBrandChange={(brandId, brandName) => handleBrandChange(brandId, brandName)}
          isBrandsLoading={isBrandsLoading}
          showTypeDropdown={showTypeDropdown}
          availableTypes={availableTypes}
          productType={productType}
          selectedTypeProductId={selectedTypeProductId}
          onTypeChange={(type, productId) => handleTypeChange(type, productId)}
          isTypesLoading={isTypesLoading}
          showBatchDropdown={showBatchDropdown}
          availableBatches={availableBatches}
          batch={batch}
          onBatchChange={setBatch}
          isBatchesLoading={isBatchesLoading}
          qty={qty}
          onQtyChange={setQty}
          discount={discount}
          onDiscountChange={setDiscount}
          discountAuthorizedBy={discountAuthorizedBy}
          discountAuthorizedById={discountAuthorizedById}
          onDiscountAuthorizedByChange={(name, doctorId) => {
            setDiscountAuthorizedBy(name || '');
            setDiscountAuthorizedById(doctorId);
            // If ID not found but name exists, try to find it from doctorNames list
            if (!doctorId && name && doctorNames.length > 0) {
              const foundDoctor = doctorNames.find(d =>
                d.name.toLowerCase().trim() === name.toLowerCase().trim()
              );
              if (foundDoctor) {
                setDiscountAuthorizedById(parseInt(foundDoctor.id));
              }
            }
          }}
          onAddToCart={handleAddToCart}
          isValidating={isValidating}
          validationError={validationError}
          validatedData={validatedData}
        />

        {/* Validation Error Alert */}
        <ValidationErrorAlert error={validationError} />
      </Box>

      {/* Bulk Actions Bar */}
      <BulkActionsBar
        selectedCount={selectedItems.length}
        onDelete={() => handleDeleteClick()}
      />

      {/* Table */}
      <ReusableTable
        data={sortedProducts as unknown as Product[]}
        columns={columns}
        selectedRows={selectedItems.map(id => sortedProducts.findIndex(p => p.id === id))}
        setSelectedRows={(newSelected: number[] | ((prevState: number[]) => number[])) => {
          const indices = typeof newSelected === 'function'
            ? newSelected(selectedItems.map(id => sortedProducts.findIndex(p => p.id === id)))
            : newSelected;
          const newSelectedIds = indices.map((index: number) => sortedProducts[index].id);
          setSelectedItems(newSelectedIds);
        }}
        totalRows={sortedProducts.length}
        rowsPerPage={SALES_PAGE_CONSTANTS.DEFAULT_ROWS_PER_PAGE}
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        onSortRequest={handleSortRequest}
        sortConfig={sortConfig}
        searchAndFilterConfig={{ filterOptions: [] }}
        currentSearchTerm=""
        onSearchChange={() => { }}
        showFilters={false}
        onShowFiltersToggle={() => { }}
        currentFilterKey=""
        onFilterSelect={() => { }}
        emptyIcon={<CartIcon size={64} strokeWidth={1.1} tone="iris" />}
        summaryContent={
          <Box sx={totalBandSx}>
            {TOTAL_CART_LABEL}{' '}
            <Box component="span" sx={{ fontSize: '24px', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
              {TOTAL_CART_AMOUNT.replace('{amount}', totalAmount.toFixed(0))}
            </Box>
          </Box>
        }
      />

      {/* Next Button */}
      <MainActionButton onClick={handleNext} sx={{ alignSelf: 'flex-end', mt: '8px' }}>
        {SALES_PAGE_LABELS.NEXT_BUTTON}
        <ArrowRightIcon size={22} strokeWidth={2} />
      </MainActionButton>

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        open={deleteDialogOpen}
        title={SALES_PAGE_LABELS.DELETE_ITEMS_TITLE}
        message={(() => {
          if (itemsToDelete.length === 0) {
            return SALES_PAGE_LABELS.DELETE_CONFIRMATION_MESSAGE.replace('{count}', '0');
          }
          const itemsToShow = cartItems.filter(item => itemsToDelete.includes(item.id));
          if (itemsToShow.length === 1) {
            const productName = itemsToShow[0]?.name || 'this product';
            return `Are you sure you want to delete ${productName}? This action cannot be undone.`;
          } else if (itemsToShow.length > 1) {
            const productNames = itemsToShow.map(item => item.name || 'Product').filter(Boolean);
            return `Are you sure you want to delete ${itemsToShow.length} items (${productNames.join(', ')})? This action cannot be undone.`;
          }
          return SALES_PAGE_LABELS.DELETE_CONFIRMATION_MESSAGE.replace('{count}', itemsToDelete.length.toString());
        })()}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
      />

      {/* Duplicate batch-number warning (informational, dismissible — does not block the sale) */}
      <ConfirmationDialog
        open={duplicateBatchNumbers.length > 0}
        title="Duplicate batch numbers found"
        message={
          `Duplicate batch number${duplicateBatchNumbers.length > 1 ? 's were' : ' was'} found for this product: ` +
          `${duplicateBatchNumbers.join(', ')}. ` +
          `Please contact an admin to delete one of the duplicate batches in the Inventory Adjustment workflow.`
        }
        onClose={() => setDuplicateBatchNumbers([])}
        onConfirm={() => setDuplicateBatchNumbers([])}
        confirmLabel="OK"
        cancelLabel="Close"
      />

      {/* Expired-batch warning (warn + allow override; does NOT block the sale) */}
      <ConfirmationDialog
        open={pendingExpiredItem !== null}
        title="Expired batch"
        message={
          pendingExpiredItem
            ? `Batch ${pendingExpiredItem.batchNumber} expired on ` +
              `${dayjs(expiryCalendarDay(pendingExpiredItem.expiryDate) ?? pendingExpiredItem.expiryDate).format('DD MMM YYYY')}. ` +
              `Add it to the invoice anyway?`
            : ''
        }
        onClose={handleExpiredCancel}
        onCancel={handleExpiredCancel}
        onConfirm={handleExpiredConfirm}
        confirmLabel="Add anyway"
        cancelLabel="Cancel"
      />

      {/* One-time drug-schedule attribution popup (schedule NULL only) */}
      <ScheduleAttributionModal
        open={pendingScheduleItem !== null}
        productName={pendingScheduleItem?.name || ''}
        saving={isSavingSchedule}
        onSelect={handleScheduleSelect}
        onCancel={handleScheduleCancel}
      />

      {/* Toast Notifications */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbarOpen(false)}
          severity={snackbarSeverity}
          sx={{ width: '100%' }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </BrandPage>
  );
}
