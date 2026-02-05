import api from './axios';

type UploadImageResponse = {
  Data: {
    ImageId: string;
  };
  HasError: boolean;
  Message?: string;
};

export async function uploadImage({
  file,
  entityId,
  entityType,
  orderPosition = 0,
}: {
  file: File;
  entityId: string;
  entityType: number;
  orderPosition?: number;
}) {
  const formData = new FormData();
  formData.append('EntityId', entityId);
  formData.append('EntityType', entityType.toString());
  formData.append('OrderPosition', String(orderPosition));
  formData.append('File', file);

  const { data } = await api.post<UploadImageResponse>('/Images/UploadImage', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  if (data.HasError) {
    throw new Error(data.Message || 'Ошибка загрузки изображения');
  }

  return data;
}
