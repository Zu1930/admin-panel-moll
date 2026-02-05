import { FC, useMemo, useState } from 'react';
import {
  Button,
  Card,
  Checkbox,
  Col,
  Flex,
  Form,
  Input,
  Row,
  Segmented,
  Select,
  Tabs,
  Typography,
  Upload,
} from 'antd';
import { InboxOutlined } from '@ant-design/icons';

const { Title } = Typography;
const { Dragger } = Upload;

type Lang = 'en' | 'am';
type SectionKey = 'top' | 'middle' | 'last';

export const PromotionForm: FC = () => {
  const [form] = Form.useForm();
  const [langLeft, setLangLeft] = useState<Lang>('en');
  const [activeSection, setActiveSection] = useState<SectionKey>('top');
  const [langRight, setLangRight] = useState<Lang>('en');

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
    beforeUpload: () => false, // не грузим сразу
  } as const;

  const handleDiscard = () => {
    form.resetFields();
  };

  const handleSave = async () => {
    const values = await form.validateFields();
    // соберите тело под API здесь
    console.log(values);
  };

  return (
    <>
      <Flex justify="flex-end" gap={8} style={{ marginBottom: 16 }}>
        <Button onClick={handleDiscard}>Discard</Button>
        <Button type="primary" onClick={handleSave}>
          Save
        </Button>
      </Flex>

      <Form form={form} layout="vertical">
        <Row gutter={8} wrap>
          {/* LEFT COLUMN */}
          <Col xs={24} lg={12}>
            <Card bodyStyle={{ padding: 16, gap: 12, display: 'flex', flexDirection: 'column' }}>
              <Row gutter={8}>
                <Col span={12}>
                  <Form.Item label="State" name={['common', 'state']} rules={[{ required: true }]}>
                    <Select
                      placeholder="Select"
                      size="large"
                      options={[
                        { value: 0, label: 'Inactive' },
                        { value: 1, label: 'Active' },
                      ]}
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="Order ID" name={['common', 'orderId']}>
                    <Select placeholder="Select" size="large" />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={8} align="bottom">
                <Col flex="auto">
                  <Form.Item label="Button Redirect URL" name={['common', 'redirectUrl']}>
                    <Input placeholder="Video Link" size="large" />
                  </Form.Item>
                </Col>
                <Col>
                  <Form.Item
                    name={['common', 'isButton']}
                    valuePropName="checked"
                    style={{ marginBottom: 0 }}
                  >
                    <Checkbox>Button</Checkbox>
                  </Form.Item>
                </Col>
              </Row>

              <Flex gap={8} wrap>
                <Form.Item
                  name={['common', 'showTop']}
                  valuePropName="checked"
                  style={{ marginBottom: 0 }}
                >
                  <Checkbox>Top Section</Checkbox>
                </Form.Item>
                <Form.Item
                  name={['common', 'showMiddle']}
                  valuePropName="checked"
                  style={{ marginBottom: 0 }}
                >
                  <Checkbox>Middle Section</Checkbox>
                </Form.Item>
                <Form.Item
                  name={['common', 'showLast']}
                  valuePropName="checked"
                  style={{ marginBottom: 0 }}
                >
                  <Checkbox>Last Section</Checkbox>
                </Form.Item>
              </Flex>
            </Card>

            <Card style={{ marginTop: 8 }} bodyStyle={{ padding: 16 }}>
              <Segmented
                size="large"
                value={langLeft}
                onChange={(v) => setLangLeft(v as Lang)}
                options={[
                  { label: 'English', value: 'en' },
                  { label: 'Armenia', value: 'am' },
                ]}
                style={{ marginBottom: 16 }}
              />

              <Title level={5} style={{ margin: 0, marginBottom: 12 }}>
                {langLeft === 'en' ? 'English' : 'Armenia'}
              </Title>

              <Form.Item label="Title" name={['left', langLeft, 'title']}>
                <Input placeholder="Type here" size="large" />
              </Form.Item>

              <Form.Item label="Button Text" name={['left', langLeft, 'buttonText']}>
                <Input placeholder="Type" size="large" />
              </Form.Item>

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
                items={sections.map((s) => ({ key: s.key, label: s.label }))}
              />
              <div style={{ padding: 4 }}>
                <Segmented
                  size="large"
                  value={langRight}
                  onChange={(v) => setLangRight(v as Lang)}
                  options={[
                    { label: 'English', value: 'en' },
                    { label: 'Armenia', value: 'am' },
                  ]}
                  style={{ marginBottom: 16 }}
                />

                <Form.Item
                  label="Title"
                  name={['sections', activeSection, langRight, 'title']}
                  rules={[{ required: false }]}
                >
                  <Input placeholder="Type here" size="large" />
                </Form.Item>

                <Form.Item
                  label="Description"
                  name={['sections', activeSection, langRight, 'description']}
                >
                  <Input placeholder="Type" size="large" />
                </Form.Item>

                <Row gutter={8}>
                  <Col span={12}>
                    <Form.Item
                      label="Hyper Link Text"
                      name={['sections', activeSection, langRight, 'linkText']}
                    >
                      <Input placeholder="Type" size="large" />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      label="Hyper Link URL"
                      name={['sections', activeSection, langRight, 'linkUrl']}
                    >
                      <Input placeholder="Type" size="large" />
                    </Form.Item>
                  </Col>
                </Row>

                <Form.Item
                  label="Top Section Banner"
                  name={['sections', activeSection, langRight, 'banner']}
                >
                  <Dragger {...dragCommon} style={{ background: '#f7f8fc' }}>
                    <p className="ant-upload-drag-icon">
                      <InboxOutlined />
                    </p>
                    <p className="ant-upload-text">Click or drag file to this area to upload</p>
                  </Dragger>
                </Form.Item>
              </div>
            </Card>
          </Col>
        </Row>
      </Form>
    </>
  );
};
