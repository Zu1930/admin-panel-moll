import { DragEndEvent, MouseSensor, useSensor } from '@dnd-kit/core';
import { useHeader } from '@shared/hooks/use-header';
import { UploadList } from '@widgets/upload-list';
import { Button, Flex, Form, Input, Select, Typography, UploadFile } from 'antd';
import { UploadChangeParam } from 'antd/es/upload';

import { useEffect, useState } from 'react';
const { Title } = Typography;
const { TextArea } = Input;

export const PromoUsagePanel = () => {
  const { setTitle, setHandleBack, setTitleHandleBack } = useHeader();

  const [fileList, setFileList] = useState<UploadFile<File>[]>([]);
  // @ts-ignore
  const [posterPreview, setPosterPreview] = useState<string>();

  const sensor = useSensor(MouseSensor, {
    activationConstraint: { distance: 8 },
  });

  const handleUploadChange = (info: UploadChangeParam<UploadFile<File>>) => {
    setFileList(info.fileList);
    const latest = info.file;
    if (latest?.originFileObj) {
      setPosterPreview(URL.createObjectURL(latest.originFileObj as File));
    }
    if (info.fileList.length === 0) setPosterPreview(undefined);
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = fileList.findIndex((f) => f.uid === active.id);
    const to = fileList.findIndex((f) => f.uid === over.id);
    if (from < 0 || to < 0) return;
    const next = [...fileList];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setFileList(next);
  };

  useEffect(() => {
    setTitle('Promo Usage Panel');
    setTitleHandleBack('');
    setHandleBack(() => {});
  }, []);

  return (
    <div style={{}}>
      <Flex
        gap={8}
        justify="flex-end"
        style={{
          marginBottom: '16px',
          marginTop: '16px',
        }}
      >
        <Button
          style={{
            border: 'solid 1px #E65896',
            height: '40px',
            borderRadius: '12px',
            color: '#E65896',
          }}
        >
          Cancel
        </Button>
        <Button
          style={{
            height: '40px',
            border: 'solid 1px',
            borderRadius: '12px',
            color: 'white',
            backgroundColor: '#E65896',
          }}
        >
          Save
        </Button>
      </Flex>
      <Flex justify="space-between" gap={8}>
        <Form
          layout="vertical"
          style={{
            width: '100%',
            margin: '0 auto',
            backgroundColor: 'white',
            padding: '12px',
            borderRadius: '12px',
          }}
        >
          <Form.Item label="State">
            <Select placeholder="Select" />
          </Form.Item>

          <Title level={3}>English</Title>
          <Form.Item label="Title">
            <Input placeholder="Video Link" />
          </Form.Item>
          <Form.Item label="Description">
            <TextArea placeholder="Video Link" rows={4} />
          </Form.Item>

          <Title level={3}>Armenia</Title>
          <Form.Item label="Title">
            <Input placeholder="Video Link" />
          </Form.Item>
          <Form.Item label="Description">
            <TextArea placeholder="Video Link" rows={4} />
          </Form.Item>
        </Form>
        <Form
          layout="vertical"
          style={{
            width: '100%',
            margin: '0 auto',
            backgroundColor: 'white',
            padding: 12,
            borderRadius: 12,
          }}
        >
          <Title level={3} style={{ marginTop: 0 }}>
            KinoPark Promo Usage Panel Poster
          </Title>

          <UploadList
            fileList={fileList}
            sensor={sensor}
            onDragEnd={handleDragEnd}
            onChange={handleUploadChange}
          />
        </Form>
      </Flex>
    </div>
  );
};
