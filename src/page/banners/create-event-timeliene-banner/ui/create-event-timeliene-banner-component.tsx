import { FC, useEffect } from 'react';
import { Flex, Form } from 'antd';
import { useNavigate } from 'react-router';
import { Button } from '@shared/ui/button';

import { useHeader } from '@shared/hooks/use-header';
import { EventTimelineBannerForm } from '@widgets/event-timeline-banner-form';
import api from '@shared/services/axios';

const { useForm } = Form;

import dayjs from 'dayjs';
import { uploadImage } from '@shared/services/upload-image';
import { Routes } from '@app/providers/router/route.config';

export function transformEventData(data: any) {
  return {
    IsTopEvent: data.isTop ?? false,
    State: data.state,
    PhoneNumber: data.phone,
    Title: {
      am: data.contentByLang?.Armenia?.title ?? '',
      en: data.contentByLang?.English?.title ?? '',
    },
    Description: {
      am: data.contentByLang?.Armenia?.description ?? '',
      en: data.contentByLang?.English?.description ?? '',
    },
    ShortDescription: {
      am: data.contentByLang?.Armenia?.shortDescription ?? '',
      en: data.contentByLang?.English?.shortDescription ?? '',
    },
    Location: {
      am: data.contentByLang?.Armenia?.location ?? '',
      en: data.contentByLang?.English?.location ?? '',
    },
    StartDate: data.startDate ? dayjs(data.startDate).format('YYYY-MM-DD') : '',
    StartTime: {
      am: data.startTime ?? '',
      en: data.startTime ?? '',
    },
    EndDate: data.endDate ? dayjs(data.endDate).format('YYYY-MM-DD') : '',
    EndTime: {
      am: data.endTime ?? '',
      en: data.endTime ?? '',
    },
    ButtonText: {
      am: data.contentByLang?.Armenia?.buttonText ?? '',
      en: data.contentByLang?.English?.buttonText ?? '',
    },
    GiftPromotionId: data.giftPromotionId ?? '',
    IsButtonActive: data.isButtonActive ?? false,
    ButtonRedirectUrl: data.buttonRedirectUrl ?? '',
    IsLotterScanButtonVisiable: data.isLotterScanButtonVisiable ?? false,
    IsLotterChecksHistoryButtonVisiable: data.isLotterChecksHistoryButtonVisiable ?? false,
  };
}

export const CreateEventTimelineBanner: FC = () => {
  const [form] = useForm();
  const { setTitle, setTitleHandleBack, setHandleBack } = useHeader();
  const navigate = useNavigate();

  const handleBack = () => {
    navigate(-1);
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();

      const payload = transformEventData(values);

      const { data } = await api.post('/MallEvent/Create', payload);
      //@ts-ignore
      const dataImage = await uploadImage({
        file: values.mallEventMainImage.file as File,
        entityId: data?.Data?.Id,
        entityType: 15,
        orderPosition: 0,
      });
      // @ts-ignore
      const dataImage2 = await uploadImage({
        file: values.mallEventTopImage.file as File,
        entityId: data?.Data?.Id,
        entityType: 15,
        orderPosition: 0,
      });
    } catch (err) {}
  };

  useEffect(() => {
    setTitle('Create');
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
          overflow: 'auto',
          paddingRight: 8,
          overscrollBehavior: 'contain',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
      >
        <EventTimelineBannerForm form={form} />
      </div>
    </Flex>
  );
};
