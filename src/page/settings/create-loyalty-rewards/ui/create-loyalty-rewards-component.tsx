import { FC } from 'react';
import { Flex, Form } from 'antd';
import { useNavigate } from 'react-router';
import api from '@shared/services/axios';
import { Button } from '@shared/ui/button';

import { uploadImage } from '@shared/services/upload-image';
import { LoyaltyRewardsForm } from '@widgets/loyalty-rewards-form/ui/loyalty-rewards-form-component';

const { useForm } = Form;

type Payload = {
  Name: { Am: string; En: string };
  Description: { Am: string; En: string };
  ServiceId: string;
  IsActive: boolean | string; // бэк принимает строку "true"/"false"?
  Point: string;
  ImageFile?: File | null;
  ImageUrl?: string | null; // если нужно сохранять URL
};

export const CreateLoyaltyRewards: FC = () => {
  const [form] = useForm<Payload>();
  const navigate = useNavigate();

  const handleBack = () => navigate(-1);

  const handleSave = async () => {
    try {
      const v = await form.validateFields();

      const payload = {
        Name: v.Name,
        Description: v.Description,
        ServiceId: v.ServiceId,
        IsActive: String(Boolean(v.IsActive)), // бэк ждёт "true"/"false"
        Point: v.Point,
      };

      const { data } = await api.post('/ClubCard/CreateClubService', payload);

      // Если imageId надо привязать после создания — делаем повторный upload с реальным entityId:

      await uploadImage({
        file: v.ImageFile as File,
        entityId: data?.Data?.Id,
        entityType: 46,
        orderPosition: 0,
      });

      navigate(-1);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <Flex vertical gap="small" style={{ height: '100%', width: '100%' }}>
      <Flex justify="flex-end" gap="small">
        <Button colorType="secondary" title="Cancel" onClick={handleBack} />
        <Button title="Save" onClick={handleSave} />
      </Flex>
      <LoyaltyRewardsForm form={form} />
    </Flex>
  );
};
