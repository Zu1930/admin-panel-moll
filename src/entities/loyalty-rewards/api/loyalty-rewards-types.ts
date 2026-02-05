export interface LoyaltyRewards {
  servicesId: string;
  point: string;
  isActive: boolean;
  armenian: {
    name: string;
    description: string;
  };
  english: {
    name: string;
    description: string;
  };
}
