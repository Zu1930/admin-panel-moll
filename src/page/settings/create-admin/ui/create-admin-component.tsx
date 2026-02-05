import { PlusOutlined } from '@ant-design/icons';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Flex, Form, GetProp, Input, Select, Typography, Upload, UploadProps } from 'antd';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';

import api from '@shared/services/axios';
import { Button } from '@shared/ui/button';
import { createAdmin } from '@entities/admin/api/admin-api';

import styles from './create-admin.module.css';
import { Admin } from '@entities/admin/api/admin-api-types';
import { useHeader } from '@shared/hooks/use-header';
import { Routes } from '@app/providers/router/route.config';

const { Item } = Form;
const { Title } = Typography;
const { Option } = Select;

type FileType = Parameters<GetProp<UploadProps, 'beforeUpload'>>[0];

const getBase64 = (img: FileType, callback: (url: string) => void) => {
  const reader = new FileReader();
  reader.addEventListener('load', () => callback(reader.result as string));
  reader.readAsDataURL(img);
};

// простые валидаторы
const phoneRule = {
  pattern: /^\+?\d{7,15}$/,
  message: 'Enter valid phone (7–15 digits, optional +)',
};
const emailRule = { type: 'email' as const, message: 'Enter valid email' };

export const CreateAdmin = () => {
  const [form] = Form.useForm<Admin & { avatar?: boolean; shop?: string; roles?: string }>();
  const { messageApi, setTitle, setTitleHandleBack, setHandleBack } = useHeader();
  const [imageUrl, setImageUrl] = useState<string>('');
  const [isSelectedShop, setIsSelectedShop] = useState(true); // true = shop disabled
  const [file, setFile] = useState<File | null>(null);

  const navigate = useNavigate();

  const { data } = useQuery({
    queryKey: ['role-items'],
    queryFn: async () => {
      const { data } = await api.post('/Administrator/GetAdministratorRole');
      return data.Data;
    },
  });

  const { data: shopData } = useQuery({
    queryKey: ['shop-items'],
    queryFn: async () => {
      const { data } = await api.post('/Administrator/GetPartnersShortInfo');
      return data.Data;
    },
  });

  const beforeUpload = (file: FileType) => {
    const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png';
    if (!isJpgOrPng) messageApi.error('You can only upload JPG/PNG file!');
    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isLt2M) messageApi.error('Image must smaller than 2MB!');
    return isJpgOrPng && isLt2M;
  };

  const mutation = useMutation({
    mutationFn: createAdmin,
    onSuccess: () => {
      messageApi.success('Admin created successfully!');
      navigate(-1);
    },
    onError: (data) => {
      // @ts-ignore
      messageApi.error(data?.Message);
    },
  });

  const handleCreate = async () => {
    const values = await form.validateFields();

    if (file) {
      const payload: Admin = {
        name: values.name!,
        lastName: values.lastName!,
        firstName: values.firstName!,
        email: values.email!,
        phone: values.phone!,
        password: values.password!,
        Type: 2,
        // @ts-ignore
        roles: [values.roles!],
        file,
      };
      mutation.mutate(payload);
    }
  };

  const handleBack = () => navigate(-1);

  const handleSelectShop = (_: string, opt: any): void => {
    const isPartner = opt.children.toLowerCase() === 'partner';
    setIsSelectedShop(!isPartner);
    if (!isPartner) form.setFieldsValue({ shop: undefined });
  };

  useEffect(() => {
    setTitle('Create Admin');
    setTitleHandleBack('All Administrators');
    setHandleBack(() => () => navigate(Routes.ADMINISTRATORS));
  }, []);

  const uploadButton = (
    <button style={{ border: 0, background: 'none' }} type="button">
      <PlusOutlined />
      <div style={{ marginTop: 8 }}>Upload</div>
    </button>
  );

  return (
    <Flex style={{ width: '100%' }} vertical gap="small">
      <Flex gap="small" justify="flex-end" style={{ marginBottom: '16px' }}>
        <Button title="Cancle" colorType="secondary" onClick={handleBack} />
        <Button title="Create" onClick={handleCreate} loading={mutation.isPending} />
      </Flex>

      <Form
        layout="vertical"
        style={{ width: '100%' }}
        form={form}
        requiredMark // показывает * для полей с required
      >
        <Flex gap="small" justify="space-between">
          <Flex
            vertical
            style={{ width: '100%', background: 'white', borderRadius: 8, padding: 12 }}
          >
            <Title level={3}>Image</Title>

            {/* скрытое поле для валидации аватара */}
            <Item
              name="avatar"
              rules={[
                {
                  validator: () =>
                    file ? Promise.resolve() : Promise.reject(new Error('Avatar is required')),
                },
              ]}
              style={{ display: 'none' }}
            >
              <Input />
            </Item>

            <Upload
              name="avatar"
              listType="picture-card"
              className={styles.upload}
              showUploadList={false}
              beforeUpload={(f) => {
                const isValid = beforeUpload(f);
                if (isValid) {
                  setFile(f as File);
                  getBase64(f, (url) => setImageUrl(url));
                  // помечаем скрытое поле валидным
                  form.setFieldsValue({ avatar: true });
                }
                return false; // не загружаем автоматически
              }}
            >
              {imageUrl ? (
                <img src={imageUrl} alt="avatar" style={{ width: '100%' }} />
              ) : (
                uploadButton
              )}
            </Upload>

            <Item
              name="firstName"
              label="First name"
              rules={[{ required: true, message: 'Required' }]}
            >
              <Input size="large" placeholder="Write here" />
            </Item>
            <Item
              name="lastName"
              label="Last name"
              rules={[{ required: true, message: 'Required' }]}
            >
              <Input size="large" placeholder="Write here" />
            </Item>
            <Item
              name="email"
              label="Email address"
              rules={[{ required: true, message: 'Required' }, emailRule]}
            >
              <Input size="large" placeholder="Write here" />
            </Item>
            <Item
              name="phone"
              label="Phone number"
              rules={[{ required: true, message: 'Required' }, phoneRule]}
            >
              <Input size="large" placeholder="1234567890" />
            </Item>
          </Flex>

          <Flex vertical gap="small" style={{ width: '100%' }}>
            <Flex
              vertical
              style={{ width: '100%', background: 'white', borderRadius: 8, padding: 12 }}
            >
              <Item name="name" label="User name" rules={[{ required: true, message: 'Required' }]}>
                <Input size="large" placeholder="Write here" />
              </Item>
              <Item
                name="password"
                label="Password"
                rules={[
                  { required: true, message: 'Required' },
                  { min: 6, message: 'At least 6 characters' },
                ]}
              >
                <Input.Password size="large" type="password" placeholder="" />
              </Item>
            </Flex>

            <Flex
              vertical
              style={{ width: '100%', background: 'white', borderRadius: 8, padding: 12 }}
            >
              <Item name="roles" label="Role" rules={[{ required: true, message: 'Select role' }]}>
                <Select placeholder="Choose user role" size="large" onChange={handleSelectShop}>
                  {data?.map((item: { Id: string; Name: string }) => (
                    <Option value={item.Id} key={item.Id}>
                      {item.Name}
                    </Option>
                  ))}
                </Select>
              </Item>

              <Item
                name="shop"
                label="Shop"
                rules={[
                  {
                    validator: async (_, value) => {
                      if (isSelectedShop) return Promise.resolve(); // когда disabled — не требуем
                      if (!value) return Promise.reject(new Error('Select partner shop'));
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <Select placeholder="Choose partner shop" size="large" disabled={isSelectedShop}>
                  {shopData?.map((item: { Id: string; Name: string }) => (
                    <Option value={item.Id} key={item.Id}>
                      {item.Name}
                    </Option>
                  ))}
                </Select>
              </Item>
            </Flex>
          </Flex>
        </Flex>
      </Form>
    </Flex>
  );
};
