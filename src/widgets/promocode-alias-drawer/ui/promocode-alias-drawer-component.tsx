// PromocodeAliasDrawer.tsx
import { FC, useEffect, useMemo } from 'react';
import { Button, Checkbox, Flex, Form, Input, Select } from 'antd';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@shared/services/axios';
import { Drawer } from '@shared/ui/drawer';
import { useHeader } from '@shared/hooks/use-header';

type Mode = 'create' | 'update';
type StateNum = 0 | 1;
type StateStr = 'Active' | 'Inactive';

const numToStr: Record<StateNum, StateStr> = { 0: 'Active', 1: 'Inactive' };
const strToNum: Record<StateStr, StateNum> = { Active: 0, Inactive: 1 };

interface BaseFields {
  Code: string;
  Alias: string;
  IsReusable: boolean;
}
interface UpdateFields extends BaseFields {
  Id: string;
  State?: StateNum;
}

interface Props {
  open: boolean;
  onClose: () => void;
  mode?: Mode;
  initial?: {
    Id: string;
    Code: string;
    Alias: string;
    IsReusable: boolean;
    State?: StateStr; // приходит из таблицы
  } | null;
}

export const PromocodeAliasDrawer: FC<Props> = ({ open, onClose, mode = 'create', initial }) => {
  const [form] = Form.useForm<UpdateFields>();
  const qc = useQueryClient();
  const { messageApi } = useHeader();

  // ---- mutations
  const createMutation = useMutation({
    mutationFn: async (payload: BaseFields) => {
      const { data } = await api.post('/kinoparkpromo/CreatePromoCodeAlias', payload);
      return data?.Data;
    },
    onSuccess: () => {
      messageApi.success('Alias created');
      qc.invalidateQueries({ queryKey: ['promo-aliases'] });
      onClose();
    },
    onError: () => messageApi.error('Failed to create alias'),
  });

  // Обновление основных полей (если у тебя другой эндпоинт — поменяй путь)
  const updateMainMutation = useMutation({
    mutationFn: async (payload: UpdateFields) => {
      const body = {
        Id: payload.Id,
        Code: payload.Code,
        Alias: payload.Alias,
        IsReusable: payload.IsReusable,
      };
      const { data } = await api.post('/kinoparkpromo/UpdatePromoCodeAlias', body);
      return data?.Data;
    },
  });

  // Отдельный апдейт состояния (по твоему скрину)
  const updateStateMutation = useMutation({
    mutationFn: async (payload: { Id: string; State: StateStr }) => {
      const { data } = await api.post('/kinoparkpromo/UpdatePromoCodeAliasState', payload);
      return data?.Data;
    },
  });

  const pending =
    createMutation.isPending || updateMainMutation.isPending || updateStateMutation.isPending;

  // ---- init/reset
  useEffect(() => {
    if (!open) return;
    if (mode === 'create' || !initial) {
      form.resetFields();
      form.setFieldsValue({ Code: '', Alias: '', IsReusable: false });
    } else {
      form.setFieldsValue({
        Id: initial.Id,
        Code: initial.Code,
        Alias: initial.Alias,
        IsReusable: initial.IsReusable,
        State: initial.State ? strToNum[initial.State] : 0,
      });
    }
  }, [open, mode, initial, form]);

  // ---- submit
  const handleFinish = async (values: UpdateFields) => {
    try {
      if (mode === 'create') {
        await createMutation.mutateAsync({
          Code: values.Code,
          Alias: values.Alias,
          IsReusable: !!values.IsReusable,
        });
        return;
      }

      // update
      const prevStateNum = initial?.State ? strToNum[initial.State] : undefined;
      await updateMainMutation.mutateAsync(values);
      if (values.State !== undefined && values.State !== prevStateNum) {
        await updateStateMutation.mutateAsync({ Id: values.Id, State: numToStr[values.State] });
      }

      messageApi.success('Alias updated');
      qc.invalidateQueries({ queryKey: ['promo-aliases'] });
      onClose();
    } catch {
      messageApi.error('Update failed');
    }
  };

  const stateOptions = useMemo(
    () => [
      { label: 'Active', value: 0 },
      { label: 'Inactive', value: 1 },
    ],
    [],
  );

  return (
    <Drawer
      title={mode === 'create' ? 'Create Promocode Alias' : 'Update Promocode Alias'}
      open={open}
      onClose={onClose}
      footer={
        <Flex justify="end" gap={8}>
          <Button onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button type="primary" form="promocode-alias-form" htmlType="submit" loading={pending}>
            Save
          </Button>
        </Flex>
      }
    >
      <Form
        id="promocode-alias-form"
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        requiredMark="optional"
      >
        {mode === 'update' && (
          <>
            <Form.Item name="Id" hidden rules={[{ required: true, message: 'Missing Id' }]}>
              <Input />
            </Form.Item>

            <Form.Item
              label="State"
              name="State"
              rules={[{ required: true, message: 'Select state' }]}
            >
              <Select placeholder="Select" options={stateOptions} />
            </Form.Item>
          </>
        )}

        <Form.Item
          label="Alias"
          name="Alias"
          rules={[{ required: true, message: 'Alias is required' }]}
        >
          <Input placeholder="Type Alias here" />
        </Form.Item>

        <Form.Item
          label="Code"
          name="Code"
          rules={[{ required: true, message: 'Code is required' }]}
        >
          <Input placeholder="Type Code here" />
        </Form.Item>

        <Form.Item name="IsReusable" valuePropName="checked">
          <Checkbox>Is Reusable</Checkbox>
        </Form.Item>
      </Form>
    </Drawer>
  );
};
