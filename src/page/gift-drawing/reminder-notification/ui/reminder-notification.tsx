// /* ---- Стили (можно кинуть в .css/.less-module, или в глобальные) ---- */
import { FC, useEffect } from 'react';
import { Form, Row, Col, Select, Input, Checkbox, Card, Flex } from 'antd';
import { Button } from '@shared/ui/button';
import api from '@shared/services/axios';
import { useHeader } from '@shared/hooks/use-header';

type LocaleKey = 'en' | 'am';

type FormValues = {
  type?: string; // если нужно бэку — оставил, в payload сейчас не идёт
  frequency?: number; // 0/1/2
  isActive?: boolean;
  isForGift?: boolean; // если захочешь сделать чекбокс
  translations: Record<LocaleKey, { title?: string; message?: string }>;
};

const typeOptions = [
  { label: 'Reminder for gift', value: true },
  { label: 'Email', value: false },
];

// частота как числа под бэк
const frequencyOptions = [
  { label: 'Once', value: 0 },
  { label: 'Daily', value: 1 },
  { label: 'Weekly', value: 2 },
];

export const ReminderNotification: FC = () => {
  const { setTitle, setTitleHandleBack, setHandleBack } = useHeader();
  const [form] = Form.useForm<FormValues>();

  const initialValues: FormValues = {
    isActive: false,
    frequency: 0, // Once по умолчанию
    translations: {
      en: { title: '', message: '' },
      am: { title: '', message: '' },
    },
  };

  const onSubmit = async (values: FormValues) => {
    const en = values.translations?.en ?? {};
    const am = values.translations?.am ?? {};

    const payload = {
      Title: {
        am: am.title ?? '',
        en: en.title ?? '',
      },
      Message: {
        am: am.message ?? '',
        en: en.message ?? '',
      },
      Frequency: values.type ? 1 : 3,
      IsForGift: values.type,
      IsActive: !!values.isActive,
    };
    // @ts-ignore
    const { data } = await api.post(
      '/GiftPromotion/CreateGiftPromotionReminderNotificationConfiguration',
      payload,
    );
    // await api.post('/Reminder/CreateOrUpdate', payload)
  };

  useEffect(() => {
    setTitle('Reminder Notification');
    setTitleHandleBack('');
    setHandleBack(() => {});
  }, []);

  return (
    <div style={{ height: '100%', overflow: 'auto', marginTop: '16px' }}>
      <Form
        form={form}
        layout="vertical"
        initialValues={initialValues}
        onFinish={onSubmit}
        style={{ maxWidth: 1200, margin: '0 auto' }}
      >
        <Flex justify="flex-end" style={{ marginBottom: 12 }} gap={8}>
          <Button title="Save" htmlType="submit" />
        </Flex>

        {/* Верхняя панель */}
        <Card styles={{ body: { padding: 16 } }}>
          <Row gutter={16}>
            <Col xs={24} md={10}>
              <Form.Item name="type" label="Type" rules={[{ required: true }]}>
                <Select size="large" placeholder="Select type" options={typeOptions} />
              </Form.Item>
            </Col>

            <Col xs={24} md={10}>
              <Form.Item name="frequency" label="Frequency" rules={[{ required: true }]}>
                <Select size="large" placeholder="Select frequency" options={frequencyOptions} />
              </Form.Item>
            </Col>

            <Col xs={24} md={4}>
              <Form.Item name="isActive" label=" " valuePropName="checked">
                <Checkbox
                  style={{ border: '1px solid #D1D5E3', padding: '8px', borderRadius: '8px' }}
                >
                  Is Active
                </Checkbox>
              </Form.Item>
            </Col>
          </Row>
        </Card>

        {/* English */}
        <Card title="English" styles={{ body: { padding: 16 } }} style={{ marginTop: 12 }}>
          <Form.Item
            name={['translations', 'en', 'title']}
            label="Title"
            rules={[{ required: true }]}
          >
            <Input size="large" placeholder="Type here" />
          </Form.Item>

          <Form.Item
            name={['translations', 'en', 'message']}
            label="Message"
            rules={[{ required: true }]}
          >
            <Input.TextArea autoSize={{ minRows: 3 }} placeholder="Type here" />
          </Form.Item>
        </Card>

        {/* Armenia */}
        <Card title="Armenia" styles={{ body: { padding: 16 } }} style={{ marginTop: 12 }}>
          <Form.Item
            name={['translations', 'am', 'title']}
            label="Title"
            rules={[{ required: true }]}
          >
            <Input size="large" placeholder="Type here" />
          </Form.Item>

          <Form.Item
            name={['translations', 'am', 'message']}
            label="Message"
            rules={[{ required: true }]}
          >
            <Input.TextArea autoSize={{ minRows: 3 }} placeholder="Type here" />
          </Form.Item>
        </Card>
      </Form>
    </div>
  );
};
