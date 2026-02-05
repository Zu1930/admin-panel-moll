import { FC, useEffect, useState } from 'react';
import { Checkbox, Flex, Form, FormInstance, Input, Typography, UploadProps, Button } from 'antd';
import Dragger from 'antd/es/upload/Dragger';
import { InboxOutlined } from '@ant-design/icons';

const { Item } = Form;
const { Title } = Typography;

type I18n = { Am: string; En: string };

interface Props {
  form: FormInstance<any>;
  initialData?: Partial<{
    Name: I18n;
    Description: I18n;
    ServiceId: string;
    IsActive: boolean;
    Point: string;
    ImageUrl: string;
  }>;
}

export const LoyaltyRewardsForm: FC<Props> = ({ form, initialData }) => {
  // i18n локально + синк в форму
  const [name, setName] = useState<I18n>({ Am: '', En: '' });
  const [desc, setDesc] = useState<I18n>({ Am: '', En: '' });
  useEffect(() => void form.setFieldValue('Name', name), [name]);
  useEffect(() => void form.setFieldValue('Description', desc), [desc]);

  // один файл
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const uploadProps: UploadProps = {
    accept: 'image/*',
    multiple: false,
    showUploadList: false,
    beforeUpload: (file) => {
      if (previewUrl?.startsWith('blob:')) URL.revokeObjectURL(previewUrl);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      form.setFieldValue('ImageFile', file); // кладём File в форму
      return false; // отключаем автозагрузку
    },
  };
  const removeImage = () => {
    if (previewUrl?.startsWith('blob:')) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    form.setFieldValue('ImageFile', null);
  };

  // hydrate (edit)
  useEffect(() => {
    if (!initialData) return;
    form.setFieldsValue({
      ServiceId: initialData.ServiceId,
      IsActive: initialData.IsActive,
      Point: initialData.Point,
      ImageFile: null,
      ImageUrl: initialData.ImageUrl ?? null,
    });
    if (initialData.Name) setName(initialData.Name);
    if (initialData.Description) setDesc(initialData.Description);
    if (initialData.ImageUrl) setPreviewUrl(initialData.ImageUrl);
  }, [initialData]);

  return (
    <Flex vertical style={{ width: '100%', height: '100vh' }}>
      <Form layout="vertical" style={{ width: '100%' }} form={form}>
        {/* регистрируем ключи */}
        <Item name="Name" style={{ display: 'none' }}>
          <Input type="hidden" />
        </Item>
        <Item name="Description" style={{ display: 'none' }}>
          <Input type="hidden" />
        </Item>
        <Item name="ImageFile" style={{ display: 'none' }}>
          <Input type="hidden" />
        </Item>
        <Item name="ImageUrl" style={{ display: 'none' }}>
          <Input type="hidden" />
        </Item>

        <Flex justify="space-between" gap="small">
          {/* Settings */}
          <Flex
            vertical
            style={{ width: '100%', background: '#fff', borderRadius: 8, padding: 16 }}
          >
            <Title level={5}>Settings</Title>

            <Item label="Services ID" name="ServiceId" rules={[{ required: true }]}>
              <Input size="large" />
            </Item>

            <Item label="Point" name="Point" rules={[{ required: true }]}>
              <Input size="large" inputMode="numeric" />
            </Item>

            <Flex
              style={{
                border: '1px solid #d9d9d9',
                borderRadius: 8,
                padding: 5,
                height: 40,
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <Item name="IsActive" valuePropName="checked" noStyle>
                <Checkbox>Is Active</Checkbox>
              </Item>
            </Flex>
          </Flex>

          {/* Single image */}
          <Flex
            vertical
            style={{ width: '100%', background: '#fff', borderRadius: 8, padding: 16 }}
          >
            <Title level={5}>Loyalty rewards image</Title>
            <Item label={false}>
              {previewUrl ? (
                <div style={imgWrapper}>
                  <img src={previewUrl} alt="preview" style={imgStyle} />
                  <Button
                    type="text"
                    danger
                    style={{ position: 'absolute', top: 8, right: 8 }}
                    onClick={removeImage}
                  >
                    Remove
                  </Button>
                </div>
              ) : (
                <Dragger {...uploadProps} style={dragStyle}>
                  <p className="ant-upload-drag-icon">
                    <InboxOutlined />
                  </p>
                  <p className="ant-upload-text">Click or drag file to this area to upload</p>
                </Dragger>
              )}
            </Item>
          </Flex>
        </Flex>

        {/* i18n */}
        <Flex justify="space-between" gap="small" style={{ marginTop: 8 }}>
          <Flex
            vertical
            style={{ width: '100%', background: '#fff', borderRadius: 8, padding: 16 }}
          >
            <Title level={5}>Armenian</Title>
            <Item label="Name">
              <Input
                value={name.Am}
                onChange={(e) => setName((s) => ({ ...s, Am: e.target.value }))}
              />
            </Item>
            <Item label="Description">
              <Input.TextArea
                value={desc.Am}
                onChange={(e) => setDesc((s) => ({ ...s, Am: e.target.value }))}
              />
            </Item>
          </Flex>

          <Flex
            vertical
            style={{ width: '100%', background: '#fff', borderRadius: 8, padding: 16 }}
          >
            <Title level={5}>English</Title>
            <Item label="Name">
              <Input
                value={name.En}
                onChange={(e) => setName((s) => ({ ...s, En: e.target.value }))}
              />
            </Item>
            <Item label="Description">
              <Input.TextArea
                value={desc.En}
                onChange={(e) => setDesc((s) => ({ ...s, En: e.target.value }))}
              />
            </Item>
          </Flex>
        </Flex>
      </Form>
    </Flex>
  );
};

// фиксированный контейнер
const dragStyle: React.CSSProperties = {
  width: '100%',
  height: 300,
  background: '#f6f7fb',
  borderRadius: 12,
  border: '1px dashed #e6e8ef',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};
const imgWrapper: React.CSSProperties = {
  position: 'relative',
  width: '100%',
  height: 300,
  background: '#f6f7fb',
  borderRadius: 12,
  border: '1px dashed #e6e8ef',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  overflow: 'hidden',
};
const imgStyle: React.CSSProperties = { maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' };
