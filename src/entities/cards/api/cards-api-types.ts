export interface YMGiftCards {
  id?: string | null;
  DeliveryStatus?: string | null;
  TransactionStatus?: string | null;
  AmountFrom?: string | null;
  BuyerFirstName?: string | null;
  BuyerLastName?: string | null;
  BuyerPassport?: string | null;
  BuyerPhoneNumber?: string | null;
  RecipientFirstName?: string | null;
  RecipientLastName?: string | null;
  RecipientAddress?: string | null;
  RecipientPhoneNumber?: string | null;
  DeliverToRecipient?: string | boolean | null;
  CreationDateFrom?: string | null;
  CreationDateTo?: string | null;
  IsArchived?: string | null;
  Paging?: {
    PageNumber: number;
    ItemCount: number;
  };
}
