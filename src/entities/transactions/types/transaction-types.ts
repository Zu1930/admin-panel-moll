export interface Filters {
  CreationDateFrom?: string | null;
  CreationDateTo?: string | null;
  UserId?: string;
  Status?: string | null;
  ApplicationType?: string | null;
  Type?: string | null;
  PaymentType?: string | null;
  Paging: {
    PageNumber: number;
    ItemCount: number;
  };
}
