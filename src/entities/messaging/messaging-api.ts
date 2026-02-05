import api from "@shared/services/axios";
import { GetMessaging } from "./messaging-api-type";

export const messagingApi = {
  async getFeedbacks(): Promise<{ Data: { Items: GetMessaging[] } }> {
    const response = await api.post("/Feedback/GetFeedbacks", {
      Filter: {
        State: null,
        CreatedFromDate: null,
        CreatedToDate: null,
        ResponseFromDate: null,
        ResponseToDate: null,
        UserId: null,
        Paging: {
          PageNumber: 0,
          ItemCount: 200,
        },
      },
    });

    return response.data;
  },
  async getDeviceNotification(): Promise<void> {
    const response = await api.post("/notification/GetDeviceNotification", {
      DeviceId: [],
      NotifyId: null,
      State: null,
      FromDate: null,
      ToDate: null,
      Paging: {
        PageNumber: 0,
        ItemCount: 100,
      },
    });

    return response.data;
  },
};
