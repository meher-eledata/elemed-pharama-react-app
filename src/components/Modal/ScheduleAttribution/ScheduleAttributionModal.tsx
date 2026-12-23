import React, { useEffect, useState } from 'react';
import {
  Modal,
  Box,
  Typography,
  IconButton,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { StandardButton } from '../../Common';
import { PRODUCT_SCHEDULE_OPTIONS } from '../../../config/constants/product.constants';
import { SCHEDULE_ATTRIBUTION_MODAL_LABELS } from '../../../config/label/ScheduleAttributionModal.labels';
import { useBrandUi } from '../../../theme/brandAppTheme';
import { brandColors as c, brandFontFamily, brandShadow, brandType } from '../../../theme/brandTokens';

interface ScheduleAttributionModalProps {
  open: boolean;
  productName: string;
  saving: boolean;
  // Receives the chosen allowlist value (a code or the explicit 'NONE').
  onSelect: (schedule: string) => void;
  // Skipping never blocks the sale — the caller adds to cart without a schedule.
  onCancel: () => void;
}

const modalStyle = {
  position: 'absolute' as const,
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: { xs: '95%', sm: '420px' },
  bgcolor: 'background.paper',
  borderRadius: '12px',
  border: '1px solid',
  borderColor: 'divider',
  p: 3,
  fontFamily: "'Lexend', sans-serif",
};

// Elemed brand look, used only inside BrandAppScope (useBrandUi).
const brandModalStyle = {
  ...modalStyle,
  bgcolor: c.white,
  borderRadius: '16px',
  borderColor: c.line,
  boxShadow: brandShadow.card,
  fontFamily: brandFontFamily,
  color: c.ink,
};

const L = SCHEDULE_ATTRIBUTION_MODAL_LABELS;

// One-time attribution popup: shown when a product with schedule NULL (never
// attributed) is added to the sale cart OR to a receipt in the Receive flow.
// An explicit choice — including "No Schedule" ('NONE') — is persisted on the
// product and never asked again.
const ScheduleAttributionModal: React.FC<ScheduleAttributionModalProps> = ({
  open,
  productName,
  saving,
  onSelect,
  onCancel,
}) => {
  const [choice, setChoice] = useState('');
  const brand = useBrandUi();
  const buttonSize = brand ? 'large' : 'medium';

  useEffect(() => {
    if (open) setChoice('');
  }, [open]);

  return (
    <Modal open={open} onClose={onCancel}>
      <Box sx={brand ? brandModalStyle : modalStyle}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
          <Typography sx={brand ? { ...brandType.h3, fontFamily: brandFontFamily, color: c.ink } : { fontWeight: 700, fontSize: '18px', color: '#1A212B' }}>
            {L.TITLE}
          </Typography>
          <IconButton
            onClick={onCancel}
            size="small"
            disableFocusRipple={brand}
            aria-label="close"
            sx={brand ? {
              color: c.slate,
              '&:hover': { backgroundColor: c.iris50, color: c.ink },
              '&.Mui-focusVisible': { outline: `3px solid ${c.iris700}`, outlineOffset: '2px' },
            } : undefined}
          >
            <CloseIcon />
          </IconButton>
        </Box>

        <Typography sx={brand ? { fontSize: '15px', fontFamily: brandFontFamily, color: c.slate, mb: 2 } : { fontSize: '14px', color: '#6B7280', mb: 2 }}>
          {L.DESCRIPTION.replace('{product}', productName)}
        </Typography>

        <FormControl fullWidth size={brand ? 'medium' : 'small'} sx={{ mb: 3 }}>
          <InputLabel
            id="schedule-attribution-label"
            // Brand fields are 48px, not MUI's 56px: centre the resting label.
            sx={brand ? { '&:not(.MuiInputLabel-shrink)': { transform: 'translate(14px, 12px) scale(1)' } } : undefined}
          >
            {L.FIELD_LABEL}
          </InputLabel>
          <Select
            labelId="schedule-attribution-label"
            label={L.FIELD_LABEL}
            value={choice}
            onChange={(e) => setChoice(String(e.target.value))}
          >
            {PRODUCT_SCHEDULE_OPTIONS.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>
                {opt.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5 }}>
          <StandardButton variant="secondary" size={buttonSize} onClick={onCancel} disabled={saving}>
            {L.CANCEL_BUTTON}
          </StandardButton>
          <StandardButton
            variant="primary"
            size={buttonSize}
            onClick={() => choice && onSelect(choice)}
            disabled={!choice || saving}
          >
            {L.SAVE_BUTTON}
          </StandardButton>
        </Box>
      </Box>
    </Modal>
  );
};

export default ScheduleAttributionModal;
