import { FC, useEffect, useState } from 'react';
import {
  Button,
  Checkbox,
  DatePicker,
  Flex,
  Form,
  FormInstance,
  Input,
  Segmented,
  Select,
  UploadProps,
} from 'antd';
import type { RuleObject } from 'antd/es/form';
import Dragger from 'antd/es/upload/Dragger';
import { InboxOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import api from '@shared/services/axios';

const { Item } = Form;

type Lang = 'English' | 'Armenia';
type Fields = {
  title: string;
  shortDescription: string;
  description: string;
  buttonText: string;
  location: string;
};

type Props = {
  form: FormInstance;
  initialByLang?: Record<Lang, Fields>;
};

export const EventTimelineBannerForm: FC<Props> = ({ form, initialByLang }) => {
  const [lang, setLang] = useState<Lang>('English');

  const [byLang, setByLang] = useState<Record<Lang, Fields>>({
    English: { title: '', shortDescription: '', description: '', buttonText: '', location: '' },
    Armenia: { title: '', shortDescription: '', description: '', buttonText: '', location: '' },
  });

  // Принять данные «снаружи» при открытии/обновлении
  useEffect(() => {
    if (initialByLang) {
      setByLang(initialByLang);
      form.setFieldValue('contentByLang', initialByLang);
    }
  }, [initialByLang, form]);

  const handleI18n = (field: keyof Fields, value: string) => {
    setByLang((prev) => {
      const next = { ...prev, [lang]: { ...prev[lang], [field]: value } };
      form.setFieldValue('contentByLang', next);
      return next;
    });
  };

  const [imgTab, setImgTab] = useState<'top' | 'main'>('top');
  const [topImg, setTopImg] = useState<File | null>(null);
  const [mainImg, setMainImg] = useState<File | null>(null);

  const commonUpload: Partial<UploadProps> = {
    showUploadList: false,
    multiple: false,
    accept: 'image/*',
  };

  const topProps: UploadProps = {
    ...commonUpload,
    beforeUpload: (file) => {
      setTopImg(file);
      form.setFieldValue('mallEventTopImage', file);
      return false;
    },
  };

  const mainProps: UploadProps = {
    ...commonUpload,
    beforeUpload: (file) => {
      setMainImg(file);
      form.setFieldValue('mallEventMainImage', file);
      return false;
    },
  };

  const validateContentByLang = async (_: RuleObject, value: any) => {
    const val = value ?? form.getFieldValue('contentByLang');

    const langs: Lang[] = ['English', 'Armenia'];
    const fields: (keyof Fields)[] = ['title', 'location'];

    for (const l of langs) {
      for (const f of fields) {
        const v = val?.[l]?.[f];
        if (!v || String(v).trim() === '') {
          return Promise.reject(
            new Error(
              'Fill in all text fields (Title, Short Description, Description, Button Text, Location) на двух языках',
            ),
          );
        }
      }
    }

    return Promise.resolve();
  };

  const { data: promotionData } = useQuery({
    queryKey: ['promotion-setup'],
    queryFn: async () => {
      const { data } = await api.post('/GiftPromotion/GetPromotionOverview', {
        Paging: { PageNumber: 0, ItemCount: 1000 },
      });
      return data.Data;
    },
  });

  // @ts-ignore
  const options = promotionData?.Items?.map(({ Id, PromotionsName }) => ({
    label: PromotionsName,
    value: Id,
  }));

  return (
    <Flex style={{ width: '100%', height: '100vh' }}>
      <Form form={form} layout="vertical" style={{ width: '100%' }}>
        <Item
          name="contentByLang"
          style={{ display: 'none' }}
          rules={[{ validator: validateContentByLang }]}
        >
          <Input type="hidden" />
        </Item>

        <Flex gap="small" align="start" style={{ width: '100%' }}>
          {/* LEFT */}
          <Flex vertical gap={8} style={{ width: '100%' }}>
            <Flex vertical style={{ background: '#fff', borderRadius: 12, padding: 16 }}>
              <Flex gap="small">
                <Item
                  label="State"
                  name="state"
                  style={{ width: '100%' }}
                  rules={[{ required: true, message: 'Select status' }]}
                >
                  <Select
                    size="large"
                    placeholder="Select"
                    options={[
                      { value: 2, label: 'Draft' },
                      { value: 1, label: 'Published' },
                    ]}
                  />
                </Item>

                <Item
                  label="Phone Number"
                  name="phone"
                  style={{ width: '100%' }}
                  rules={[{ required: true }]}
                >
                  <Input size="large" />
                </Item>
              </Flex>

              <Flex gap={12}>
                <Item name="isTop" valuePropName="checked" style={{ width: '100%' }}>
                  <Checkbox>Is Top</Checkbox>
                </Item>
                <Item name="isButtonActive" valuePropName="checked" style={{ width: '100%' }}>
                  <Checkbox>Is Button Active</Checkbox>
                </Item>
              </Flex>

              <Item label="Button Redirect URL" name="buttonRedirectUrl">
                <Input size="large" />
              </Item>

              <Flex gap={12}>
                <Item name="startDate" style={{ width: '100%' }} rules={[{ required: true }]}>
                  <DatePicker placeholder="Start date" size="large" style={{ width: '100%' }} />
                </Item>
                <Item name="endDate" style={{ width: '100%' }} rules={[{ required: true }]}>
                  <DatePicker placeholder="End date" size="large" style={{ width: '100%' }} />
                </Item>
              </Flex>
              <Flex gap={12}>
                <Item
                  name="isLotterScanButtonVisiable"
                  valuePropName="checked"
                  style={{ width: '100%' }}
                >
                  <Checkbox>is Lotter Scan Button Visiable</Checkbox>
                </Item>
                <Item
                  name="isLotterChecksHistoryButtonVisiable"
                  valuePropName="checked"
                  style={{ width: '100%' }}
                >
                  <Checkbox>is Lotter ChecksHistory Button Visiable</Checkbox>
                </Item>
              </Flex>
              <Item
                label="Promotion Name"
                name="giftPromotionId"
                style={{ width: '100%' }}
                rules={[{ required: true, message: 'Select status' }]}
              >
                <Select size="large" placeholder="Select" options={options} />
              </Item>
            </Flex>

            {/* Images */}
            <Flex
              vertical
              style={{
                background: '#fff',
                borderRadius: 12,
                padding: 16,
                height: '100%',
                width: '100%',
              }}
            >
              <Flex gap={8} style={{ marginBottom: 8, width: '100%', height: '100%' }}>
                <Button
                  type={imgTab === 'top' ? 'primary' : 'default'}
                  onClick={() => setImgTab('top')}
                  style={{
                    background: imgTab === 'top' ? '#e65896' : '#f3f4f6',
                    color: imgTab === 'top' ? '#fff' : '#000',
                    border: 'none',
                  }}
                >
                  Mall Event Top Image
                </Button>
                <Button
                  type={imgTab === 'main' ? 'primary' : 'default'}
                  onClick={() => setImgTab('main')}
                  style={{
                    background: imgTab === 'main' ? '#e65896' : '#f3f4f6',
                    color: imgTab === 'main' ? '#fff' : '#000',
                    border: 'none',
                  }}
                >
                  Mall Event Main Image
                </Button>
              </Flex>

              <Item shouldUpdate noStyle>
                {() => (
                  <div>
                    {imgTab === 'top' ? (
                      <Item name="mallEventTopImage" valuePropName="file">
                        {topImg ? (
                          <div style={{ position: 'relative' }}>
                            <img
                              src={URL.createObjectURL(topImg)}
                              alt="Top"
                              style={{ width: '100%' }}
                            />
                            <Button
                              type="text"
                              danger
                              style={{ position: 'absolute', top: 8, right: 8 }}
                              onClick={() => {
                                setTopImg(null);
                                form.setFieldValue('mallEventTopImage', null);
                              }}
                            >
                              Remove
                            </Button>
                          </div>
                        ) : (
                          <Dragger {...topProps}>
                            <p className="ant-upload-drag-icon">
                              <InboxOutlined />
                            </p>
                            <p className="ant-upload-text">
                              Click or drag file to this area to upload
                            </p>
                          </Dragger>
                        )}
                      </Item>
                    ) : (
                      <Item name="mallEventMainImage" valuePropName="file">
                        {mainImg ? (
                          <div style={{ position: 'relative' }}>
                            <img
                              src={URL.createObjectURL(mainImg)}
                              alt="Main"
                              style={{ width: '100%' }}
                            />
                            <Button
                              type="text"
                              danger
                              style={{ position: 'absolute', top: 8, right: 8 }}
                              onClick={() => {
                                setMainImg(null);
                                form.setFieldValue('mallEventMainImage', null);
                              }}
                            >
                              Remove
                            </Button>
                          </div>
                        ) : (
                          <Dragger {...mainProps}>
                            <p className="ant-upload-drag-icon">
                              <InboxOutlined />
                            </p>
                            <p className="ant-upload-text">
                              Click or drag file to this area to upload
                            </p>
                          </Dragger>
                        )}
                      </Item>
                    )}
                  </div>
                )}
              </Item>
            </Flex>
          </Flex>

          {/* RIGHT */}
          <Flex vertical gap={8} style={{ width: '100%' }}>
            <Flex vertical style={{ background: '#fff', borderRadius: 12, padding: 16 }}>
              <Segmented
                value={lang}
                onChange={(v) => setLang(v as Lang)}
                size="large"
                options={['English', 'Armenia']}
                style={{ marginBottom: 8 }}
              />

              <Flex gap={12}>
                <Item
                  label="Start Time"
                  name="startTime"
                  style={{ width: '100%' }}
                  rules={[{ required: true }]}
                >
                  <Input size="large" style={{ width: '100%' }} />
                </Item>
                <Item
                  label="End Time"
                  name="endTime"
                  style={{ width: '100%' }}
                  rules={[{ required: true }]}
                >
                  <Input size="large" style={{ width: '100%' }} />
                </Item>
              </Flex>

              <Item label="Button Text" rules={[{ required: true }]}>
                <Input
                  size="large"
                  value={byLang[lang].buttonText}
                  onChange={(e) => handleI18n('buttonText', e.target.value)}
                />
              </Item>

              <Item label="Title" rules={[{ required: true }]}>
                <Input
                  size="large"
                  value={byLang[lang].title}
                  onChange={(e) => handleI18n('title', e.target.value)}
                />
              </Item>

              <Item label="Short Description" rules={[{ required: true }]}>
                <Input
                  size="large"
                  value={byLang[lang].shortDescription}
                  onChange={(e) => handleI18n('shortDescription', e.target.value)}
                />
              </Item>

              <Item label="Description" rules={[{ required: true }]}>
                <Input.TextArea
                  placeholder="Description"
                  autoSize={{ minRows: 6, maxRows: 10 }}
                  value={byLang[lang].description}
                  onChange={(e) => handleI18n('description', e.target.value)}
                />
              </Item>

              <Item label="Location" rules={[{ required: true }]}>
                <Input
                  size="large"
                  value={byLang[lang].location}
                  onChange={(e) => handleI18n('location', e.target.value)}
                />
              </Item>
            </Flex>
          </Flex>
        </Flex>
      </Form>
    </Flex>
  );
};
