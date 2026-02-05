export interface GetMessaging {
  Id: string;
  State: string;
  Title: string;
  Message: string;
  HasFileAttached: boolean;
  DeviceId: string;
  UserId: string;
  UserPhoneNumber?: null;
  CreatedDate: string;
  ResponseDate: string;
}
