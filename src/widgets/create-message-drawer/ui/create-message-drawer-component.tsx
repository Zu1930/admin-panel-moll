import { Button } from '@shared/ui/button';
import { Drawer } from '@shared/ui/drawer';
import { Flex, Form, Input, Typography } from 'antd';
import { FC } from 'react';
import { useMutation } from '@tanstack/react-query';
import api from '@shared/services/axios';
import { useHeader } from '@shared/hooks/use-header';

const { Item } = Form;
const { TextArea } = Input;
const { Title } = Typography;

interface CreateMessageDrawerProps {
  open: boolean;
  onClose: () => void;
  userId: string;
}

type FormValues = {
  am: { title: string; message: string };
  en: { title: string; message: string };
};

const buildPayload = (v: FormValues, userId: string) => ({
  UserIds: [userId],
  Title: {
    am: v.am.title,
    en: v.en.title,
  },
  Message: {
    am: v.am.message,
    en: v.en.message,
  },
});

export const CreateMessageDrawer: FC<CreateMessageDrawerProps> = ({ open, onClose, userId }) => {
  const [form] = Form.useForm<FormValues>();

  const { messageApi } = useHeader();

  const { mutate, isPending } = useMutation({
    mutationFn: async (values: FormValues) => {
      const payload = buildPayload(values, userId);
      const { data } = await api.post('notification/SendNotificationSpecificByUserId', payload);

      if (data.HasError) {
        messageApi.error(data.Message);
      }

      if (!data.HasError) {
        messageApi.success(data.Message || 'Message sent');
        form.resetFields();
        onClose();
      }
      return data;
    },
  });

  const onFinish = (values: FormValues) => mutate(values);

  return (
    <Drawer
      title="Create Message"
      open={open}
      onClose={onClose}
      // @ts-ignore
      footer={
        <Flex gap="small" justify="flex-end">
          <Button title="Cancel" onClick={onClose} colorType="secondary" />
          <Button title="Send message" loading={isPending} onClick={() => form.submit()} />
        </Flex>
      }
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        initialValues={{
          am: { title: '', message: '' },
          en: { title: '', message: '' },
        }}
      >
        <Flex vertical gap="middle">
          <Flex vertical>
            <Title level={3}>Armenian</Title>
            <Item
              name={['am', 'title']}
              label="Title"
              rules={[{ required: true, message: 'Введите заголовок на армянском' }]}
            >
              <Input size="large" placeholder="Title" />
            </Item>
            <Item
              name={['am', 'message']}
              label="Message"
              rules={[{ required: true, message: 'Введите текст на армянском' }]}
            >
              <TextArea rows={6} placeholder="Description" />
            </Item>
          </Flex>

          <Flex vertical>
            <Title level={3}>English</Title>
            <Item
              name={['en', 'title']}
              label="Title"
              rules={[{ required: true, message: 'Enter English title' }]}
            >
              <Input size="large" placeholder="Title" />
            </Item>
            <Item
              name={['en', 'message']}
              label="Message"
              rules={[{ required: true, message: 'Enter English text' }]}
            >
              <TextArea rows={6} placeholder="Description" />
            </Item>
          </Flex>
        </Flex>
      </Form>
    </Drawer>
  );
};
