import { FC, useEffect, useMemo, useState } from 'react';
import { InboxOutlined } from '@ant-design/icons';
import { Drawer } from '@shared/ui/drawer';
import {
  Form,
  Input,
  Typography,
  Upload,
  UploadFile,
  Select,
  Flex,
  message,
  Button as AntButton,
} from 'antd';
import { Button } from '@shared/ui/button';
import api from '@shared/services/axios';
import { uploadImage } from '@shared/services/upload-image';
import { useQuery } from '@tanstack/react-query';

const { Title } = Typography;
const { Dragger } = Upload;

type FilterValues = {
  shopCategory?: string;
  orderId?: string | number;
  state?: '1' | '0'; // 1=Active, 0=Inactive (для UI)
  translations?: {
    en?: { name?: string };
    am?: { name?: string };
  };
  uploads?: {
    image?: UploadFile[]; // Shop Filter image
  };
};

interface FilterShopDrawerProps {
  open: boolean;
  onClose: () => void;
  filterId: string;
}

const normFile = (e: any): UploadFile[] | undefined => e?.fileList;

const fileSrc = (f?: UploadFile) =>
  f
    ? (f.url as string | undefined) ||
      (f.thumbUrl as string | undefined) ||
      (f.originFileObj ? URL.createObjectURL(f.originFileObj as File) : undefined)
    : undefined;

const PreviewBox: FC<{ src?: string; height?: number; onRemove?: () => void }> = ({
  src,
  height = 180,
  onRemove,
}) => {
  if (!src) return null;
  return (
    <div
      style={{
        height,
        width: '100%',
        border: '1px dashed #d9d9d9',
        borderRadius: 12,
        background: '#f7f7f8',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <img
        src={src}
        alt="preview"
        style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', display: 'block' }}
      />
      <a onClick={onRemove} style={{ position: 'absolute', top: 8, right: 12 }}>
        Remove
      </a>
    </div>
  );
};

// TODO: замени на свой реальный эндпоинт получения файла по Id
const getImageUrlById = (id?: string | null) => (id ? `/files/${id}` : undefined);

export const FilterShopEditDrawer: FC<FilterShopDrawerProps> = ({ open, onClose, filterId }) => {
  const [form] = Form.useForm<FilterValues>();
  const [categories, setCategories] = useState<{ value: string; label: string }[]>([]);
  const [saving, setSaving] = useState(false);

  // --- данные фильтра
  const { data: queryData, isLoading } = useQuery({
    queryKey: ['filter-shop', filterId],
    queryFn: async () => {
      const res = await api.post('/Shop/GetShopFilterById', { Id: filterId });
      return res.data?.Data as {
        Id: string;
        Name?: { am?: string; en?: string };
        ShopCategoryId?: string;
        OrderId?: number;
        State?: 'Active' | 'Inactive';
        ImageId?: string;
      };
    },
    enabled: !!filterId,
  });

  // --- категории
  useEffect(() => {
    (async () => {
      const res = await api.post('Shop/GetShopCategories');
      const opts =
        res.data?.Data?.map((x: any) => ({
          value: x.Id as string,
          label: x.Title?.en as string,
        })) ?? [];
      setCategories(opts);
    })();
  }, []);

  // --- префилл формы
  useEffect(() => {
    if (!queryData) return;

    const state = queryData.State === 'Active' ? '1' : '0';
    const url = getImageUrlById(queryData.ImageId);

    const uploadList: UploadFile[] = url
      ? [
          {
            uid: queryData.ImageId!,
            name: queryData.ImageId!,
            status: 'done',
            url,
          } as UploadFile,
        ]
      : [];

    form.setFieldsValue({
      shopCategory: queryData.ShopCategoryId ?? undefined,
      orderId: queryData.OrderId ?? '',
      state,
      translations: {
        en: { name: queryData.Name?.en ?? '' },
        am: { name: queryData.Name?.am ?? '' },
      },
      uploads: { image: uploadList },
    });
  }, [queryData, form]);

  const img = Form.useWatch(['uploads', 'image'], form) as UploadFile[] | undefined;
  const imgSrc = useMemo(() => fileSrc(img?.[0]), [img]);

  // --- submit
  const handleSave = async () => {
    try {
      setSaving(true);
      const v = await form.validateFields();

      // 1) создать/обновить фильтр
      const res = await api.post('Shop/CreateShopFilter', {
        Name: { Am: v.translations?.am?.name ?? '', En: v.translations?.en?.name ?? '' },
        ShopCategoryId: v.shopCategory ?? '',
        OrderId: v.orderId ?? '',
        State: v.state === '1' ? 'Active' : 'Inactive',
        Id: queryData?.Id, // если API поддерживает upsert по Id
      });

      const createdId = res?.data?.Data?.Id ?? queryData?.Id;

      // 2) залить изображение только если выбран новый файл
      const uf = v.uploads?.image?.[0];
      const file = uf?.originFileObj as File | undefined;

      if (file && createdId) {
        await uploadImage({
          file,
          entityId: createdId,
          entityType: 15,
          orderPosition: 0,
        });
      }

      message.success('Filter saved');
      onClose();
      form.resetFields();
    } catch (e: any) {
      console.error(e);
      message.error(e?.message || 'Failed to save filter');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Drawer open={open} onClose={onClose} title="Create Filter">
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          translations: { en: {}, am: {} },
          uploads: { image: [] },
          state: '1',
        }}
      >
        {/* Shop Category */}
        <Form.Item name="shopCategory" label="Shop Category" rules={[{ required: true }]}>
          <Select
            size="large"
            placeholder="Type here"
            options={categories}
            showSearch
            loading={isLoading && !queryData}
            optionFilterProp="label"
          />
        </Form.Item>

        {/* Order ID */}
        <Form.Item name="orderId" label="Order ID">
          <Input size="large" placeholder="Type here" />
        </Form.Item>

        {/* State */}
        <Form.Item name="state" label="State">
          <Select
            size="large"
            placeholder="Type here"
            options={[
              { value: '1', label: 'Active' },
              { value: '0', label: 'Inactive' },
            ]}
          />
        </Form.Item>

        {/* English */}
        <Title level={5} style={{ marginTop: 8 }}>
          English
        </Title>
        <Form.Item name={['translations', 'en', 'name']} label="Name">
          <Input size="large" placeholder="Type here" />
        </Form.Item>

        {/* Armenia */}
        <Title level={5} style={{ marginTop: 8 }}>
          Armenia
        </Title>
        <Form.Item name={['translations', 'am', 'name']} label="Name">
          <Input size="large" placeholder="Type here" />
        </Form.Item>

        {/* Shop Filter upload */}
        <Title level={5} style={{ marginTop: 8 }}>
          Shop Filter
        </Title>
        <Form.Item
          name={['uploads', 'image']}
          valuePropName="fileList"
          getValueFromEvent={normFile}
        >
          {imgSrc ? (
            <PreviewBox
              src={imgSrc}
              height={180}
              onRemove={() => form.setFieldValue(['uploads', 'image'], [])}
            />
          ) : (
            <Dragger
              multiple={false}
              accept="image/*"
              beforeUpload={() => false}
              style={{ height: 180 }}
            >
              <p className="ant-upload-drag-icon">
                <InboxOutlined />
              </p>
              <p>Click or drag file to this area to upload</p>
            </Dragger>
          )}
        </Form.Item>

        <Flex justify="flex-end" gap={8}>
          <AntButton onClick={onClose}>Cancel</AntButton>
          <Button title="Save" onClick={handleSave} loading={saving} />
        </Flex>
      </Form>
    </Drawer>
  );
};
