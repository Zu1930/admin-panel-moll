import { FC, useEffect, useState } from 'react';
import {
  Form,
  Row,
  Col,
  Select,
  Input,
  Button,
  Card,
  Tabs,
  TimePicker,
  Upload,
  Typography,
} from 'antd';
import type { UploadFile } from 'antd';

import api from '@shared/services/axios';
import { useHeader } from '@shared/hooks/use-header';

const { Dragger } = Upload;
const { TextArea } = Input;
const { Title } = Typography;

type Lang = 'en' | 'am';

type Values = {
  timeFrom?: string; // "HH:mm"
  timeTo?: string;
  fromAmPm?: 'AM' | 'PM';
  toAmPm?: 'AM' | 'PM';
  startWeekday?: number;
  endWeekday?: number;
  url?: string;
  instagram?: string;
  facebook?: string;
  state?: string;
  translations: {
    en: {
      fullName?: string;
      description?: string;
      ratingTitle?: string;
      ratingDescription?: string;
    };
    am: {
      fullName?: string;
      description?: string;
      ratingTitle?: string;
      ratingDescription?: string;
    };
  };
  uploads?: {
    kidImage?: UploadFile[];
    kidMap?: UploadFile[];
  };
  isActive?: boolean;
};

const weekdays = [
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
  { value: 7, label: 'Sun' },
];

export const EditKidInfo: FC = () => {
  const [form] = Form.useForm<Values>();
  const [activeLang, setActiveLang] = useState<Lang>('en');
  const [uploadTab, setUploadTab] = useState<'image' | 'map'>('image');
  // @ts-ignore
  const { setTitle, messageApi, setTitleHandleBack, setHandleBack } = useHeader();

  const initialValues: Values = {
    fromAmPm: 'AM',
    toAmPm: 'AM',
    translations: { en: {}, am: {} },
    uploads: { kidImage: [], kidMap: [] },
    isActive: true,
  };
  const onFinish = async (values: Values) => {
    // безопасные доступы к i18n-полям
    const am = values.translations?.am ?? {};
    const en = values.translations?.en ?? {};

    // если timeFrom/timeTo — строки "HH:mm", оставляем как есть
    // если могут прийти dayjs/Date — приведи тут к "HH:mm"
    const to24 = (t?: string, ap?: 'AM' | 'PM') => {
      if (!t) return undefined;
      const m = /^(\d{1,2}):(\d{2})$/.exec(t);
      if (!m) return t; // допустим произвольный текст
      const h = Number(m[1]);
      const mm = m[2];
      const hh = (h % 12) + (ap === 'PM' ? 12 : 0);
      return `${String(hh).padStart(2, '0')}:${mm}`;
    };

    const payload = {
      Id: '5e9479813fadac15b0ad737b', // пробрось реальный id откуда нужно
      FullName: {
        am: am.fullName ?? '',
        en: en.fullName ?? '',
      },
      State: values.state ?? 'Active',
      Description: {
        am: am.description ?? '',
        en: en.description ?? '',
      },
      StartWorkTime: to24(values.timeFrom, values.fromAmPm),
      EndWorkTime: to24(values.timeTo, values.toAmPm),
      StartWorkWeekday: values.startWeekday ?? undefined,
      EndWorkWeekday: values.endWeekday ?? undefined,

      // IDs картинок. Если их получаешь из отдельного аплоада — подставь сюда результат.
      ImageIds: [],

      CustomImageRatingsTitle: {
        am: am.ratingTitle ?? '',
        en: en.ratingTitle ?? '',
      },
      CustomImageRatingsDescription: {
        am: am.ratingDescription ?? '',
        en: en.ratingDescription ?? '',
      },
      CustomImageRatings: [],

      URL: values.url ?? '',
      FacebookURL: values.facebook ?? '',
      InstagramURL: values.instagram ?? '',
    };
    // @ts-ignore
    const { data } = await api.post('/Kid/EditKidInfo', payload);
  };

  useEffect(() => {
    setTitle('Edit kid info');
    setTitleHandleBack('');
    setHandleBack(() => {});
  }, []);

  return (
    <Form form={form} layout="vertical" initialValues={initialValues} onFinish={onFinish}>
      <Row justify="end" style={{ marginBottom: '16px', marginTop: '16px' }}>
        <Col>
          <Button type="primary" htmlType="submit" size="large" shape="round">
            Save
          </Button>
        </Col>
      </Row>

      <Row gutter={16}>
        {/* Левая колонка */}
        <Col xs={24} lg={12}>
          <Card styles={{ body: { padding: 16 } }}>
            <Row gutter={12} align="middle">
              <Col span={12}>
                <Title level={5} style={{ marginBottom: 8 }}>
                  From
                </Title>
                <Row gutter={8} align="middle">
                  <Col flex="auto">
                    <Form.Item name="timeFrom" style={{ marginBottom: 0 }}>
                      <TimePicker
                        format="HH:mm"
                        size="small"
                        style={{ width: '100%' }}
                        allowClear
                      />
                    </Form.Item>
                  </Col>
                  <Col>
                    <Form.Item name="fromAmPm" style={{ marginBottom: 0 }}>
                      <Select
                        size="small"
                        options={[{ value: 'AM' }, { value: 'PM' }]}
                        style={{ width: 80 }}
                      />
                    </Form.Item>
                  </Col>
                </Row>
              </Col>

              <Col span={12}>
                <Title level={5} style={{ marginBottom: 8 }}>
                  To
                </Title>
                <Row gutter={8} align="middle">
                  <Col flex="auto">
                    <Form.Item name="timeTo" style={{ marginBottom: 0 }}>
                      <TimePicker
                        format="HH:mm"
                        size="small"
                        style={{ width: '100%' }}
                        allowClear
                      />
                    </Form.Item>
                  </Col>
                  <Col>
                    <Form.Item name="toAmPm" style={{ marginBottom: 0 }}>
                      <Select
                        size="small"
                        options={[{ value: 'AM' }, { value: 'PM' }]}
                        style={{ width: 80 }}
                      />
                    </Form.Item>
                  </Col>
                </Row>
              </Col>
            </Row>

            <Row gutter={12} style={{ marginTop: 12 }}>
              <Col span={12}>
                <Form.Item name="startWeekday" label="Start work weekday">
                  <Select options={weekdays} placeholder="Select" size="large" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="endWeekday" label="End work weekday">
                  <Select options={weekdays} placeholder="Select" size="large" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={12}>
              <Col span={12}>
                <Form.Item name="url" label="URL">
                  <Input placeholder="Type here" size="large" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="state" label="State">
                  <Select placeholder="Select" size="large" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={12}>
              <Col span={12}>
                <Form.Item name="instagram" label="Instagram URL">
                  <Input placeholder="Instagram URL" size="large" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="facebook" label="Facebook URL">
                  <Input placeholder="Facebook URL" size="large" />
                </Form.Item>
              </Col>
            </Row>
          </Card>

          {/* Uploads */}
          <Card styles={{ body: { padding: 16 } }} style={{ marginTop: 16 }}>
            <Tabs
              activeKey={uploadTab}
              onChange={(k) => setUploadTab(k as 'image' | 'map')}
              items={[
                { key: 'image', label: 'Kid Image' },
                { key: 'map', label: 'Kid Location Map' },
              ]}
            />
            {uploadTab === 'image' ? (
              <Form.Item
                name={['uploads', 'kidImage']}
                valuePropName="fileList"
                getValueFromEvent={(e) => e?.fileList}
              >
                <Dragger multiple accept="image/*" style={{ height: 220 }}>
                  <p className="ant-upload-text">Click or drag file to this area to upload</p>
                </Dragger>
              </Form.Item>
            ) : (
              <Form.Item
                name={['uploads', 'kidMap']}
                valuePropName="fileList"
                getValueFromEvent={(e) => e?.fileList}
              >
                <Dragger accept=".png,.jpg,.jpeg,.pdf" style={{ height: 220 }}>
                  <p className="ant-upload-text">Upload map / scheme</p>
                </Dragger>
              </Form.Item>
            )}
          </Card>
        </Col>

        {/* Правая колонка */}
        <Col xs={24} lg={12}>
          <Card styles={{ body: { padding: 16 } }}>
            <Tabs
              activeKey={activeLang}
              onChange={(k) => setActiveLang(k as Lang)}
              destroyInactiveTabPane={false} // вкладки не уничтожаются
              items={[
                {
                  key: 'en',
                  label: 'English',
                  forceRender: true, // гарантируем монтаж полей
                  children: (
                    <>
                      <Form.Item name={['translations', 'en', 'fullName']} label="Full Name">
                        <Input size="large" placeholder="Full Name" />
                      </Form.Item>
                      <Form.Item name={['translations', 'en', 'description']} label="Description">
                        <TextArea placeholder="Description" autoSize={{ minRows: 5 }} />
                      </Form.Item>
                      <Form.Item
                        name={['translations', 'en', 'ratingTitle']}
                        label="Custom Image Rating Title"
                      >
                        <Input size="large" placeholder="Description" />
                      </Form.Item>
                      <Form.Item
                        name={['translations', 'en', 'ratingDescription']}
                        label="Custom Image Rating Description"
                      >
                        <Input size="large" placeholder="Description" />
                      </Form.Item>
                    </>
                  ),
                },
                {
                  key: 'am',
                  label: 'Armenia',
                  forceRender: true,
                  children: (
                    <>
                      <Form.Item name={['translations', 'am', 'fullName']} label="Full Name">
                        <Input size="large" placeholder="Full Name" />
                      </Form.Item>
                      <Form.Item name={['translations', 'am', 'description']} label="Description">
                        <TextArea placeholder="Description" autoSize={{ minRows: 5 }} />
                      </Form.Item>
                      <Form.Item
                        name={['translations', 'am', 'ratingTitle']}
                        label="Custom Image Rating Title"
                      >
                        <Input size="large" placeholder="Description" />
                      </Form.Item>
                      <Form.Item
                        name={['translations', 'am', 'ratingDescription']}
                        label="Custom Image Rating Description"
                      >
                        <Input size="large" placeholder="Description" />
                      </Form.Item>
                    </>
                  ),
                },
              ]}
            />
          </Card>
        </Col>
      </Row>
    </Form>
  );
};
