import api from '@shared/services/axios';
import { Routes } from '@app/providers/router/route.config';
import {
  Button,
  Card,
  Checkbox,
  Col,
  Form,
  Input,
  Row,
  Segmented,
  Select,
  Tabs,
  Typography,
  Upload,
  message,
} from 'antd';
import { InboxOutlined } from '@ant-design/icons';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';

const { Title } = Typography;
const { Option } = Select;
const { Dragger } = Upload;

type Lang = 'en' | 'am';
type SectionKey = 'top' | 'middle' | 'last';

type MultiLang = { am: string | null; en: string | null };

// helper: вернуть {am,en} из куска формы
const getML = (obj: any, path: string[], def: MultiLang = { am: null, en: null }): MultiLang => {
  const en = path.reduce((acc: any, k) => acc?.[k], obj?.en);
  const am = path.reduce((acc: any, k) => acc?.[k], obj?.am);
  return { am: am ?? def.am, en: en ?? def.en };
};

export const EditBanners = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();

  // левый языковой блок
  const [langLeft, setLangLeft] = useState<Lang>('en');
  // правая колонка
  const [activeSection, setActiveSection] = useState<SectionKey>('top');
  const [langRight, setLangRight] = useState<Lang>('en');

  useEffect(() => {
    // стартовые значения формы
    form.setFieldsValue({
      common: {
        state: 0,
        isButton: false,
        topVis: false,
        middleVis: false,
        lastVis: false,
        buttonRedirectUrl: '',
      },
      left: {
        en: { title: '', buttonText: '' },
        am: { title: '', buttonText: '' },
      },
      sections: {
        top: {
          linkUrl: '',
          en: { title: '', description: '', linkText: '' },
          am: { title: '', description: '', linkText: '' },
        },
        middle: {
          en: { title: '', firstStepTitle: '', secondStepTitle: '', thirdStepTitle: '' },
          am: { title: '', firstStepTitle: '', secondStepTitle: '', thirdStepTitle: '' },
        },
        last: {
          en: { title: '' },
          am: { title: '' },
        },
      },
    });
  }, []);
  // @ts-ignore
  const sections = useMemo(
    () => [
      { key: 'top', label: 'Top Section' },
      { key: 'middle', label: 'Middle Section' },
      { key: 'last', label: 'Last Section' },
    ],
    [],
  );

  const dragCommon = {
    multiple: false,
    showUploadList: false,
    beforeUpload: () => false, // не аплоадим автоматически
  } as const;

  const handleDiscard = () => navigate(Routes.PROMOTION_BANNERS);

  const handleSave = async () => {
    try {
      const values = await form.validateFields();

      const payload = {
        State: Number(values?.common?.state ?? 0),
        TopSectionVisibility: !!values?.common?.topVis,
        MiddleSectionVisibility: !!values?.common?.middleVis,
        LastSectionVisibility: !!values?.common?.lastVis,

        Title: getML(values?.left, ['title']),

        TopSection: {
          Title: getML(values?.sections?.top, ['title']),
          Description: getML(values?.sections?.top, ['description']),
          HyperlinkText: getML(values?.sections?.top, ['linkText']),
          HyperlinkUrl: values?.sections?.top?.linkUrl ?? null,
        },

        MiddleSection: {
          Title: getML(values?.sections?.middle, ['title']),
          FirstStepTitle: getML(values?.sections?.middle, ['firstStepTitle']),
          SecondStepTitle: getML(values?.sections?.middle, ['secondStepTitle']),
          ThirdStepTitle: getML(values?.sections?.middle, ['thirdStepTitle']),
        },

        ButtonAvailability: !!values?.common?.isButton,
        ButtonText: getML(values?.left, ['buttonText']),
        ButtonRedirectURL: values?.common?.buttonRedirectUrl ?? null,
      };

      await api.post('/KinoParkPromo/CreatePromotionBanner', payload);
      message.success('Promotion banner created');
      navigate(Routes.PROMOTION_BANNERS);
    } catch (e: any) {
      message.error(e?.message ?? 'Save failed');
    }
  };

  return (
    <>
      {/* Actions */}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginBottom: 16 }}>
        <Button onClick={handleDiscard}>Discard</Button>
        <Button type="primary" onClick={handleSave}>
          Save
        </Button>
      </div>

      <Form form={form} layout="vertical">
        <Row gutter={8} wrap>
          {/* LEFT COLUMN */}
          <Col xs={24} lg={12}>
            <Card bodyStyle={{ padding: 16 }}>
              <Row gutter={8}>
                <Col span={12}>
                  <Form.Item label="State" name={['common', 'state']} rules={[{ required: true }]}>
                    <Select placeholder="Select" size="large">
                      <Option value={0}>Inactive</Option>
                      <Option value={1}>Active</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="Order ID" name={['common', 'orderId']}>
                    <Input placeholder="Type here" size="large" />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={8} align="bottom">
                <Col flex="auto">
                  <Form.Item label="Button Redirect URL" name={['common', 'buttonRedirectUrl']}>
                    <Input placeholder="Video Link" size="large" />
                  </Form.Item>
                </Col>
                <Col>
                  <Form.Item
                    name={['common', 'isButton']}
                    valuePropName="checked"
                    style={{
                      marginBottom: 0,
                      border: '1.5px solid #E4E6ED',
                      borderRadius: '8px',
                      padding: '3px',
                    }}
                  >
                    <Checkbox>Button</Checkbox>
                  </Form.Item>
                </Col>
              </Row>

              <div
                style={{
                  display: 'flex',
                  gap: 8,
                  flexWrap: 'wrap',
                }}
              >
                <Form.Item
                  name={['common', 'topVis']}
                  valuePropName="checked"
                  style={{
                    width: '32.5%',
                    marginBottom: 0,
                    border: '1.5px solid #E4E6ED',
                    borderRadius: '8px',
                    padding: '3px',
                  }}
                >
                  <Checkbox>Top Section</Checkbox>
                </Form.Item>
                <Form.Item
                  name={['common', 'middleVis']}
                  valuePropName="checked"
                  style={{
                    marginBottom: 0,
                    width: '32.5%',
                    border: '1.5px solid #E4E6ED',
                    borderRadius: '8px',
                    padding: '3px',
                  }}
                >
                  <Checkbox>Middle Section</Checkbox>
                </Form.Item>
                <Form.Item
                  name={['common', 'lastVis']}
                  valuePropName="checked"
                  style={{
                    marginBottom: 0,
                    width: '32%',
                    border: '1.5px solid #E4E6ED',
                    borderRadius: '8px',
                    padding: '3px',
                  }}
                >
                  <Checkbox>Last Section</Checkbox>
                </Form.Item>
              </div>
            </Card>

            {/* Left language card */}
            <Card style={{ marginTop: 8 }} bodyStyle={{ padding: 16 }}>
              <Segmented
                size="large"
                value={langLeft}
                onChange={(v) => setLangLeft(v as Lang)}
                options={[
                  { label: 'English', value: 'en' },
                  { label: 'Armenian', value: 'am' },
                ]}
                style={{ marginBottom: 16 }}
              />

              <Title level={5} style={{ marginTop: 0, marginBottom: 12 }}>
                {langLeft === 'en' ? 'English' : 'Armenian'}
              </Title>

              <Form.Item label="Title" name={['left', langLeft, 'title']}>
                <Input placeholder="Type here" size="large" />
              </Form.Item>

              <Form.Item label="Button Text" name={['left', langLeft, 'buttonText']}>
                <Input placeholder="Type" size="large" />
              </Form.Item>

              {/* Preview placeholder */}
              <Form.Item label="Preview Image" name={['left', langLeft, 'preview']}>
                <Dragger {...dragCommon}>
                  <p className="ant-upload-drag-icon">
                    <InboxOutlined />
                  </p>
                  <p className="ant-upload-text">Click or drag file to this area to upload</p>
                </Dragger>
              </Form.Item>
            </Card>
          </Col>

          {/* RIGHT COLUMN */}
          <Col xs={24} lg={12}>
            <Card bodyStyle={{ padding: 12 }}>
              <Tabs
                activeKey={activeSection}
                onChange={(k) => setActiveSection(k as SectionKey)}
                items={[
                  { key: 'top', label: 'Top Section' },
                  { key: 'middle', label: 'Middle Section' },
                  { key: 'last', label: 'Last Section' },
                ]}
              />

              <div style={{ padding: 4 }}>
                <Segmented
                  size="large"
                  value={langRight}
                  onChange={(v) => setLangRight(v as Lang)}
                  options={[
                    { label: 'English', value: 'en' },
                    { label: 'Armenian', value: 'am' },
                  ]}
                  style={{ marginBottom: 16 }}
                />

                {/* TOP SECTION */}
                {activeSection === 'top' && (
                  <>
                    <Form.Item label="Title" name={['sections', 'top', langRight, 'title']}>
                      <Input placeholder="Type here" size="large" />
                    </Form.Item>

                    <Form.Item
                      label="Description"
                      name={['sections', 'top', langRight, 'description']}
                    >
                      <Input placeholder="Type" size="large" />
                    </Form.Item>

                    <Row gutter={8}>
                      <Col span={12}>
                        <Form.Item
                          label="Hyper Link Text"
                          name={['sections', 'top', langRight, 'linkText']}
                        >
                          <Input placeholder="Type" size="large" />
                        </Form.Item>
                      </Col>
                      <Col span={12}>
                        <Form.Item label="Hyper Link URL" name={['sections', 'top', 'linkUrl']}>
                          <Input placeholder="Type" size="large" />
                        </Form.Item>
                      </Col>
                    </Row>

                    {/* Top Section Banner (Upload placeholder) */}
                    <Form.Item label="Top Section Banner" name={['sections', 'top', 'banner']}>
                      <Dragger {...dragCommon}>
                        <p className="ant-upload-drag-icon">
                          <InboxOutlined />
                        </p>
                        <p className="ant-upload-text">Click or drag file to this area to upload</p>
                      </Dragger>
                    </Form.Item>
                  </>
                )}

                {/* MIDDLE SECTION */}
                {activeSection === 'middle' && (
                  <>
                    <Form.Item
                      label="Middle Section Title"
                      name={['sections', 'middle', langRight, 'title']}
                    >
                      <Input placeholder="Type here" size="large" />
                    </Form.Item>

                    <Form.Item
                      label="First Step Title"
                      name={['sections', 'middle', langRight, 'firstStepTitle']}
                    >
                      <Input placeholder="Type" size="large" />
                    </Form.Item>

                    <Form.Item
                      label="First Step Icon"
                      name={['sections', 'middle', 'firstStepIcon']}
                    >
                      <Dragger {...dragCommon}>
                        <p className="ant-upload-drag-icon">
                          <InboxOutlined />
                        </p>
                        <p className="ant-upload-text">Click or drag file to this area to upload</p>
                      </Dragger>
                    </Form.Item>

                    <Form.Item
                      label="Second Step Title"
                      name={['sections', 'middle', langRight, 'secondStepTitle']}
                    >
                      <Input placeholder="Type here" size="large" />
                    </Form.Item>

                    <Form.Item
                      label="Second Step Icon"
                      name={['sections', 'middle', 'secondStepIcon']}
                    >
                      <Dragger {...dragCommon}>
                        <p className="ant-upload-drag-icon">
                          <InboxOutlined />
                        </p>
                        <p className="ant-upload-text">Click or drag file to this area to upload</p>
                      </Dragger>
                    </Form.Item>

                    <Form.Item
                      label="Third Step Title"
                      name={['sections', 'middle', langRight, 'thirdStepTitle']}
                    >
                      <Input placeholder="Type here" size="large" />
                    </Form.Item>

                    <Form.Item
                      label="Third Step Icon"
                      name={['sections', 'middle', 'thirdStepIcon']}
                    >
                      <Dragger {...dragCommon}>
                        <p className="ant-upload-drag-icon">
                          <InboxOutlined />
                        </p>
                        <p className="ant-upload-text">Click or drag file to this area to upload</p>
                      </Dragger>
                    </Form.Item>
                  </>
                )}

                {/* LAST SECTION */}
                {activeSection === 'last' && (
                  <>
                    <Form.Item
                      label="Last Section Title"
                      name={['sections', 'last', langRight, 'title']}
                    >
                      <Input placeholder="Type here" size="large" />
                    </Form.Item>

                    <Form.Item label="Last Step Icon" name={['sections', 'last', 'icon']}>
                      <Dragger {...dragCommon}>
                        <p className="ant-upload-drag-icon">
                          <InboxOutlined />
                        </p>
                        <p className="ant-upload-text">Click or drag file to this area to upload</p>
                      </Dragger>
                    </Form.Item>
                  </>
                )}
              </div>
            </Card>
          </Col>
        </Row>
      </Form>
    </>
  );
};
