import { FC, useEffect, useMemo } from 'react';
import { Flex, Form } from 'antd';
import { useNavigate, useParams } from 'react-router';
import { Button } from '@shared/ui/button';
import { useHeader } from '@shared/hooks/use-header';
import { EventTimelineBannerForm } from '@widgets/event-timeline-banner-form';
import api from '@shared/services/axios';
import { useQuery } from '@tanstack/react-query';

import { uploadImage } from '@shared/services/upload-image';
import dayjs from 'dayjs';
import { transformEventData } from '@page/banners/create-event-timeliene-banner/ui/create-event-timeliene-banner-component';
import { Routes } from '@app/providers/router/route.config';

const { useForm } = Form;

export const EditEventTimelineBanner: FC = () => {
  const [form] = useForm();
  const { setTitle, messageApi, setTitleHandleBack, setHandleBack } = useHeader();
  const navigate = useNavigate();
  const { bannerId } = useParams<{ bannerId: string }>();

  const handleBack = () => navigate(-1);

  const handleSave = async () => {
    try {
      const values = await form.validateFields();

      const payload = transformEventData(values);
      // @ts-ignore
      payload.Id = bannerId;
      const { data } = await api.post('/MallEvent/Edit', payload);

      const topFile = values.mallEventTopImage as File | undefined;
      const mainFile = values.mallEventMainImage as File | undefined;

      if (mainFile) {
        await uploadImage({
          file: mainFile,
          entityId: data?.Data?.Id,
          entityType: 15,
          orderPosition: 0,
        });
      }

      if (topFile) {
        await uploadImage({
          file: topFile,
          entityId: data?.Data?.Id,
          entityType: 15,
          orderPosition: 1,
        });
      }

      if (!data.HasError) {
        messageApi.success(data.Message);
        handleBack();
      }
    } catch (err) {
      console.log('Validation failed:', err);
    }
  };

  const { data } = useQuery({
    queryKey: ['edit-banner', bannerId],
    queryFn: async () => {
      const { data } = await api.post('/MallEvent/Event', { Id: bannerId });
      return data.Data;
    },
    enabled: !!bannerId,
  });

  // ---------- ЗАПРОСЫ КАРТИНОК (blob) ----------

  const { data: mainImageBlob } = useQuery({
    queryKey: ['mall-event-main-image', bannerId],
    queryFn: async () => {
      const res = await api.get(`/Images/MallEventMainImage/${bannerId}`, {
        responseType: 'blob',
      });
      return res.data as Blob;
    },
    enabled: !!bannerId,
  });

  const { data: topImageBlob } = useQuery({
    queryKey: ['mall-event-top-image', bannerId],
    queryFn: async () => {
      const res = await api.get(`/Images/MallEventTopImage/${bannerId}`, {
        responseType: 'blob',
      });
      return res.data as Blob;
    },
    enabled: !!bannerId,
  });

  // кладём File в форму, форму НЕ меняем
  useEffect(() => {
    if (mainImageBlob) {
      const file = new File([mainImageBlob], `mall-event-main-${bannerId}.jpg`, {
        type: mainImageBlob.type || 'image/jpeg',
      });
      form.setFieldValue('mallEventMainImage', file);
    }
  }, [mainImageBlob, bannerId, form]);

  useEffect(() => {
    if (topImageBlob) {
      const file = new File([topImageBlob], `mall-event-top-${bannerId}.jpg`, {
        type: topImageBlob.type || 'image/jpeg',
      });
      form.setFieldValue('mallEventTopImage', file);
    }
  }, [topImageBlob, bannerId, form]);

  // ---------- i18n маппинг ----------

  const initialByLang = useMemo(() => {
    if (!data) return undefined;
    return {
      English: {
        title: data.Title?.en ?? '',
        shortDescription: data.ShortDescription?.en ?? '',
        description: data.Description?.en ?? '',
        buttonText: data.ButtonText?.en ?? '',
        location: data.Location?.en ?? '',
      },
      Armenia: {
        title: data.Title?.am ?? '',
        shortDescription: data.ShortDescription?.am ?? '',
        description: data.Description?.am ?? '',
        buttonText: data.ButtonText?.am ?? '',
        location: data.Location?.am ?? '',
      },
    } as const;
  }, [data]);

  useEffect(() => {
    setTitle('Edit');
    setTitleHandleBack('Banners');
    setHandleBack(() => () => navigate(Routes.BANNERS));
  }, [setTitle, setTitleHandleBack, setHandleBack, navigate]);

  useEffect(() => {
    if (!data) return;

    form.setFieldsValue({
      state: Number(data.State) ?? 0,
      phone: data.PhoneNumber ?? undefined,
      isTop: Boolean(data.IsTopEvent),
      isButtonActive: Boolean(data.IsButtonActive),
      buttonRedirectUrl: data.ButtonRedirectUrl ?? '',
      startDate: data?.StartDate ? dayjs(data?.StartDate) : undefined,
      endDate: data?.EndDate ? dayjs(data?.EndDate) : undefined,
      startTime: data.StartTime?.en ?? undefined,
      endTime: data.EndTime?.en ?? undefined,
      contentByLang: initialByLang,
      giftPromotionId: data.GiftPromotionId ?? '',
      isLotterScanButtonVisiable: data.IsLotterScanButtonVisiable ?? false,
      isLotterChecksHistoryButtonVisiable: data.IsLotterChecksHistoryButtonVisiable ?? false,
    });
  }, [data, form, initialByLang]);

  return (
    <Flex vertical gap="small" style={{ height: '100%', width: '100%' }}>
      <Flex
        justify="flex-end"
        gap="small"
        style={{ position: 'sticky', top: 0, zIndex: 1, paddingBlock: 8 }}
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
        <EventTimelineBannerForm form={form} initialByLang={initialByLang} />
      </div>
    </Flex>
  );
};
