import { InboxOutlined } from '@ant-design/icons';
import { Button } from '@shared/ui/button';
import { Drawer } from '@shared/ui/drawer';
import { Flex, Form, Input, Typography, Upload, UploadFile } from 'antd';
import { FC, useMemo } from 'react';

const { TextArea } = Input;
const { Dragger } = Upload;
const { Title } = Typography;

const fileSrc = (f?: UploadFile) =>
  f
    ? (f.url as string | undefined) ||
      (f.thumbUrl as string | undefined) ||
      (f.originFileObj ? URL.createObjectURL(f.originFileObj as File) : undefined)
    : undefined;

interface FilterShopDrawerProps {
  open: boolean;
  onClose: () => void;
}

const PreviewBox: FC<{ src?: string; height?: number; onRemove?: () => void }> = ({
  src,
  height = 160,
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

const normFile = (e: any): UploadFile[] | undefined => e?.fileList;

export const CategoryShopDrawer: FC<FilterShopDrawerProps> = ({ open, onClose }) => {
  const [form] = Form.useForm();

  const img = Form.useWatch(['uploads', 'image'], form) as UploadFile[] | undefined;
  const imgSmall = Form.useWatch(['uploads', 'imageSmall'], form) as UploadFile[] | undefined;
  const imgSrc = useMemo(() => fileSrc(img?.[0]), [img]);
  const imgSmallSrc = useMemo(() => fileSrc(imgSmall?.[0]), [imgSmall]);

  const handleSave = async () => {
    // @ts-ignore
    const v = await form.validateFields();
  };

  return (
    <Drawer open={open} onClose={onClose} title="Create Filter">
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          translations: { am: {}, en: {} },
          uploads: { image: [], imageSmall: [] },
        }}
      >
        <Form.Item name="orderId" label="Order ID">
          <Input size="large" placeholder="Type" />
        </Form.Item>

        <Title level={5} style={{ marginTop: 8 }}>
          Armenia
        </Title>
        <Form.Item name={['translations', 'am', 'description']} label="Description">
          <TextArea placeholder="Type here" autoSize={{ minRows: 4 }} />
        </Form.Item>

        <Title level={5} style={{ marginTop: 8 }}>
          English
        </Title>
        <Form.Item name={['translations', 'en', 'description']} label="Description">
          <TextArea placeholder="Type here" autoSize={{ minRows: 4 }} />
        </Form.Item>

        <Title level={5} style={{ marginTop: 8 }}>
          Shop Category
        </Title>
        <Form.Item
          name={['uploads', 'image']}
          valuePropName="fileList"
          getValueFromEvent={normFile}
          style={{ marginBottom: 16 }}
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

        <Title level={5} style={{ marginTop: 8 }}>
          Shop Category&nbsp; 32 × 32
        </Title>
        <Form.Item
          name={['uploads', 'imageSmall']}
          valuePropName="fileList"
          getValueFromEvent={normFile}
        >
          {imgSmallSrc ? (
            <PreviewBox
              src={imgSmallSrc}
              height={160}
              onRemove={() => form.setFieldValue(['uploads', 'imageSmall'], [])}
            />
          ) : (
            <Dragger
              multiple={false}
              accept="image/*"
              beforeUpload={() => false}
              style={{ height: 160 }}
            >
              <p className="ant-upload-drag-icon">
                <InboxOutlined />
              </p>
              <p>Click or drag file to this area to upload</p>
            </Dragger>
          )}
        </Form.Item>
        <Flex justify="flex-end">
          <Button title="save" htmlType="submit" onClick={handleSave} />
        </Flex>
      </Form>
    </Drawer>
  );
};
