import { FC, useEffect, useState } from 'react';
import {
  Button,
  Checkbox,
  Flex,
  Form,
  FormInstance,
  Input,
  Segmented,
  Select,
  Typography,
  UploadProps,
} from 'antd';

import Dragger from 'antd/es/upload/Dragger';
import { InboxOutlined } from '@ant-design/icons';

const { Item } = Form;
const { Title } = Typography;

interface OnboardingFromPorps {
  form: FormInstance;
}

type Fields = {
  name: string;
  title: string;
  description: string;
};

const options = ['English', 'Armenia'] as const;
type Lang = (typeof options)[number];

const ApplicationTypes = {
  1: 'Home Page',
  2: 'Information',
  3: 'KinoPark WebSite',
  4: 'Shop Banner',
  5: 'Store Landing',
} as const;

// опции для Select: value — число, label — текст
const typeOptions = Object.entries(ApplicationTypes).map(([value, label]) => ({
  value: Number(value),
  label,
}));

export const ApplicationBannersForm: FC<OnboardingFromPorps> = ({ form }) => {
  const [buttonLang, setButtonLang] = useState<Lang>('English');
  const [lang, setLang] = useState<Lang>('English');
  const initialContent = form.getFieldValue('contentByLang') || null;
  const initialTexts = form.getFieldValue('buttonTexts') || null;

  const [values, setValues] = useState<Record<Lang, Fields>>({
    English: { name: '', title: '', description: '' },
    Armenia: { name: '', title: '', description: '' },
  });

  const [texts, setTexts] = useState<Record<Lang, string>>({
    English: '',
    Armenia: '',
  });

  useEffect(() => {
    if (initialContent && initialTexts) {
      setValues(initialContent);
      setTexts(initialTexts);
    }
  }, [initialTexts, initialContent, form]);

  const handleTextChange = (value: string) => {
    setTexts((prev) => {
      const updated = { ...prev, [buttonLang]: value };
      form.setFieldValue('buttonTexts', updated);
      return updated;
    });
  };

  const handleChange = (field: keyof Fields, value: string) => {
    setValues((prev) => {
      const updated = {
        ...prev,
        [lang]: {
          ...prev[lang],
          [field]: value,
        },
      };
      form.setFieldValue('contentByLang', updated);
      return updated;
    });
  };

  const [bannerImageFile, setBannerImageFile] = useState<File | null>(null);
  const [bannerShopSignFile, setBannerShopSignFile] = useState<File | null>(null);

  const bannerImageProps: UploadProps = {
    beforeUpload(file) {
      setBannerImageFile(file);
      form.setFieldValue('bannerImage', file); // кладём в форму
      return false; // предотвращаем автозагрузку
    },
    showUploadList: false,
  };

  const bannerShopSignProps: UploadProps = {
    beforeUpload(file) {
      setBannerShopSignFile(file);
      form.setFieldValue('bannerShopSign', file);
      return false;
    },
    showUploadList: false,
  };

  return (
    <Flex vertical style={{ width: '100%', height: '100vh' }}>
      <Form layout="vertical" style={{ width: '100%' }} form={form}>
        <Item name="buttonTexts" style={{ display: 'none' }}>
          <Input type="hidden" />
        </Item>
        <Item name="contentByLang" style={{ display: 'none' }}>
          <Input type="hidden" />
        </Item>
        <Flex justify="space-between" gap="small">
          {/* Левая колонка */}
          <Flex
            vertical
            style={{
              width: '100%',
              backgroundColor: '#FFFF',
              borderRadius: '8px',
              padding: '16px',
            }}
          >
            <Flex gap="small" align="center">
              <Item label="Type" name="type" style={{ width: '100%' }} rules={[{ required: true }]}>
                <Select
                  size="large"
                  placeholder="Select"
                  options={typeOptions}
                  optionFilterProp="label"
                  showSearch
                />
              </Item>
              <Flex
                style={{
                  border: '1px solid #d9d9d9',
                  borderRadius: '8px',
                  padding: '5px',
                  height: '40px',
                  display: 'flex',
                  alignItems: 'center',
                  marginTop: '22px',
                  width: '100%',
                }}
              >
                <Item name="availableUseBonus" valuePropName="checked" noStyle>
                  <Checkbox>Available use bonus</Checkbox>
                </Item>
              </Flex>
            </Flex>
            <Flex gap="small">
              <Item label="Order ID" name="orderId" style={{ width: '100%' }}>
                <Input size="large" />
              </Item>
              <Item label="State" name="state" style={{ width: '100%' }}>
                <Input size="large" />
              </Item>
            </Flex>
            <Item label="Phone number" name="phone">
              <Input size="large" />
            </Item>
            <Item label="Redirect Url" name="redirectUrl">
              <Input size="large" placeholder="Video Link" />
            </Item>
          </Flex>

          {/* Правая колонка */}
          <Flex
            vertical
            style={{
              width: '100%',
              backgroundColor: '#FFFF',
              borderRadius: '8px',
              padding: '16px',
              overflow: 'hidden',
            }}
          >
            <Title level={5}>Banner Image</Title>
            <Item name="bannerImage">
              {bannerImageFile ? (
                <div style={{ position: 'relative' }}>
                  <img
                    src={URL.createObjectURL(bannerImageFile)}
                    alt="Banner"
                    style={{ width: '100%', borderRadius: 8, objectFit: 'cover' }}
                  />
                  <Button
                    type="text"
                    danger
                    style={{ position: 'absolute', top: 8, right: 8 }}
                    onClick={() => {
                      setBannerImageFile(null);
                      form.setFieldValue('bannerImage', null);
                    }}
                  >
                    Remove
                  </Button>
                </div>
              ) : (
                <Dragger {...bannerImageProps}>
                  <p className="ant-upload-drag-icon">
                    <InboxOutlined />
                  </p>
                  <p className="ant-upload-text">Click or drag file to this area to upload</p>
                </Dragger>
              )}
            </Item>

            <Title level={5}>Banner Shop Sign</Title>
            <Item name="bannerShopSign">
              {bannerShopSignFile ? (
                <div style={{ position: 'relative' }}>
                  <img
                    src={URL.createObjectURL(bannerShopSignFile)}
                    alt="Shop Sign"
                    style={{ width: '100%', borderRadius: 8, objectFit: 'cover' }}
                  />
                  <Button
                    type="text"
                    danger
                    style={{ position: 'absolute', top: 8, right: 8 }}
                    onClick={() => {
                      setBannerShopSignFile(null);
                      form.setFieldValue('bannerShopSign', null);
                    }}
                  >
                    Remove
                  </Button>
                </div>
              ) : (
                <Dragger {...bannerShopSignProps}>
                  <p className="ant-upload-drag-icon">
                    <InboxOutlined />
                  </p>
                  <p className="ant-upload-text">Click or drag file to this area to upload</p>
                </Dragger>
              )}
            </Item>
          </Flex>
        </Flex>

        <Flex justify="space-between" gap="small" style={{ marginTop: '8px' }}>
          {/* Buttons */}
          <Flex
            vertical
            gap="small"
            style={{
              width: '100%',
              backgroundColor: '#FFFF',
              borderRadius: '8px',
              padding: '16px',
            }}
          >
            <Title level={5}>Buttons</Title>
            <Item label="URL" name="buttonUrl">
              <Input size="large" />
            </Item>
            <Item name="buttonIsAvailable" valuePropName="checked" noStyle>
              <Checkbox>Is Available</Checkbox>
            </Item>

            <Segmented
              size="large"
              value={buttonLang}
              onChange={(v) => setButtonLang(v as Lang)}
              options={options as unknown as string[]}
              className="buttonLang-segmented"
            />

            <Typography.Text className="field-label">Text</Typography.Text>
            <Input.TextArea
              placeholder="Type here"
              autoSize={{ minRows: 4, maxRows: 6 }}
              value={texts[buttonLang]}
              onChange={(e) => handleTextChange(e.target.value)}
              className="big-textarea"
            />
          </Flex>

          {/* Мультиязычный контент */}
          <Flex
            vertical
            gap="small"
            style={{
              width: '100%',
              backgroundColor: '#FFFF',
              borderRadius: '8px',
              padding: '16px',
            }}
          >
            <Segmented
              value={lang}
              size="large"
              onChange={(v) => setLang(v as Lang)}
              options={options as unknown as string[]}
              className="lang-segmented"
            />

            <Typography.Text className="field-label">Name</Typography.Text>
            <Input
              placeholder="Type here"
              value={values[lang].name}
              onChange={(e) => handleChange('name', e.target.value)}
              className="rounded-input"
              size="large"
            />

            <Typography.Text className="field-label">Title</Typography.Text>
            <Input
              placeholder="Type here"
              value={values[lang].title}
              onChange={(e) => handleChange('title', e.target.value)}
              className="rounded-input"
              size="large"
            />

            <Typography.Text className="field-label">Description</Typography.Text>
            <Input.TextArea
              placeholder="Type"
              value={values[lang].description}
              onChange={(e) => handleChange('description', e.target.value)}
              autoSize={{ minRows: 4, maxRows: 5 }}
              className="rounded-input"
            />
          </Flex>
        </Flex>
      </Form>
    </Flex>
  );
};
