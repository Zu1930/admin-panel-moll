import { PlusOutlined } from '@ant-design/icons';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Flex, Form, GetProp, Input, message, Select, Typography, Upload, UploadProps } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router';

import api from '@shared/services/axios';
import { Button } from '@shared/ui/button';

import styles from './create-admin.module.css';
import { Admin } from '@entities/admin/api/admin-api-types';
import { useHeader } from '@shared/hooks/use-header';

const { Item } = Form;
const { Title } = Typography;
const { Option } = Select;

type FileType = Parameters<GetProp<UploadProps, 'beforeUpload'>>[0];
type RoleItem = { RoleId: string; Name: string };

// ---- helpers ----
const getBase64 = (img: FileType, callback: (url: string) => void) => {
  const reader = new FileReader();
  reader.addEventListener('load', () => callback(reader.result as string));
  reader.readAsDataURL(img);
};

const beforeUpload = (file: FileType) => {
  const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png';
  if (!isJpgOrPng) message.error('You can only upload JPG/PNG file!');
  const isLt2M = file.size / 1024 / 1024 < 2;
  if (!isLt2M) message.error('Image must smaller than 2MB!');
  return isJpgOrPng && isLt2M;
};

// ---- component ----
export const EditeAdmin = () => {
  const [form] = Form.useForm<Admin & { Roles?: string[] }>();
  const [imageUrl, setImageUrl] = useState<string>('');
  const [file, setFile] = useState<File | null>(null);
  const [isSelectedShop, setIsSelectedShop] = useState(true);
  const { messageApi, setTitle } = useHeader();

  const { administratorsId } = useParams();
  const navigate = useNavigate();

  const { data: rolesData } = useQuery({
    queryKey: ['role-items'],
    queryFn: async () => {
      const { data } = await api.post('/Administrator/GetAdministratorRole');
      return data.Data as { Items: RoleItem[] };
    },
  });

  const { data: adminData } = useQuery({
    queryKey: ['admin', administratorsId],
    queryFn: async () => {
      const { data } = await api.post('/Administrator/GetAdminByIdNew', { Id: administratorsId });
      if (data.HasError) messageApi.error(data.Message);
      return data.Data as any;
    },
  });

  const { data: shopData } = useQuery({
    queryKey: ['shop-items'],
    queryFn: async () => {
      const { data } = await api.post('/Administrator/GetPartnersShortInfo');
      return data.Data;
    },
  });
  // @ts-ignore
  const { data: images } = useQuery({
    queryKey: ['images'],
    queryFn: async () => {
      const { data } = await api.get(`/Images/UserProfileImage/${adminData?.Id}`);
      return data.Data;
    },
  });

  const roleOptions = useMemo(
    // @ts-ignore
    () => (rolesData ?? []).map((r) => ({ label: r.Name, value: r.Id })),
    [rolesData],
  );

  useEffect(() => {
    if (!adminData && !rolesData) return;

    form.setFieldsValue({
      ...adminData,
      // @ts-ignore
      Roles:
        // @ts-ignore
        rolesData?.find(({ Id, Name }) => Id === adminData?.AdministratorRoles[0])?.Name || '',
      shop: adminData?.ShopId,
    });

    if (adminData?.ImageUrl) setImageUrl(adminData?.ImageUrl);
  }, [adminData, form]);

  const updateMutation = useMutation({
    mutationFn: async (admin: Admin & { Roles?: string[] }) => {
      const formData = new FormData();
      formData.append('Id', String(administratorsId));

      // Остальные поля
      Object.entries(admin).forEach(([key, value]) => {
        if (value === undefined || value === null) return;
        formData.append(key, value as any);
      });

      if (file) formData.set('File', file);

      return api.post('/Administrator/EditAdminFullInfo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    },
    onSuccess: () => {
      messageApi.success('Admin updated successfully!');
      navigate(-1);
    },
    onError: (error: any) => {
      messageApi.error(error?.message ?? 'Update failed');
    },
  });

  const handleUpdate = async () => {
    const values = await form.validateFields();
    const payload: Admin & { Roles?: string[] } = {
      ...values,
      Roles: values.Roles,
      // File уходит через FormData из state `file`
    };
    updateMutation.mutate(payload);
  };

  const handleBack = () => navigate(-1);
  // @ts-ignore

  const handleSelectShop = (_: string, opt: any): void => {
    const isPartner = opt.children.toLowerCase() === 'partner';
    setIsSelectedShop(!isPartner);
  };

  const uploadButton = (
    <button style={{ border: 0, background: 'none' }} type="button">
      <PlusOutlined />
      <div style={{ marginTop: 8 }}>Upload</div>
    </button>
  );

  useEffect(() => {
    setTitle(`Update ${adminData?.FirstName ?? ''} ${adminData?.LastName ?? ''}`.trim());
  }, [adminData?.FirstName, adminData?.LastName, setTitle]);

  return (
    <Flex style={{ width: '100%' }} vertical gap="small">
      <Flex gap="small" justify="flex-end" style={{ marginBottom: '16px' }}>
        <Button title="Cancel" colorType="secondary" onClick={handleBack} />
        <Button title="Update" onClick={handleUpdate} loading={updateMutation.isPending} />
      </Flex>

      <Form layout="vertical" style={{ width: '100%' }} form={form} initialValues={{ Roles: [] }}>
        <Flex gap="small" justify="space-between">
          <Flex
            vertical
            style={{ width: '100%', background: 'white', borderRadius: 8, padding: 12 }}
          >
            <Title level={3}>Image</Title>
            <Upload
              name="avatar"
              listType="picture-card"
              className={styles.upload}
              showUploadList={false}
              beforeUpload={(f) => {
                const isValid = beforeUpload(f);
                if (isValid) {
                  setFile(f);
                  getBase64(f, (url) => setImageUrl(url));
                }
                return false;
              }}
            >
              {imageUrl ? (
                <img src={imageUrl} alt="avatar" style={{ width: '100%' }} />
              ) : (
                uploadButton
              )}
            </Upload>

            <Item name="FirstName" label="First name">
              <Input size="large" placeholder="Write here" />
            </Item>
            <Item name="LastName" label="Last name">
              <Input size="large" placeholder="Write here" />
            </Item>
            <Item name="Email" label="Email address">
              <Input size="large" placeholder="Write here" />
            </Item>
            <Item name="Phone" label="Phone number">
              <Input size="large" />
            </Item>
          </Flex>

          <Flex vertical gap="small" style={{ width: '100%' }}>
            <Flex
              vertical
              style={{ width: '100%', background: 'white', borderRadius: 8, padding: 12 }}
            >
              <Item name="Name" label="User name">
                <Input size="large" placeholder="Write here" />
              </Item>
              <Item name="Password" label="Password">
                <Input.Password size="large" type="password" placeholder="" />
              </Item>
            </Flex>

            <Flex
              vertical
              style={{ width: '100%', background: 'white', borderRadius: 8, padding: 12 }}
            >
              <Item name="Roles" label="Roles">
                <Select
                  placeholder="Choose user roles"
                  size="large"
                  optionFilterProp="children"
                  getPopupContainer={(t) => t.parentElement || document.body}
                  onChange={handleSelectShop}
                >
                  {/* @ts-ignore */}
                  {roleOptions?.map((opt) => (
                    <Option value={opt.Id} key={opt.label}>
                      {opt.label}
                    </Option>
                  ))}
                </Select>
              </Item>

              <Item name="shop" label="Shop">
                <Select placeholder="Choose partner shop" size="large" disabled={isSelectedShop}>
                  {(shopData ?? []).map((item: any) => (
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
