import React from 'react';
import { Box, Typography } from '@mui/material';
import { BrandPage, StandardButton } from '../../components/Common';
import {
  ActivityLogIcon,
  BrandIcon,
  ComplianceIcon,
  FolderIcon,
  IconTone,
  InventoryAdjustIcon,
  MasterIcon,
  PharmacistIcon,
  ReportsIcon,
  SettingsIcon,
  UsersIcon,
  WalletIcon,
} from '../../components/icons/brand';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../../redux/store';
import { selectActiveModules, selectOrgLoaded } from '../../redux/slices/orgSlice';
import { ADMIN_LABELS } from '../../config/label/Admin.labels';
import { ADMIN_DASHBOARD_BRAND as B } from '../../config/constants/Admin.constants';

interface CardProps {
  icon: BrandIcon;
  tone?: IconTone;
  section: { TITLE: string; DESC: string; ACTION: string };
  onAction: () => void;
}

const Card: React.FC<CardProps> = ({ icon: Icon, tone = 'iris', section, onAction }) => (
  <Box component="section" sx={B.CARD}>
    <Icon size={B.ICON_SIZE} strokeWidth={B.ICON_STROKE} tone={tone} />
    <Typography component="h2" sx={B.TITLE}>
      {section.TITLE}
    </Typography>
    <Typography sx={B.DESC}>{section.DESC}</Typography>
    <StandardButton onClick={onAction} variant="primary" size="large" sx={{ mt: 'auto' }}>
      {section.ACTION}
    </StandardButton>
  </Box>
);

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  // Same source the TopBar greets from — auth state is rehydrated from
  // localStorage when the store is created, so it is present on first render.
  const user = useSelector((state: RootState) => state.auth.user);
  // Module-gated tile, loading-safe like the sidebar: shown until /me says otherwise.
  const activeModules = useSelector(selectActiveModules);
  const orgLoaded = useSelector(selectOrgLoaded);
  const showCompliance = !orgLoaded || activeModules.includes('compliance');
  const displayName = user
    ? (user.first_name && user.last_name ? `${user.first_name} ${user.last_name}` : user.username)
    : '';
  const S = ADMIN_LABELS.SECTIONS;

  return (
    <BrandPage
      title={displayName ? `${ADMIN_LABELS.GREETING_PREFIX}, ${displayName}!` : `${ADMIN_LABELS.GREETING_PREFIX}!`}
      subtitle={ADMIN_LABELS.SUBTITLE}
    >
      <Box sx={B.GRID}>
        <Card icon={PharmacistIcon} section={S.DASHBOARD} onAction={() => navigate('/dashboard')} />
        <Card icon={UsersIcon} section={S.USER_MGMT} onAction={() => navigate('/admin/users')} />
        <Card icon={ReportsIcon} tone="success" section={S.REPORTS} onAction={() => navigate('/admin/reports')} />
        <Card icon={MasterIcon} section={S.MASTER} onAction={() => navigate('/admin/master')} />
        <Card
          icon={InventoryAdjustIcon}
          tone="warning"
          section={S.INVENTORY_ADJUSTMENT}
          onAction={() => navigate('/admin/inventory-adjustment')}
        />
        <Card icon={FolderIcon} section={S.HISTORICAL_DATA} onAction={() => navigate('/admin/historical-data')} />
        <Card icon={WalletIcon} tone="apricot" section={S.SUPPLIER_CREDIT} onAction={() => navigate('/admin/supplier-credit')} />
        {showCompliance && (
          <Card icon={ComplianceIcon} tone="success" section={S.COMPLIANCE} onAction={() => navigate('/admin/compliance')} />
        )}
        <Card icon={ActivityLogIcon} section={S.AUDIT} onAction={() => navigate('/admin/audit')} />
        <Card icon={SettingsIcon} section={S.SETTINGS} onAction={() => navigate('/admin/settings')} />
      </Box>
    </BrandPage>
  );
};

export default AdminDashboard;
