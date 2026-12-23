import './Sidebar.scss';
import { Box, Typography } from '@mui/material';
import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector } from 'react-redux';
import { ListItem, ListItemIcon, ListItemText } from "@mui/material";
import ElemedLogo from '../../assets/brand/elemed-icon-tile-iris700.svg';
import {
  ActivityLogIcon,
  BoltIcon,
  ComplianceIcon,
  FolderIcon,
  HomeIcon,
  InventoryAdjustIcon,
  MasterIcon,
  PharmacistIcon,
  ReportsIcon,
  SettingsIcon,
  UsersIcon,
  WalletIcon,
} from '../icons/brand';
import { ADMIN_LABELS } from '../../config/label/Admin.labels';
import { SIDEBAR_LABELS } from '../../config/label/SideBar.labels';
import { MODULES, ALL_MODULE_KEYS, ModuleKey, SidebarItem } from '../../config/modules.config';
import { selectOrganization, selectActiveModules, selectOrgLoaded } from '../../redux/slices/orgSlice';
import { brandColors as c, brandFontFamily, brandRail } from '../../theme/brandTokens';

// Home is always present regardless of active modules. The remaining non-admin
// items are derived from the org's active modules (see MODULES registry).
const homeItem: SidebarItem = { id: 'vector', icon: HomeIcon, label: "Home", route: '/dashboard' };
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
    { id: 'admin-home', icon: PharmacistIcon, label: 'Pharmacist access', route: '/dashboard' },
    { id: 'admin-users', icon: UsersIcon, label: 'User Account Management', route: '/admin/users' },
    { id: 'admin-reports', icon: ReportsIcon, label: 'Reports', route: '/admin/reports' },
    { id: 'admin-master', icon: MasterIcon, label: 'Master', route: '/admin/master' },
    { id: 'admin-inventory-adjustment', icon: InventoryAdjustIcon, label: 'Inventory Adjustment', route: '/admin/inventory-adjustment' },
    { id: 'admin-historical-data', icon: FolderIcon, label: 'Historical Data', route: '/admin/historical-data' },
    { id: 'admin-credit', icon: WalletIcon, label: ADMIN_LABELS.SECTIONS.SUPPLIER_CREDIT.TITLE, route: '/admin/supplier-credit' },
    ...(showCompliance
      ? [{ id: 'admin-compliance', icon: ComplianceIcon, label: 'Compliance', route: '/admin/compliance' }]
      : []),
    { id: 'admin-audit', icon: ActivityLogIcon, label: 'User Activity Log', route: '/admin/audit' },
    { id: 'admin-settings', icon: SettingsIcon, label: 'System Settings', route: '/admin/settings' },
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
          width: open ? brandRail.expanded : brandRail.collapsed,
          minWidth: open ? brandRail.expanded : brandRail.collapsed,
          maxWidth: open ? brandRail.expanded : brandRail.collapsed,
          // Scrolls (without a visible bar) when the items outgrow a short
          // viewport, e.g. the ten admin items at 720px.
          overflowX: 'hidden',
          overflowY: 'auto',
          '&::-webkit-scrollbar': { display: 'none' },
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          flexShrink: 0,
          backgroundColor: c.iris300,
          boxSizing: 'border-box',
          fontFamily: brandFontFamily,
          // 12px sides centre the 48px items in the 72px rail.
          padding: '14px 12px',
          zIndex: 100,
          position: 'fixed',
          top: 0,
          left: 0,
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: '6px',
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
            padding: '0 2px',
            width: '100%',
            boxSizing: 'border-box',
            mb: '12px',
            cursor: 'pointer',
          }}
          onClick={() => {
            setUncontrolledOpen(prev => !prev);
            if (onOpenChange) onOpenChange(!open);
          }}
        >
          <img
            src={organization?.logo_url || ElemedLogo}
            alt="Logo"
            style={{ width: '44px', height: '44px', flexShrink: 0, cursor: 'pointer' }}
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

        {sidebarItems.map(item => {
          const active = activeItemId === item.id;
          const Icon = item.icon;
          return (
            <ListItem
              key={item.id}
              button
              aria-label={item.label}
              aria-current={active ? 'page' : undefined}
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
                // 48px tile when collapsed; a full-width pill with the label when open.
                width: '100%',
                minHeight: '48px',
                height: '48px',
                flexShrink: 0,
                padding: '0 11px',
                gap: '12px',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                position: 'relative',
                color: c.ink,
                backgroundColor: active ? c.white : 'transparent',
                // Replaces MUI's grey focus fill; the ring is inset because the
                // rail clips anything outside it.
                '&.Mui-focusVisible': {
                  backgroundColor: active ? c.white : 'transparent',
                  outline: `2px solid ${c.ink}`,
                  outlineOffset: '-2px',
                },
                '&:hover': { backgroundColor: active ? c.white : c.iris200 },
              }}
            >
              <ListItemIcon sx={{ minWidth: 0, color: 'inherit' }}>
                <Icon size={26} tone={active ? 'iris' : 'ink'} />
              </ListItemIcon>

              {open && (
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{
                    fontFamily: brandFontFamily,
                    fontSize: "14px",
                    fontWeight: active ? 600 : 500,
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
          );
        })}

        <Box
          sx={{
            marginTop: 'auto',
            // 15px left keeps the 18px bolt centred in the collapsed rail.
            padding: '12px 12px 12px 15px',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            color: c.ink,
          }}
        >
          <BoltIcon size={18} />
          {open && (
            <Typography
              sx={{
                fontSize: '0.75rem',
                fontWeight: 400,
                fontFamily: brandFontFamily,
                color: c.ink,
                whiteSpace: 'nowrap',
              }}
            >
              {SIDEBAR_LABELS.POWERED_BY}
            </Typography>
          )}
        </Box>
      </Box>
    </Box>
  );
};
