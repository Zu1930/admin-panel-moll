import api from "@shared/services/axios";
import { CreateCategory, GetCategoriesResponse } from "./kinopark-api-types";

export const kinoparkApi = {
  async getCategories(): Promise<GetCategoriesResponse> {
    const response = await api.post("/kinoparkevent/GetEventCategories", {
      Id: null,
      CreationStartDate: null,
      CreationEndDate: null,
      CreatedBy: null,
      Name: null,
      State: null,
      Paging: {
        PageNumber: 0,
        ItemCount: 1000,
      },
    });

    return response.data;
  },

  async createCategory(en: string, am: string): Promise<CreateCategory> {
    const response = await api.post("/kinoparkevent/CreateEventCategory", {
      Name: { en, am },
    });
    return response.data;
  },
  async createEvent(payload: any) {
    const response = await api.post("/kinoparkevent/Create", payload);
    return response.data;
  },
};
