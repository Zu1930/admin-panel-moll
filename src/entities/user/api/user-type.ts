interface Pagination {
  PageNumber: number;
  ItemCount: number;
}

export interface User {
  UserId: string | null;
  FirstName: string | null;
  LastName: string | null;
  IsNotify: boolean | null;
  State: string | null;
  PhoneNumber: string | null;
  RegistrationStartDate: string | null;
  RegistrationEndDate: string | null;
  IsUserVerified: boolean | null;
  IsPhoneVerified: boolean | null;
  UserActivityType: string | null;
  Paging: Pagination;
}

export interface UserDevice {
  Id: string | null;
  UserId: string | null;
  DeviceId: string | null;
  Language: string | null;
  MobileOSType: string | null;
  CreationDateFrom: string | null;
  CreationDateTo: string | null;
  LastUpdateDateFrom: string | null;
  LastUpdateDateTo: string | null;
  Paging: Pagination;
}
