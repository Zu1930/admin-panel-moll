// pages/create-onboarding.tsx
import { FC } from 'react';
import { Flex, Form } from 'antd';
import { useNavigate } from 'react-router';
import api from '@shared/services/axios';
import { Button } from '@shared/ui/button';
import { OnboardingForm } from '@widgets/onboarding-form/ui/onboarding-from-component';
import { uploadImage } from '@shared/services/upload-image';

const { useForm } = Form;

export type OnboardingPayload = {
  OrderId: number;
  Title: { am: string; en: string };
  Description: { am: string; en: string };
  ButtonVisible: boolean;
  ButtonTitle: { am: string; en: string };
  ImageFile?: File | null; // только во фронте, не уходит в JSON
  ImageUrl?: string | null; // если нужно хранить
};

export const CreateOnboarding: FC = () => {
  const [form] = useForm<OnboardingPayload>();
  const navigate = useNavigate();

  const handleBack = () => navigate(-1);

  const handleSave = async () => {
    try {
      const v = await form.validateFields();

      const payload = {
        OrderId: Number(v.OrderId),
        Title: v.Title,
        Description: v.Description,
        ButtonVisible: !!v.ButtonVisible,
        ButtonTitle: v.ButtonTitle,
      };

      const { data } = await api.post('/OnBoarding/Create', payload);

      // Если imageId надо «привязать» к созданной сущности после /Create:
      console.log(v);

      await uploadImage({
        file: v.ImageFile as File,
        entityId: data?.Data?.Id, // реальный Id созданного онбординга
        entityType: 47,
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
        <Button colorType="secondary" title="Cancle" onClick={handleBack} />
        <Button title="Save" onClick={handleSave} />
      </Flex>
      <OnboardingForm form={form} />
    </Flex>
  );
};
