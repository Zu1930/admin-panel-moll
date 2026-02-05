import api from "@shared/services/axios";
import { useMutation } from "@tanstack/react-query";

export const useUploadImage = () => {
  return useMutation({
    mutationFn: async ({ file }: { file: File }) => {
      const formData = new FormData();
      formData.append("file", file);

      const { data } = await api.post("api/Images/UploadImage", formData);

      return data;
    },
  });
};
