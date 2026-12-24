import './Sidebar.scss';
import { Box, Typography, Divider } from '@mui/material';
import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector } from 'react-redux';
import { ListItem, ListItemIcon, ListItemText } from "@mui/material";
import ElemedLogo from '../../assets/brand/elemed-icon-tile-iris700.svg';
import VectorIcon from '../../assets/Vector.svg';
import ThunderIcon from '../../assets/Thunder.svg';
import LocalPharmacyOutlinedIcon from '@mui/icons-material/LocalPharmacyOutlined';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import BarChartIcon from '@mui/icons-material/BarChart';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import DescriptionIcon from '@mui/icons-material/Description';
import InventoryIcon from '@mui/icons-material/Inventory';
import StorageIcon from '@mui/icons-material/Storage';
import FolderOpenOutlinedIcon from '@mui/icons-material/FolderOpenOutlined';
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import { ADMIN_LABELS } from '../../config/label/Admin.labels';
import { SIDEBAR_LABELS } from '../../config/label/SideBar.labels';
import { MODULES, ALL_MODULE_KEYS, ModuleKey } from '../../config/modules.config';
import { selectOrganization, selectActiveModules, selectOrgLoaded } from '../../redux/slices/orgSlice';
import { focusOutline } from '../../theme/brandTheme';
import { brandColors as c, brandFontFamily } from '../../theme/brandTokens';

// Single-colour SVG asset drawn in the current text colour, so it follows the
// item's rest / hover / active colour like the MUI icons do.
const MaskIcon: React.FC<{ src: string; width: string; height: string }> = ({ src, width, height }) => (
  <Box
    component="span"
    aria-hidden="true"
    sx={{
      display: 'block',
      width,
      height,
      flexShrink: 0,
      backgroundColor: 'currentColor',
      mask: `url("${src}") center / contain no-repeat`,
      WebkitMask: `url("${src}") center / contain no-repeat`,
    }}
  />
);
interface SidebarItem {
  id: string;
  icon: string | React.ReactNode;
  iconWidth: string;
  iconHeight: string;
  marginTop: string;
  label: string;
  route?: string;
  isComponent?: boolean;
}

// Home is always present regardless of active modules. The remaining non-admin
// items are derived from the org's active modules (see MODULES registry).
const homeItem: SidebarItem = { id: 'vector', icon: VectorIcon, label: "Home", iconWidth: '24px', iconHeight: '24px', marginTop: '5px', route: '/dashboard' };
interface SidebarProps {
  onOpenChange?: (isOpen: boolean) => void;
  isOpen?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ onOpenChange, isOpen }) => {
  const [activeItemId, setActiveItemId] = useState<string>('vector');
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const open = isHovered || (typeof isOpen === 'boolean' ? isOpen : uncontrolledOpen);

  // Expands on hover and while keyboard focus is inside the nav.
  const handleExpand = useCallback(() => {
    setIsHovered(true);
    if (onOpenChange) {
      onOpenChange(true);
    }
  }, [onOpenChange]);

  const handleCollapse = useCallback(() => {
    setIsHovered(false);
    if (onOpenChange && !uncontrolledOpen && typeof isOpen !== 'boolean') {
      onOpenChange(false);
    }
  }, [onOpenChange, uncontrolledOpen, isOpen]);

  useEffect(() => {
    if (onOpenChange) {
      onOpenChange(open);
    }
  }, [open, onOpenChange]);
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector((state: any) => state.auth.user);
  const organization = useSelector(selectOrganization);
  const activeModules = useSelector(selectActiveModules);
  const orgLoaded = useSelector(selectOrgLoaded);

  // Non-admin sidebar = fixed Home + each active module's items in registry order.
  // Before /me resolves, optimistically show pharmacy items to avoid a flash.
  const baseItems: SidebarItem[] = useMemo(() => {
    const keys: ModuleKey[] = orgLoaded
      ? ALL_MODULE_KEYS.filter((k) => activeModules.includes(k))
      : ['pharmacy'];
    const moduleItems = keys.flatMap((k) => MODULES[k].sidebarItems);
    return [homeItem, ...moduleItems];
  }, [activeModules, orgLoaded]);

  // The compliance module is reachable from BOTH portals. Loading-safe like
  // baseItems: while /me is unresolved the item is shown rather than flashing in.
  const showCompliance = !orgLoaded || activeModules.includes('compliance');

  // Order, labels and icons mirror the AdminDashboard tiles (tiles are canonical).
  const adminItems: SidebarItem[] = useMemo(() => [
    { id: 'admin-home', icon: <LocalPharmacyOutlinedIcon sx={{ fontSize: 24 }} />, label: 'Pharmacist access', iconWidth: '24px', iconHeight: '24px', marginTop: '5px', route: '/dashboard', isComponent: true },
    { id: 'admin-users', icon: <PeopleAltIcon sx={{ fontSize: 24 }} />, label: 'User Account Management', iconWidth: '24px', iconHeight: '24px', marginTop: '5px', route: '/admin/users', isComponent: true },
    { id: 'admin-reports', icon: <BarChartIcon sx={{ fontSize: 24 }} />, label: 'Reports', iconWidth: '24px', iconHeight: '24px', marginTop: '5px', route: '/admin/reports', isComponent: true },
    { id: 'admin-master', icon: <StorageIcon sx={{ fontSize: 24 }} />, label: 'Master', iconWidth: '24px', iconHeight: '24px', marginTop: '5px', route: '/admin/master', isComponent: true },
    { id: 'admin-inventory-adjustment', icon: <InventoryIcon sx={{ fontSize: 24 }} />, label: 'Inventory Adjustment', iconWidth: '24px', iconHeight: '24px', marginTop: '5px', route: '/admin/inventory-adjustment', isComponent: true },
    { id: 'admin-historical-data', icon: <FolderOpenOutlinedIcon sx={{ fontSize: 24 }} />, label: 'Historical Data', iconWidth: '24px', iconHeight: '24px', marginTop: '5px', route: '/admin/historical-data', isComponent: true },
    { id: 'admin-credit', icon: <AccountBalanceWalletOutlinedIcon sx={{ fontSize: 24 }} />, label: ADMIN_LABELS.SECTIONS.SUPPLIER_CREDIT.TITLE, iconWidth: '24px', iconHeight: '24px', marginTop: '5px', route: '/admin/supplier-credit', isComponent: true },
    ...(showCompliance
      ? [{ id: 'admin-compliance', icon: <VerifiedUserOutlinedIcon sx={{ fontSize: 24 }} />, label: 'Compliance', iconWidth: '24px', iconHeight: '24px', marginTop: '5px', route: '/admin/compliance', isComponent: true }]
      : []),
    { id: 'admin-audit', icon: <DescriptionIcon sx={{ fontSize: 24 }} />, label: 'User Activity Log', iconWidth: '24px', iconHeight: '24px', marginTop: '5px', route: '/admin/audit', isComponent: true },
    { id: 'admin-settings', icon: <SettingsOutlinedIcon sx={{ fontSize: 24 }} />, label: 'System Settings', iconWidth: '24px', iconHeight: '24px', marginTop: '5px', route: '/admin/settings', isComponent: true },
  ], [showCompliance]);

  const sidebarItems = useMemo(() => {
    if (location.pathname.startsWith('/admin')) return adminItems;
    return baseItems;
  }, [location.pathname, adminItems, baseItems]);

  useEffect(() => {
    const currentPath = location.pathname;
    const sortedItems = [...sidebarItems].filter(item => item.route).sort((a, b) => {
      const aLength = a.route?.length || 0;
      const bLength = b.route?.length || 0;
      return bLength - aLength;
    });

    const matchingItem = sortedItems.find(item => {
      if (!item.route) return false;

      if (item.route === currentPath) return true;

      if (currentPath.startsWith(item.route + '/')) return true;

      return false;
    });

    if (matchingItem) {
      setActiveItemId(matchingItem.id);
    } else {
      if (sidebarItems.length > 0) {
        setActiveItemId(sidebarItems[0].id);
      }
    }
  }, [location.pathname, sidebarItems]);
  return (
    <Box sx={{ display: 'flex', height: '100vh', }}>
      <Box
        component="nav"
        aria-label={SIDEBAR_LABELS.NAV_ARIA_LABEL}
        className="sidebar"
        onMouseEnter={handleExpand}
        onMouseLeave={handleCollapse}
        // Keyboard focus only: a mouse click also focuses an item, and that must
        // not keep the nav open (or reopen it when the window regains focus).
        onFocus={(e: React.FocusEvent<HTMLElement>) => {
          if (e.target.matches(':focus-visible')) handleExpand();
        }}
        onBlur={(e: React.FocusEvent<HTMLElement>) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) handleCollapse();
        }}
        sx={{
          width: open ? '12.5rem' : '3.75rem', // 200px = 12.5rem, 60px = 3.75rem
          minWidth: open ? '12.5rem' : '3.75rem',
          maxWidth: open ? '12.5rem' : '3.75rem',
          overflow: 'hidden',
          overflowX: 'hidden',
          flexShrink: 0,
          backgroundColor: c.iris300,
          borderRight: `1px solid ${c.iris300}`,
          boxSizing: 'border-box',
          fontFamily: brandFontFamily,
          paddingTop: '0.625rem', // 10px = 0.625rem
          zIndex: 100,
          position: 'fixed',
          top: 0,
          left: 0,
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: 0,
          color: c.ink,
          transition: "width 0.08s cubic-bezier(0.4, 0, 0.2, 1), min-width 0.08s cubic-bezier(0.4, 0, 0.2, 1), max-width 0.08s cubic-bezier(0.4, 0, 0.2, 1)",
          willChange: 'width',
          contain: 'layout style paint',
          pointerEvents: 'auto',
          boxShadow: 'none',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.625rem',
            padding: '0.25rem',
            width: open ? 'calc(100% - 1rem)' : 'calc(100% - 0.5rem)',
            margin: '0 auto 0.75rem auto',
            borderRadius: '12px',
            cursor: 'pointer',
            justifyContent: open ? 'flex-start' : 'center',
          }}
          onClick={() => {
            setUncontrolledOpen(prev => !prev);
            if (onOpenChange) onOpenChange(!open);
          }}
        >
          <img
            src={organization?.logo_url || ElemedLogo}
            alt="Logo"
            style={{ width: '2.5rem', height: '2.5rem', cursor: 'pointer' }}
            onClick={(e) => {
              // Role-aware home navigation. Stop propagation so the click does NOT
              // also fire the surrounding Box's sidebar open/close toggle.
              e.stopPropagation();
              const role = user?.role;
              const isAdmin =
                role === 0 ||
                role === '0' ||
                String(role).toLowerCase() === 'admin';
              navigate(isAdmin ? '/admin' : '/dashboard');
            }}
          />
          {open && organization?.name && (
            <Typography
              variant="subtitle1"
              sx={{
                fontFamily: brandFontFamily,
                fontSize: '0.8125rem',
                fontWeight: 700,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                lineHeight: '1.2',
                color: c.ink
              }}
            >
              {organization.name}
            </Typography>
          )}
        </Box>


        {sidebarItems.map(item => (
          <React.Fragment key={item.id}>
            <ListItem
              button
              aria-label={item.label}
              aria-current={activeItemId === item.id ? 'page' : undefined}
              onClick={() => {
                setActiveItemId(item.id)
                if (item.route) {
                  // If route is /receive, navigate to /receive/order-receive
                  const targetRoute = item.route === '/receive' ? '/receive/order-receive' : item.route;
                  navigate(targetRoute);
                }
              }}
              className="sidebar-item"
              sx={{
                // An 8px inset pill: 44px wide when collapsed, so the 24px icon sits centred.
                width: 'calc(100% - 16px)',
                mx: '8px',
                mb: '2px',
                minHeight: '44px',
                padding: '8px 10px',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                position: 'relative',
                // Current page: a white tile with an iris-700 icon on the iris-300 rail.
                color: activeItemId === item.id ? c.iris700 : c.ink,
                backgroundColor: activeItemId === item.id ? c.white : 'transparent',
                '&:hover': {
                  backgroundColor: activeItemId === item.id ? c.white : c.iris200,
                  color: activeItemId === item.id ? c.iris700 : c.ink,
                },
                '&.Mui-focusVisible': {
                  ...focusOutline,
                  outlineColor: c.ink,
                  outlineOffset: '-2px',
                  backgroundColor: activeItemId === item.id ? c.white : c.iris200,
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: '36px', color: 'inherit' }}>
                {item.isComponent ? (
                  item.icon
                ) : (
                  <MaskIcon src={item.icon as string} width={item.iconWidth} height={item.iconHeight} />
                )}
              </ListItemIcon>

              {open && (
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{
                    fontFamily: brandFontFamily,
                    fontSize: "14px",
                    fontWeight: activeItemId === item.id ? 600 : 500,
                    lineHeight: 1.3,
                  }}
                  sx={{
                    my: 0,
                    whiteSpace: 'normal',
                    overflowWrap: 'anywhere',
                  }}
                />
              )}
            </ListItem>

            {(item.id === 'vector') && (
              <Divider
                sx={{
                  width: "100%",
                  borderColor: c.iris400,
                  margin: "6px 0",
                }}
              />
            )}
          </React.Fragment>
        ))}


        <Box
          sx={{
            marginTop: 'auto',
            paddingBottom: '24px',
            display: 'flex',
            width: '100%',
            flexDirection: 'column',
            alignItems: open ? 'flex-start' : 'center',
            justifyContent: 'center',
            paddingLeft: open ? '16px' : '0',
          }}
        >
          {open ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <MaskIcon src={ThunderIcon} width="16px" height="16px" />
              <Typography
                sx={{
                  fontSize: '0.75rem',
                  fontWeight: 400,
                  fontFamily: brandFontFamily,
                  color: c.ink,
                  textAlign: 'center',
                  whiteSpace: 'nowrap',
                }}
              >
                Powered by Elemed
              </Typography>
            </Box>
          ) : (
            <MaskIcon src={ThunderIcon} width="20px" height="20px" />
          )}
        </Box>
      </Box>
    </Box>
  );
};