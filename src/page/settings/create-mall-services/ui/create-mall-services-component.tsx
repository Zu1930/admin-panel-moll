import { FC } from 'react';
import { Flex, Form } from 'antd';
import { useNavigate } from 'react-router';
import api from '@shared/services/axios';
import { Button } from '@shared/ui/button';

import { MallServicesForm } from '@widgets/mall-services-form';
import { uploadImage } from '@shared/services/upload-image';

const { useForm } = Form;

export interface MallServices {
  OrderId: string;
  Status: number;
  ButtonRedirectURL: string;
  ButtonAvailability: boolean;
  Title: {
    am: string;
    en: string;
  };
  Description: {
    am: string;
    en: string;
  };
  ButtonText: {
    am: string;
    en: string;
  };
  Image: File;
}

export const CreateMallServices: FC = () => {
  const [form] = useForm<MallServices>();
  const navigate = useNavigate();

  const handleBack = () => navigate(-1);

  const handleSave = async () => {
    try {
      const values = await form.validateFields();

      const payload = {
        Title: {
          am: values.Title?.am ?? '',
          en: values.Title?.en ?? '',
        },
        Description: {
          am: values.Description?.am ?? '',
          en: values.Description?.en ?? '',
        },
        OrderId: values.OrderId,
        ButtonAvailability: Boolean(values.ButtonAvailability),
        ButtonText: {
          am: values.ButtonText?.am ?? '',
          en: values.ButtonText?.en ?? '',
        },
        ButtonRedirectURL: values.ButtonRedirectURL ?? '',
        Status: values.Status,
      };

      const { data } = await api.post('/MallServices/Create', payload);

      const dataUpload = await uploadImage({
        file: values.Image,
        entityId: data.Data.Id,
        entityType: 48,
      });
      // @ts-ignore
      if ((dataUpload.Message = 'Image Updated Successfully.')) {
        navigate(-1);
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <Flex vertical gap="small" style={{ height: '100%', width: '100%' }}>
      <Flex justify="flex-end" gap="small">
        <Button colorType="secondary" title="Cancel" onClick={handleBack} />
        <Button title="Save" onClick={handleSave} />
      </Flex>
      <MallServicesForm form={form} />
    </Flex>
  );
};
