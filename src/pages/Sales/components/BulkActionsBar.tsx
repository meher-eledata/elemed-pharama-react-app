import React from 'react';
import { Box, Typography, IconButton } from '@mui/material';
import { BulkActionsContainer } from '../SalesPage.styles';
import { SALES_PAGE_LABELS } from '../../../config/label/SalesPage.labels';
import { TrashIcon } from '../../../components/icons/brand';
import { brandColors as c } from '../../../theme/brandTokens';

interface BulkActionsBarProps {
  selectedCount: number;
  onDelete: () => void;
}

const BulkActionsBar: React.FC<BulkActionsBarProps> = ({ selectedCount, onDelete }) => {
  if (selectedCount === 0) return null;

  return (
    <BulkActionsContainer>
      <Typography
        variant="body2"
        sx={{
          fontSize: '15px',
          fontWeight: 600,
          color: c.ink,
        }}
      >
        {SALES_PAGE_LABELS.APPLY_ACTION_LABEL}
      </Typography>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <IconButton
          onClick={onDelete}
          disableFocusRipple
          sx={{
            width: 44,
            height: 44,
            borderRadius: '12px',
            '&:hover': { backgroundColor: c.iris100 },
            '&.Mui-focusVisible': { outline: `3px solid ${c.iris700}`, outlineOffset: '2px' },
          }}
          title={`Delete ${selectedCount} selected item(s)`}
        >
          <TrashIcon size={20} tone="slate" />
        </IconButton>
      </Box>

      <Typography
        variant="body2"
        sx={{
          color: c.slate,
          fontSize: '14px',
          marginLeft: 'auto'
        }}
      >
        {selectedCount} {SALES_PAGE_LABELS.ITEMS_SELECTED}
      </Typography>
    </BulkActionsContainer>
  );
};

export default BulkActionsBar;
