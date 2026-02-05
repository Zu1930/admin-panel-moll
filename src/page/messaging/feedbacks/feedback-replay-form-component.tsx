import { FC, useEffect } from 'react';
import {
  Card,
  Col,
  Row,
  Form,
  Input,
  Button,
  Flex,
  message,
  Typography,
  Divider,
  Space,
} from 'antd';

import { useMutation, useQuery } from '@tanstack/react-query';

import dayjs from 'dayjs';
import api from '@shared/services/axios';
import { useHeader } from '@shared/hooks/use-header';
import { useNavigate, useParams } from 'react-router';
import { FORMATEDDATE } from '@shared/config/formated';

const { Title } = Typography;

/* =================== Types =================== */

type SendPayload = {
  DeviceIds: string[];
  Title: { en: string; am: string };
  Message: { en: string; am: string };
};

/* =================== API =================== */

// Запрос детали фидбэка
const fetchFeedback = async (id: string) => {
  const { data } = await api.post('/Feedback/GetFeedbackById', {
    Id: id,
  });
  return data.Data;
};

// Отправка нотификации
const sendNotification = async (payload: SendPayload) => {
  await api.post(`/notification/SendNotificationSpecific`, payload);
};

export const FeedbackReplyCard: FC = () => {
  console.log(1);

  const [form] = Form.useForm();
  const { feedbackId } = useParams();
  const { setTitle, setTitleHandleBack, setHandleBack } = useHeader();
  const navigate = useNavigate();

  useEffect(() => {
    setTitle('Replay');
    setTitleHandleBack('Feedbacks');
    setHandleBack(() => () => navigate(-1));
  }, [setTitle, setTitleHandleBack, setHandleBack]);

  const { data, isLoading } = useQuery({
    queryKey: ['feedback', feedbackId],
    queryFn: () => fetchFeedback(feedbackId!),
  });

  const { mutateAsync, isPending } = useMutation({
    mutationFn: (payload: SendPayload) => sendNotification(payload),
    onSuccess: () => message.success('Notification sent'),
    onError: (e: any) => message.error(e?.message ?? 'Failed to send'),
  });

  const onFinish = async (values: any) => {
    if (!data) return;

    const payload: SendPayload = {
      DeviceIds: [data.DeviceId],
      Title: { en: values.enTitle?.trim() ?? '', am: values.amTitle?.trim() ?? '' },
      Message: { en: values.enMsg?.trim() ?? '', am: values.amMsg?.trim() ?? '' },
    };
    console.log(payload, 'payload');
    if (!payload.DeviceIds.length) {
      message.warning('No device ids to send');
      return;
    }

    await mutateAsync(payload);
    form.resetFields(['enTitle', 'enMsg', 'amTitle', 'amMsg']);
  };

  return (
    <Flex vertical>
      <Flex justify="space-between" align="center" style={{ marginBottom: 16, marginTop: 16 }}>
        <Space>
          <Button onClick={() => navigate(-1)} danger ghost>
            Discard
          </Button>
          <Button type="primary" onClick={() => form.submit()} loading={isPending}>
            Reply
          </Button>
        </Space>
      </Flex>

      <Row gutter={16}>
        {/* Left column — readonly user data */}
        <Col xs={24} md={12}>
          <Card size="small" styles={{ body: { padding: 16 } }}>
            <Row gutter={12}>
              <Col span={12}>
                <Form layout="vertical">
                  <Form.Item label="User Name">
                    <Input value={data?.User} readOnly />
                  </Form.Item>
                </Form>
              </Col>
              <Col span={12}>
                <Form layout="vertical">
                  <Form.Item label="User phone number">
                    <Input value={data?.UserPhoneNumber} readOnly />
                  </Form.Item>
                </Form>
              </Col>

              <Col span={24}>
                <Form layout="vertical">
                  <Form.Item label="Title">
                    <Input value={data?.Title} readOnly />
                  </Form.Item>
                </Form>
              </Col>

              <Col span={24}>
                <Form layout="vertical">
                  <Form.Item label="Message">
                    <Input.TextArea value={data?.Message} readOnly autoSize={{ minRows: 3 }} />
                  </Form.Item>
                </Form>
              </Col>

              <Col span={12}>
                <Form layout="vertical">
                  <Form.Item label="User ID">
                    <Input value={data?.UserId} readOnly />
                  </Form.Item>
                </Form>
              </Col>
              <Col span={12}>
                <Form layout="vertical">
                  <Form.Item label="Device ID">
                    <Input value={data?.DeviceId} readOnly />
                  </Form.Item>
                </Form>
              </Col>

              <Col span={12}>
                <Form layout="vertical">
                  <Form.Item label="State">
                    <Input value={data?.State} readOnly />
                  </Form.Item>
                </Form>
              </Col>
              <Col span={12}>
                <Form layout="vertical">
                  <Form.Item label="ID">
                    <Input value={data?.Id} readOnly />
                  </Form.Item>
                </Form>
              </Col>

              <Col span={12}>
                <Form layout="vertical">
                  <Form.Item label="Created Date">
                    <Input
                      value={data ? dayjs(data.CreatedDate).format(FORMATEDDATE.DATE) : ''}
                      readOnly
                    />
                  </Form.Item>
                </Form>
              </Col>
              <Col span={12}>
                <Form layout="vertical">
                  <Form.Item label="Response Date">
                    <Input
                      value={
                        data?.ResponseDate ? dayjs(data.ResponseDate).format(FORMATEDDATE.DATE) : ''
                      }
                      readOnly
                    />
                  </Form.Item>
                </Form>
              </Col>
            </Row>
          </Card>
        </Col>

        {/* Right column — reply form (EN/AM) */}
        <Col xs={24} md={12}>
          <Form
            form={form}
            layout="vertical"
            onFinish={onFinish}
            disabled={isLoading}
            requiredMark={false}
          >
            <Card size="small" styles={{ body: { padding: 16 } }}>
              <Title level={4} style={{ marginTop: 0 }}>
                English
              </Title>
              <Form.Item
                name="enTitle"
                label="Title"
                rules={[{ required: true, message: 'Required' }]}
              >
                <Input placeholder="Title" />
              </Form.Item>
              <Form.Item
                name="enMsg"
                label="Message"
                rules={[{ required: true, message: 'Required' }]}
              >
                <Input.TextArea placeholder="Description" autoSize={{ minRows: 3 }} />
              </Form.Item>
            </Card>

            <Divider style={{ margin: 12 }} />

            <Card size="small" styles={{ body: { padding: 16 } }}>
              <Title level={4} style={{ marginTop: 0 }}>
                Armenian
              </Title>
              <Form.Item name="amTitle" label="Title">
                <Input placeholder="Title" />
              </Form.Item>
              <Form.Item name="amMsg" label="Message">
                <Input.TextArea placeholder="Description" autoSize={{ minRows: 3 }} />
              </Form.Item>
            </Card>
          </Form>
        </Col>
      </Row>
    </Flex>
  );
};
