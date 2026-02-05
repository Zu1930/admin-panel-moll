import { FC, useEffect, useState } from 'react';
import { Flex, Form, Input, Select, Typography, UploadFile, message } from 'antd';
import { useNavigate, useParams } from 'react-router';
import { Button } from '@shared/ui/button';
import { useHeader } from '@shared/hooks/use-header';
import { useQuery } from '@tanstack/react-query';
import api from '@shared/services/axios';

import { MouseSensor, useSensor, DragEndEvent } from '@dnd-kit/core';
import { UploadChangeParam } from 'antd/es/upload';
import { UploadList } from '@widgets/upload-list';
import { Routes } from '@app/providers/router/route.config';

const { Item, useForm } = Form;
const { Title } = Typography;

type BannerDto = {
  Id: string;
  YoutubeUrl: string | null;
  ImageIdsEn?: string[];
  ImageIdsAm?: string[];
};

type ImageDto = {
  Id: string;
  FileName?: string;
  Url: string;
  Size?: number;
  Extension?: string;
};

const toUploadFile = (img: ImageDto): UploadFile => ({
  uid: img.Id,
  name: img.FileName ?? 'image',
  status: 'done',
  url: img.Url?.startsWith('http') ? img.Url : `${import.meta.env.VITE_APP_API}${img.Url}`,
  size: img.Size,
  type: img.Extension ? `image/${img.Extension.replace('.', '')}` : 'image/*',
  response: { id: img.Id },
});

export const EditTerminalBanner: FC = () => {
  const [form] = useForm();
  const navigate = useNavigate();
  const { setTitle, setTitleHandleBack, setHandleBack } = useHeader();
  const { bannerId } = useParams();

  // локальное состояние для файлов (не через valuePropName, чтобы не ловить undefined.map)
  const [fileListEn, setFileListEn] = useState<UploadFile[]>([]);
  const [fileListAm, setFileListAm] = useState<UploadFile[]>([]);

  // dnd-kit sensor
  const sensor = useSensor(MouseSensor, { activationConstraint: { distance: 5 } });
  const onDragEnd = (_: DragEndEvent) => {}; // порядок не важен при 1 файле

  const handleBack = () => navigate(-1);

  // ── Queries ──────────────────────────────────────────────────────────────────
  const { data: banner } = useQuery({
    queryKey: ['edit-banner', bannerId],
    enabled: !!bannerId,
    queryFn: async () => {
      const { data } = await api.post('/TerminalBanners/GetById', { Id: bannerId });
      return data.Data as BannerDto;
    },
  });

  const enId = banner?.ImageIdsEn?.[0];
  const amId = banner?.ImageIdsAm?.[0];

  const { data: enImg } = useQuery({
    queryKey: ['img-en', enId],
    enabled: !!enId,
    queryFn: async () => {
      const { data } = await api.post('/Images/GetImages', { EntityId: enId, EntityType: 38 });
      return data.Data as ImageDto;
    },
  });

  const { data: amImg } = useQuery({
    queryKey: ['img-am', amId],
    enabled: !!amId,
    queryFn: async () => {
      const { data } = await api.get(`/Images/TerminalWelcomeBannerImage/${amId}`);

      return data.Data as ImageDto;
    },
  });

  // ── Effects ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    setTitle('Edit terminal banner');
    setTitleHandleBack('Banners');
    setHandleBack(() => () => navigate(Routes.BANNERS));
  }, []);

  useEffect(() => {
    if (banner) {
      form.setFieldsValue({ youtubeUrl: banner.YoutubeUrl ?? '' });
    }
  }, [banner]);

  useEffect(() => {
    if (enImg) setFileListEn([toUploadFile(enImg)]);
  }, [enImg]);

  useEffect(() => {
    if (amImg) setFileListAm([toUploadFile(amImg)]);
  }, [amImg]);

  // ── Upload handlers ──────────────────────────────────────────────────────────
  const clampToSingle = (info: UploadChangeParam<UploadFile<File>>) => {
    const next = (info.fileList ?? []).slice(-1);
    if (next[0] && next[0].status === 'uploading') next[0].status = 'done';
    return next;
  };

  const onChangeEn = (info: UploadChangeParam<UploadFile<File>>) => {
    setFileListEn(clampToSingle(info));
  };

  const onChangeAm = (info: UploadChangeParam<UploadFile<File>>) => {
    setFileListAm(clampToSingle(info));
  };

  // ── Save ─────────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    const { youtubeUrl, contentType } = await form.validateFields();

    const enExistingId = fileListEn[0]?.response?.id as string | undefined;
    const amExistingId = fileListAm[0]?.response?.id as string | undefined;

    const enNewFile = fileListEn[0]?.originFileObj as File | undefined;
    const amNewFile = fileListAm[0]?.originFileObj as File | undefined;

    // Пример: соберём FormData. Замените на вашу схему аплоада/обновления.
    const fd = new FormData();
    fd.append('Id', bannerId ?? '');
    fd.append('ContentType', contentType ?? '');
    fd.append('YoutubeUrl', youtubeUrl ?? '');

    if (enNewFile) {
      fd.append('ImageEn', enNewFile);
    } else if (enExistingId) {
      fd.append('ImageEnId', enExistingId);
    }

    if (amNewFile) {
      fd.append('ImageAm', amNewFile);
    } else if (amExistingId) {
      fd.append('ImageAmId', amExistingId);
    }

    try {
      await api.post('/TerminalBanners/Update', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      message.success('Saved');
      navigate(-1);
    } catch (e: any) {
      message.error(e?.message ?? 'Save failed');
    }
  };

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <Flex vertical gap="small" style={{ height: '100%', width: '100%' }}>
      <Flex justify="flex-end" gap="small">
        <Button colorType="secondary" title="Cancel" onClick={handleBack} />
        <Button title="Save" onClick={handleSave} />
      </Flex>

      <Flex
        vertical
        style={{
          width: '100%',
          height: '100%',
          background: 'white',
          padding: '16px 12px',
          borderRadius: 12,
        }}
      >
        <Form layout="vertical" style={{ width: '100%', height: '100%' }} form={form}>
          <Flex gap="small" style={{ width: '100%', height: '100%' }}>
            <Flex vertical style={{ width: '100%', height: '100%' }}>
              <Item
                label="Content Type"
                name="contentType"
                rules={[{ required: true, message: 'Select content type' }]}
              >
                <Select
                  placeholder="Select"
                  options={[
                    { label: 'Upload image', value: 'image' },
                    { label: 'Video', value: 'video' },
                  ]}
                  suffixIcon={<span style={{ color: '#999' }}>▾</span>}
                  size="large"
                />
              </Item>

              <Title level={5} style={{ marginTop: 0 }}>
                Terminal banner English
              </Title>
              <UploadList
                fileList={fileListEn}
                sensor={sensor}
                onDragEnd={onDragEnd}
                onChange={onChangeEn}
              />
            </Flex>

            <Flex vertical style={{ width: '100%', height: '100%' }}>
              <Item label="Youtube URL" name="youtubeUrl">
                <Input placeholder="Video Link" size="large" />
              </Item>

              <Title level={5} style={{ marginTop: 0 }}>
                Terminal banner Armenian
              </Title>
              <UploadList
                fileList={fileListAm}
                sensor={sensor}
                onDragEnd={onDragEnd}
                onChange={onChangeAm}
              />
            </Flex>
          </Flex>
        </Form>
      </Flex>
    </Flex>
  );
};
