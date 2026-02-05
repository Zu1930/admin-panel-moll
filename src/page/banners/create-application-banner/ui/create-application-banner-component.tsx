import { FC, useEffect } from 'react';
import { Flex, Form } from 'antd';
import { useNavigate } from 'react-router';
import { Button } from '@shared/ui/button';

import { useHeader } from '@shared/hooks/use-header';

import api from '@shared/services/axios';
import { ApplicationBannersForm } from '@widgets/application-banners-form';
import { uploadImage } from '@shared/services/upload-image';
import { Routes } from '@app/providers/router/route.config';

const { useForm } = Form;

export const CreateApplicationBanner: FC = () => {
  const [form] = useForm();
  const { setTitle, setTitleHandleBack, setHandleBack } = useHeader();
  const navigate = useNavigate();

  const handleBack = () => {
    navigate(-1);
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();

      const payload = {
        Name: {
          am: values.contentByLang.Armenia.name,
          en: values.contentByLang.English.name,
        },
        Title: {
          am: values.contentByLang.Armenia.title,
          en: values.contentByLang.English.title,
        },
        Description: {
          am: values.contentByLang.Armenia.description,
          en: values.contentByLang.English.description,
        },
        OrderId: values.orderId,
        Type: Number(values.type),
        AvailableUseBonus: values.availableUseBonus,
        Button: {
          Text: {
            am: values.buttonTexts.Armenia,
            en: values.buttonTexts.English,
          },
          IsAvailable: values.buttonIsAvailable,
          Url: values.buttonUrl,
        },
        PhoneNumber: values.phone,
        ServiceFee: {
          am: 'dasdasdasdad',
          en: 'dsadasdasdasd',
        },
        RedirectUrl: values.redirectUrl,
      };

      const { data } = await api.post('/HomePage/CreateBanner', payload);
      // @ts-ignore
      const dataImage = await uploadImage({
        file: values.bannerImage.file as File,
        entityId: data?.Data?.Id,
        entityType: 15,
        orderPosition: 0,
      });
      // @ts-ignore
      const dataImage2 = await uploadImage({
        file: values.bannerShopSign.file as File,
        entityId: data?.Data?.Id,
        entityType: 15,
        orderPosition: 0,
      });

      handleBack();
    } catch (err) {}
  };

  useEffect(() => {
    setTitle('Create ');
    setTitleHandleBack('Banners');
    setHandleBack(() => () => navigate(Routes.BANNERS));
  }, []);

  return (
    <Flex vertical gap="small" style={{ height: '100%', width: '100%' }}>
      <Flex
        justify="flex-end"
        gap="small"
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 1,
          paddingBlock: 8,
        }}
      >
        <Button colorType="secondary" title="Cancel" onClick={handleBack} />
        <Button title="Save" onClick={handleSave} />
      </Flex>
      <div
        style={{
          flex: 1,
          minHeight: 0,
          paddingRight: 8,
          overflow: 'auto',
          overscrollBehavior: 'contain',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
      >
        <ApplicationBannersForm form={form} />
      </div>
    </Flex>
  );
};
