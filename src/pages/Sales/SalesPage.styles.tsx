import { Box, styled } from '@mui/material';
import { brandColors as c, brandShadow } from '../../theme/brandTokens';

// The product selection card: one wrapping row of fields and the Add to Cart
// button, bottom-aligned. Wrapping keeps Brand + Type + Batch + Discount
// Authorized by on the card at 1440px.
export const ProductSelectionContainer = styled(Box)({
  position: 'relative',
  display: 'flex',
  alignItems: 'flex-end',
  flexWrap: 'wrap',
  gap: '16px 24px',
  background: c.white,
  border: `1px solid ${c.line}`,
  borderRadius: '16px',
  padding: '20px 24px 24px',
});

// Groups the fields in the DOM only; they lay out as items of the card's row.
export const FormFieldsContainer = styled(Box)({
  display: 'contents',
});

// Container for bulk actions bar
export const BulkActionsContainer = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  backgroundColor: c.iris50,
  border: `1px solid ${c.line}`,
  borderRadius: '12px',
  padding: '4px 16px 4px 12px',
  gap: '12px',
});

// Validation error: in flow below the product card, under Add to Cart.
export const ValidationErrorContainer = styled(Box)({
  marginTop: '8px',
  paddingRight: '24px',
  display: 'flex',
  justifyContent: 'flex-end',
});

export const ValidationErrorBox = styled(Box)({
  backgroundColor: c.danger50,
  border: `1px solid ${c.danger200}`,
  borderRadius: '12px',
  padding: '10px 16px',
  display: 'inline-block',
  maxWidth: '500px',
  boxShadow: brandShadow.card,
});
