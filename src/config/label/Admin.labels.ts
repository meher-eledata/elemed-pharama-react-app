export const ADMIN_LABELS = {
  // Rendered as `Hello, {user}!` — the name comes from state.auth.user.
  GREETING_PREFIX: 'Hello',
  SUBTITLE: 'Access key administrative functions and system insights.',
  SECTIONS: {
    DASHBOARD: {
      TITLE: 'Pharmacist access',
      DESC: 'Switch to pharmacist access and operate pharmacy functions directly',
      ACTION: 'Go to Pharmacist access',
    },
    USER_MGMT: {
      TITLE: 'User Account Management',
      DESC: 'Manage user profiles, roles & permissions',
      ACTION: 'Manage Users',
    },
    REPORTS: {
      TITLE: 'Reports',
      DESC: 'Access detailed analytics on system usage, performance metrics, and activity trends.',
      ACTION: 'View Reports',
    },
    AUDIT: {
      TITLE: 'User Activity Log',
      DESC: 'Review a comprehensive log of all changes and activities related to user accounts.',
      ACTION: 'View Log',
    },
    SETTINGS: {
      TITLE: 'System Settings',
      DESC: 'Configure application-wide parameters, default preferences, and operational controls.',
      ACTION: 'Adjust Settings',
    },
    SUPPLIER_CREDIT: {
      TITLE: 'Supplier Credit',
      DESC: 'Review supplier credit transactions and post manual adjustments.',
      ACTION: 'Manage Supplier Credit',
    },
    MASTER: {
      TITLE: 'Master',
      DESC: 'Access and Manage master data of products, suppliers, customers and doctors',
      ACTION: 'Go to Master',
    },
    INVENTORY_ADJUSTMENT: {
      TITLE: 'Inventory Adjustment',
      DESC: 'Adjust inventory quantities for products and batches',
      ACTION: 'Adjust Inventory',
    },
    HISTORICAL_DATA: {
      TITLE: 'Historical Data',
      DESC: 'Upload, browse, and download historical data files for the pharmacy.',
      ACTION: 'Manage Files',
    },
    COMPLIANCE: {
      TITLE: 'Compliance',
      DESC: 'Licences and statutory papers, their renewal dates and expiry reminders.',
      ACTION: 'Go to Compliance',
    },
  },
} as const;

export type AdminLabels = typeof ADMIN_LABELS;


