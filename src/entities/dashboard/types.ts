export const CardTitleEnum = {
  1: 'Users',
  2: 'ActiveUsers',
  3: 'Transactions',
  4: 'Transaction Total Revenue',
  5: 'Captain Kid Revenue',
  6: 'Kino Park Revenue',
  7: 'YM Gift Card Revenue',
  8: 'KP Gift Card Revenue',
} as const;

export const PlatformEnum = {
  0: 'WebSite',
  1: 'MobileApps',
} as const;

interface DistributionBySource {
  PlatformType: keyof typeof PlatformEnum;
  Value: string;
  Currency: string;
}

export interface DashboardCardTopInterface {
  PanelType: keyof typeof CardTitleEnum;
  TotalValue: string;
  Currency: string;
  DiffPercentage: string;
  DistributionBySources?: DistributionBySource[];
}
