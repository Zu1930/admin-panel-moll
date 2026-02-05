export interface Category {
  Id: string;
  Name: {
    am: string;
    en: string;
  };
  State: "Active" | "Removed";
  CreatedDate: string;
  CreatedBy: string;
  UpdatedDate: string;
  UpdatedBy: string;
}

export interface GetCategoriesResponse {
  HasError: boolean;
  Data: {
    PageItemCount: number;
    CurrentPageNumber: number;
    TotalCount: number;
    TotalFilteredCount: number;
    Items: Category[];
  };
}

export interface CreateCategory {
  Name: { en: string; am: string };
}
