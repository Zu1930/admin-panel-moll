import { InboxOutlined } from '@ant-design/icons';
import api from '@shared/services/axios';
import { Button } from '@shared/ui/button';
import { Drawer } from '@shared/ui/drawer';
import { useQuery } from '@tanstack/react-query';
import { Col, Flex, Form, Input, Row, Select, Typography, Upload, UploadFile } from 'antd';
import { useEffect, useMemo } from 'react';

const { Dragger } = Upload;
const { Title } = Typography;
const { TextArea } = Input;

/** === Enums (из бэка) === */
const PromotionGiftType = {
  Gift: 0,
  Promocode: 1,
} as const;

const PromotionGiftState = {
  Active: 0,
  Inactive: 1,
  Deleted: 2, // если не нужен при создании — просто уберите из options ниже
} as const;

/** === helpers === */
const normFile = (e: any): UploadFile[] | undefined => e?.fileList;

const getPreviewSrc = (f?: UploadFile) =>
  f
    ? (f.url as string | undefined) ||
      (f.thumbUrl as string | undefined) ||
      (f.originFileObj ? URL.createObjectURL(f.originFileObj as File) : undefined)
    : undefined;

type FormValues = {
  type?: number; // 0/1
  state?: number; // 0/1/2
  giftName?: string;
  translations?: {
    en?: { title?: string; message?: string };
    am?: { title?: string; message?: string };
  };
  uploads?: { image?: UploadFile[] };
};

type Props = {
  open: boolean;
  onClose: () => void;
  onSubmit?: (payload: {
    GiftName: string;
    Type: number;
    State: number;
    Title: { am?: string; en?: string };
    Message: { am?: string; en?: string };
  }) => void | Promise<void>;
  gitId: string;
};

export const GiftTenplateEditDrawer = ({ open, onClose, gitId }: Props) => {
  const [form] = Form.useForm<FormValues>();

  const fileList = Form.useWatch(['uploads', 'image'], form) as UploadFile[] | undefined;
  const preview = useMemo(() => getPreviewSrc(fileList?.[0]), [fileList]);

  const { data } = useQuery({
    queryKey: ['gift-template', gitId],
    queryFn: async () => {
      const { data } = await api.post('/GiftPromotion/GetGiftTemplateById', { Id: gitId });
      return data.Data;
    },
  });

  useEffect(() => {
    if (!data) return;

    form.setFieldsValue({
      type: data.Type, // 0/1
      state: data.State, // 0/1 (или 2 если вернётся Deleted)
      giftName: data.GiftName,
      translations: {
        en: { title: data.Title?.en ?? '', message: data.Message?.en ?? '' },
        am: { title: data.Title?.am ?? '', message: data.Message?.am ?? '' },
      },
      // uploads: { image: [...] } // если придёт картинка — подставь UploadFile со свойством url
    });
  }, [data, form]);

  const handleFinish = async (values: FormValues) => {
    // безопасные доступы к i18n
    const en = values.translations?.en ?? {};
    const am = values.translations?.am ?? {};

    const payload = {
      Id: gitId,
      GiftName: values.giftName ?? '',
      Type: typeof values.type === 'number' ? values.type : PromotionGiftType.Promocode,
      State: typeof values.state === 'number' ? values.state : PromotionGiftState.Active,
      Title: { am: am.title ?? '', en: en.title ?? '' },
      Message: { am: am.message ?? '', en: en.message ?? '' },
    };

    const { data } = await api.post('/GiftPromotion/EditGiftTemplate', payload);
    if (!data.HasError) {
      onClose();
    }
    // загрузка файла (если нужна) — отдельным запросом; здесь не отправляем
  };

  return (
    <Drawer title="Create Gift Template" open={open} onClose={onClose}>
      <Form
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        initialValues={{
          type: PromotionGiftType.Promocode,
          state: PromotionGiftState.Active,
          translations: { en: {}, am: {} },
          uploads: { image: [] },
        }}
      >
        {/* Type (enum -> number) */}
        <Form.Item name="type" label="Type" rules={[{ required: true }]}>
          <Select
            size="large"
            options={[
              { value: PromotionGiftType.Gift, label: 'Gift' },
              { value: PromotionGiftType.Promocode, label: 'Promocode' },
              // если нужен Voucher/GiftCard — добавьте отдельные значения на бэке
            ]}
          />
        </Form.Item>

        {/* Upload with preview badge (не уходит в payload) */}
        <div style={{ position: 'relative' }}>
          {preview && (
            <div
              style={{
                position: 'absolute',
                left: 16,
                top: 36,
                width: 64,
                height: 64,
                borderRadius: '50%',
                overflow: 'hidden',
                boxShadow: '0 8px 18px rgba(0,0,0,0.15)',
                border: '6px solid #e6f4ff',
                zIndex: 2,
              }}
            >
              <img
                src={preview}
                alt="preview"
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            </div>
          )}

          <Form.Item
            name={['uploads', 'image']}
            valuePropName="fileList"
            getValueFromEvent={normFile}
          >
            <Dragger
              multiple={false}
              accept="image/*"
              beforeUpload={() => false}
              style={{ height: 112 }}
            >
              <p className="ant-upload-drag-icon">
                <InboxOutlined />
              </p>
              <p>Click or drag file to this area to upload</p>
            </Dragger>
          </Form.Item>
        </div>

        {/* State (enum -> number) + Gift Name */}
        <Row gutter={12}>
          <Col xs={24} md={12}>
            <Form.Item name="state" label="State" rules={[{ required: true }]}>
              <Select
                size="large"
                options={[
                  { value: PromotionGiftState.Active, label: 'Active' },
                  { value: PromotionGiftState.Inactive, label: 'Inactive' },
                  { value: PromotionGiftState.Deleted, label: 'Deleted' },
                ]}
              />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name="giftName" label="Gift Name" rules={[{ required: true }]}>
              <Input size="large" placeholder="Type Here" />
            </Form.Item>
          </Col>
        </Row>

        {/* English */}
        <Title level={5} style={{ marginTop: 4 }}>
          English
        </Title>
        <Form.Item name={['translations', 'en', 'title']} label="Title">
          <Input size="large" placeholder="Type Here" />
        </Form.Item>
        <Form.Item name={['translations', 'en', 'message']} label="Message">
          <TextArea placeholder="Type Here" autoSize={{ minRows: 4 }} />
        </Form.Item>

        {/* Armenia */}
        <Title level={5} style={{ marginTop: 8 }}>
          Armenia
        </Title>
        <Form.Item name={['translations', 'am', 'title']} label="Title">
          <Input size="large" placeholder="Type Here" />
        </Form.Item>
        <Form.Item name={['translations', 'am', 'message']} label="Message">
          <TextArea placeholder="Type Here" autoSize={{ minRows: 4 }} />
        </Form.Item>

        {/* Footer */}
        <Flex gap="small" justify="flex-end">
          <Button colorType="secondary" title="Cancel" onClick={onClose} />
          <Button title="Save" htmlType="submit" />
        </Flex>
      </Form>
    </Drawer>
  );
};
