import { FC, useEffect, useMemo, useState } from 'react';
import { InboxOutlined } from '@ant-design/icons';
import { Drawer } from '@shared/ui/drawer';
import { Form, Input, Typography, Upload, UploadFile, Select, Flex } from 'antd';
import { Button } from '@shared/ui/button';
import api from '@shared/services/axios';
import { uploadImage } from '@shared/services/upload-image';

const { Title } = Typography;
const { Dragger } = Upload;

type FilterValues = {
  shopCategory?: string;
  orderId?: string | number;
  state?: '1' | '0'; // 1=Active, 0=Inactive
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
  onSubmit?: (values: FilterValues) => void | Promise<void>;
  loading?: boolean;
  initialValues?: Partial<FilterValues>;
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

export const FilterShopDrawer: FC<FilterShopDrawerProps> = ({ open, onClose, initialValues }) => {
  const [form] = Form.useForm<FilterValues>();
  const [categories, setCategories] = useState([]);
  const img = Form.useWatch(['uploads', 'image'], form) as UploadFile[] | undefined;
  const imgSrc = useMemo(() => fileSrc(img?.[0]), [img]);

  const getCategories = async () => {
    const { data } = await api.post('Shop/GetShopCategories');
    // @ts-ignore
    setCategories(data.Data.map(({ Id, Title }) => ({ value: Id, label: Title.en })));
  };

  const handleSave = async () => {
    const v = await form.validateFields();
    const { data } = await api.post('Shop/CreateShopFilter', {
      Name: {
        Am: v.translations?.am?.name,
        En: v.translations?.en?.name,
      },
      ShopCategoryId: v.shopCategory,
      OrderId: v.orderId,
    });
    const dataImage = await uploadImage({
      // @ts-ignore
      file: v.uploads?.image[0].originFileObj as File,
      entityId: data?.Data?.Id,
      entityType: 15,
      orderPosition: 0,
    });

    if (dataImage.Message === 'Image Updated Successfully.') {
      onClose();
    }
  };

  useEffect(() => {
    getCategories();
  }, []);

  return (
    <Drawer open={open} onClose={onClose} title="Create Filter">
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          translations: { en: {}, am: {} },
          uploads: { image: [] },
          state: '1',
          ...initialValues,
        }}
      >
        {/* Shop Category */}
        <Form.Item name="shopCategory" label="Shop Category" rules={[{ required: true }]}>
          <Select
            size="large"
            placeholder="Type here"
            options={categories}
            showSearch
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
      </Form>
      <Flex justify="flex-end">
        <Button title="save" htmlType="submit" onClick={handleSave} />
      </Flex>
    </Drawer>
  );
};
