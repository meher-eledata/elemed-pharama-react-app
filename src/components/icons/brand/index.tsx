import React from 'react';
import TwoToneIcon, { BrandIconProps, TONE_FILL as F } from './TwoToneIcon';
import { brandColors } from '../../../theme/brandTokens';

// Brand icon set, paths copied from the 2026-12-22 mockup (24 x 24 grid).
// TONE_FILL shapes take the tone's light fill; W shapes are always white.
export type BrandIcon = React.FC<BrandIconProps>;
export type { BrandIconProps, IconTone } from './TwoToneIcon';
export { ICON_TONES } from './TwoToneIcon';

const W = brandColors.white;

const icon = (name: string, shapes: React.ReactNode): BrandIcon => {
  const Icon: BrandIcon = (props) => <TwoToneIcon {...props}>{shapes}</TwoToneIcon>;
  Icon.displayName = name;
  return Icon;
};

const calendar = <rect className={F} x="3.5" y="5" width="17" height="15.5" rx="2" />;
const box = <path className={F} d="M12 3l8 4.3v9.4L12 21l-8-4.3V7.3z" />;

// Side rail (pharmacy)
export const HomeIcon = icon('HomeIcon', <>
  <path className={F} d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z" />
  <path d="M9 13h6M9 16.5h6" />
</>);
export const ReceiptIcon = icon('ReceiptIcon', <>
  <path className={F} d="M5 3.5h14v17l-2.3-1.6-2.4 1.6-2.3-1.6-2.3 1.6-2.4-1.6L5 20.5z" />
  <path d="M9 7.5h6M9 10.5h6M9 7.5h1.5a1.5 1.5 0 0 1 0 3H9l4 4" />
</>);
export const StockIcon = icon('StockIcon', <>
  {box}
  <path d="M4 7.3l8 4.4 8-4.4M12 11.7V21M8 5.2l8 4.4" />
</>);
export const ReceiveIcon = icon('ReceiveIcon', <>
  <path className={F} d="M7 15.5H5.5A2.5 2.5 0 0 1 3 13V7a2.5 2.5 0 0 1 2.5-2.5h13A2.5 2.5 0 0 1 21 7v5" />
  <path d="M7 9.8l1.7 1.7L12 8.2" />
  <path fill={W} d="M12.5 11.5l8.5 3.4-3.6 1.4-1.5 3.7z" />
</>);
export const MasterIcon = icon('MasterIcon', <>
  <rect className={F} x="3.5" y="4" width="17" height="4.6" rx="1.5" />
  <rect className={F} x="3.5" y="9.7" width="17" height="4.6" rx="1.5" />
  <rect className={F} x="3.5" y="15.4" width="17" height="4.6" rx="1.5" />
  <path d="M6.5 6.3h.01M6.5 12h.01M6.5 17.7h.01" />
</>);
export const ComplianceIcon = icon('ComplianceIcon', <>
  <path className={F} d="M12 3l7.5 2.8v5.7c0 4.5-3.1 7.8-7.5 9.5-4.4-1.7-7.5-5-7.5-9.5V5.8z" />
  <path d="M8.7 12l2.3 2.3 4.3-4.5" />
</>);
export const BoltIcon = icon('BoltIcon', <path d="M13 3L5.5 13.5h5.5L10.5 21 18.5 10H13z" />);

// Side rail and tiles (admin)
export const PharmacistIcon = icon('PharmacistIcon', <>
  <path className={F} d="M4 9.5h16l-1.2 3.8 1.2 7.2H4l1.2-7.2z" />
  <path d="M3.5 9.5h17M15 9.5l2.5-6M12 12.5v5M9.5 15h5" />
</>);
export const UsersIcon = icon('UsersIcon', <>
  <circle className={F} cx="9" cy="8" r="3.5" />
  <path className={F} d="M2.5 19.5c0-3.6 2.9-5.5 6.5-5.5s6.5 1.9 6.5 5.5z" />
  <path d="M15.5 4.8a3.3 3.3 0 0 1 0 6.4M18 14.5c2.2.7 3.5 2.3 3.5 5" />
</>);
export const ReportsIcon = icon('ReportsIcon', <>
  <rect className={F} x="4" y="11" width="4" height="9" rx="1" />
  <rect className={F} x="10" y="4" width="4" height="16" rx="1" />
  <rect className={F} x="16" y="8" width="4" height="12" rx="1" />
</>);
export const InventoryAdjustIcon = icon('InventoryAdjustIcon', <>
  <path className={F} d="M5 9h14v9.5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z" />
  <rect className={F} x="3.5" y="4" width="17" height="5" rx="1.5" />
  <path d="M9.5 13h5" />
</>);
export const FolderIcon = icon('FolderIcon', <>
  <path className={F} d="M3 7a2 2 0 0 1 2-2h4.5l2 2.5H19a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
  <path d="M3 10.5h18" />
</>);
export const WalletIcon = icon('WalletIcon', <>
  <path className={F} d="M4 6.5A2 2 0 0 1 6 4.5h11a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" />
  <rect fill={W} x="12" y="8.7" width="9" height="6.6" rx="1.5" />
  <path d="M15.5 12h.01" />
</>);
export const ActivityLogIcon = icon('ActivityLogIcon', <>
  <rect className={F} x="5" y="4.5" width="14" height="16" rx="2" />
  <rect fill={W} x="9" y="2.8" width="6" height="3.6" rx="1" />
  <path d="M8.5 11h7M8.5 14h7M8.5 17h4" />
</>);
export const SettingsIcon = icon('SettingsIcon', <>
  <path className={F} d="M18.76 10.19L21.68 10.47L21.68 13.53L18.76 13.81L18.06 15.5L19.93 17.76L17.76 19.93L15.5 18.06L13.81 18.76L13.53 21.68L10.47 21.68L10.19 18.76L8.5 18.06L6.24 19.93L4.07 17.76L5.94 15.5L5.24 13.81L2.32 13.53L2.32 10.47L5.24 10.19L5.94 8.5L4.07 6.24L6.24 4.07L8.5 5.94L10.19 5.24L10.47 2.32L13.53 2.32L13.81 5.24L15.5 5.94L17.76 4.07L19.93 6.24L18.06 8.5Z" />
  <circle fill={W} cx="12" cy="12" r="3" />
</>);

// Dashboard metric cards
export const TruckIcon = icon('TruckIcon', <>
  <path className={F} d="M2.5 6h11v10.5h-11z" />
  <path className={F} d="M13.5 9.5h4l3.5 3.5v3.5h-7.5z" />
  <circle fill={W} cx="7" cy="17.3" r="2" />
  <circle fill={W} cx="17" cy="17.3" r="2" />
</>);
export const LowStockIcon = icon('LowStockIcon', <>
  {box}
  <path d="M12 8v7M9 12.3l3 3 3-3" />
</>);
export const ExcessStockIcon = icon('ExcessStockIcon', <>
  <path className={F} d="M12 3.5l8.5 4.3L12 12 3.5 7.8z" />
  <path d="M3.5 12l8.5 4.3 8.5-4.3M3.5 16.2l8.5 4.3 8.5-4.3" />
</>);
export const NearExpiryIcon = icon('NearExpiryIcon', <>
  <circle className={F} cx="12" cy="12" r="8.5" />
  <path d="M12 7.3V12l3.2 2" />
</>);
export const ExpiredIcon = icon('ExpiredIcon', <>
  {calendar}
  <path d="M8 3v4M16 3v4M3.5 9.5h17M9.7 12.7l4.6 4.6M14.3 12.7l-4.6 4.6" />
</>);
export const AlertIcon = icon('AlertIcon', <>
  <path className={F} d="M12 3.8L21 19.5H3z" />
  <path d="M12 10v4.2M12 17h.01" />
</>);
export const ReturnsIcon = icon('ReturnsIcon',
  <path className={F} d="M8.5 4L3.5 9l5 5v-3.2h6a3.2 3.2 0 0 1 0 6.4H8V20h6.5a6.5 6.5 0 0 0 0-13h-6z" />,
);
export const ActiveDaysIcon = icon('ActiveDaysIcon', <>
  {calendar}
  <path d="M8 3v4M16 3v4M3.5 9.5h17M8.7 14.8l2.2 2.2 4.4-4.4" />
</>);

// Shell and controls
export const BellIcon = icon('BellIcon', <>
  <path className={F} d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z" />
  <path d="M10 20.5h4" />
</>);
export const ChevronDownIcon = icon('ChevronDownIcon', <path d="M6 9.5l6 6 6-6" />);
export const DownloadIcon = icon('DownloadIcon', <path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M4.5 19.5h15" />);
export const SearchIcon = icon('SearchIcon', <>
  <circle cx="11" cy="11" r="6.5" />
  <path d="M20 20l-4-4" />
</>);
export const MinusIcon = icon('MinusIcon', <path d="M5 12h14" />);
export const PlusIcon = icon('PlusIcon', <path d="M12 5v14M5 12h14" />);
export const CartIcon = icon('CartIcon', <>
  <path className={F} d="M6 7h14.5l-1.7 8H7.6z" />
  <path d="M2.5 4h2.7l2.4 11" />
  <circle fill={W} cx="9.5" cy="19" r="1.6" />
  <circle fill={W} cx="16.8" cy="19" r="1.6" />
</>);
export const TrashIcon = icon('TrashIcon', <path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13" />);
export const ArrowRightIcon = icon('ArrowRightIcon', <path d="M5 12h14M13 6l6 6-6 6" />);
