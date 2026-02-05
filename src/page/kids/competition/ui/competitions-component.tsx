import { useEffect, useState } from 'react';
import { Flex, Table, Dropdown, Space, Modal, Button as AntdBtn } from 'antd';
import type { MenuProps } from 'antd';
import { PictureOutlined, DownOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { FORMATEDDATE } from '@shared/config/formated';
import { useHeader } from '@shared/hooks/use-header';
import api from '@shared/services/axios';
import { Button } from '@shared/ui/button';
import { useNavigate } from 'react-router';
import { Routes } from '@app/providers/router/route.config';

type Row = {
  Id: string;
  User: string;
  LikeCount?: number;
  CreatedDate: string;
  State: 'Active' | 'Inactive' | 'Removed' | 'Panding' | 'Approved' | 'Rejected';
  AvatarUrl?: string;
};

type UpdatableState = 'Active' | 'Inactive' | 'Removed'; // эндпоинт принимает такие строки
type BulkState = 'Active' | 'Inactive';

const actionLabel: Record<BulkState, string> = { Active: 'Active', Inactive: 'Inactive' };

const stateWeight: Record<string, number> = { Active: 0, Inactive: 1, Deleted: 2 };
const byState = (a?: string, b?: string) =>
  (stateWeight[a ?? ''] ?? 99) - (stateWeight[b ?? ''] ?? 99);

export const Competition = () => {
  const { setTitle, setTitleHandleBack, setHandleBack, messageApi } = useHeader();
  const qc = useQueryClient();
  const navigate = useNavigate();

  // список
  const { data, isLoading } = useQuery({
    queryKey: ['competitions'],
    queryFn: async () => {
      const { data } = await api.post('/Kid/GetKidCustomImageRatings', {
        Paging: { PageNumber: 0, ItemCount: 1000 },
      });
      return (data.Data?.Items ?? []) as Row[];
    },
  });

  // === ОБНОВЛЕНИЕ СОСТОЯНИЯ ===
  const setStateMutation = useMutation({
    mutationFn: async ({ id, to }: { id: string; to: UpdatableState }) => {
      // новый эндпоинт из скрина
      const { data } = await api.post('/Kid/UpdateKidCustomImageRatings', {
        Id: id,
        State: to,
      });
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['competitions'] });
      messageApi.success('State updated');
    },
    onError: () => messageApi.error('Failed to update state'),
  });

  // превью картинки
  const [imgOpen, setImgOpen] = useState(false);
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const fetchImage = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.get(`/Images/KidCustomImage/${id}`, { responseType: 'blob' });
      return URL.createObjectURL(res.data);
    },
    onSuccess: (url) => {
      setImgUrl(url);
      setImgOpen(true);
    },
    onError: () => messageApi.error('Image loading failed'),
  });
  //@ts-ignore
  useEffect(() => () => imgUrl && URL.revokeObjectURL(imgUrl), [imgUrl]);

  // выбор строк + массовое применение
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [bulkState, setBulkState] = useState<BulkState | null>(null);

  const bulkApply = async () => {
    if (!bulkState || selectedRowKeys.length === 0) return;
    try {
      await Promise.all(
        selectedRowKeys.map((id) =>
          setStateMutation.mutateAsync({ id: String(id), to: bulkState }),
        ),
      );
      messageApi.success('Updated');
      setSelectedRowKeys([]);
    } catch {
      /* сообщение уже показано в onError */
    }
  };

  const BulkSelect = () => {
    const items: MenuProps['items'] = (['Active', 'Inactive'] as BulkState[]).map((st) => ({
      key: st,
      label: actionLabel[st],
      onClick: () => setBulkState(st),
    }));
    return (
      <Dropdown menu={{ items }} trigger={['click']}>
        <button
          type="button"
          style={{
            height: 40,
            borderRadius: 999,
            padding: '0 14px',
            border: '1px solid #E8E8E8',
            background: '#fff',
          }}
        >
          <Space>
            {bulkState ? `State: ${bulkState}` : 'State for selected'}
            <DownOutlined />
          </Space>
        </button>
      </Dropdown>
    );
  };

  // чип выбора на строке
  const StateChip: React.FC<{ row: Row }> = ({ row }) => {
    const disabled = setStateMutation.isPending;

    // Нормализуем серверные Approved/Rejected → Active/Inactive
    const normalized: UpdatableState =
      row.State === 'Approved'
        ? 'Active'
        : row.State === 'Rejected'
        ? 'Inactive'
        : (row.State as UpdatableState);

    const items: MenuProps['items'] = (['Active', 'Inactive'] as UpdatableState[]).map((st) => ({
      key: st,
      label: st,
      disabled,
      onClick: () => setStateMutation.mutate({ id: row.Id, to: st }),
    }));

    const isActive = normalized === 'Active';
    return (
      <Dropdown trigger={['click']} menu={{ items }}>
        <button
          type="button"
          disabled={disabled}
          style={{
            height: 28,
            padding: '0 10px',
            borderRadius: 999,
            border: `1px solid ${isActive ? '#3DD198' : '#FFC000'}`,
            background: isActive ? 'rgba(139,225,184,0.15)' : 'rgba(245,200,115,0.15)',
            color: isActive ? '#3DD198' : '#FFC000',
            cursor: 'pointer',
          }}
        >
          <Space size={6}>
            {/* @ts-ignore */}
            {normalized === 'Panding' ? 'Pending' : normalized}
            <DownOutlined style={{ fontSize: 10 }} />
          </Space>
        </button>
      </Dropdown>
    );
  };

  const columns = [
    { title: 'User', dataIndex: 'UploaderFullNamey' },
    {
      title: 'Like Count',
      dataIndex: 'LikeCount',
      width: 120,
      render: (v: number) => v ?? 0,
    },
    {
      title: 'Uploaded Date',
      dataIndex: 'CreatedDate',
      width: 180,
      render: (t: string) => dayjs(t).format(`${FORMATEDDATE.DATE} / HH:mm`),
      // @ts-ignore
      sorter: (a, b) => dayjs(a.CreatedDate).valueOf() - dayjs(b.CreatedDate).valueOf(),
      sortDirections: ['descend', 'ascend'],
    },
    {
      title: 'State',
      dataIndex: 'State',
      width: 150,
      // @ts-ignore
      render: (_: any, row) => <StateChip row={row} />,
      sorter: (a: Row, b: Row) => byState(a.State, b.State),
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'center',
      width: 120,
      // @ts-ignore
      render: (_: any, row) => (
        <AntdBtn
          type="text"
          icon={<PictureOutlined />}
          onClick={() => fetchImage.mutate(row.ImageId)}
          loading={fetchImage.isPending}
        />
      ),
    },
  ];

  useEffect(() => {
    setTitle('Competitions');
    setTitleHandleBack('');
    setHandleBack(() => {});
  }, []);

  return (
    <Flex vertical>
      <Flex align="center" justify="space-between">
        <Flex style={{ marginBottom: '16px', marginTop: '16px' }}>
          <Button
            title="New Requests"
            colorType="secondary"
            onClick={() => navigate(Routes.KIDS_NEW_REQUEST)}
          />
          <Button title="Competitions" />
        </Flex>
        <Flex gap={8} align="center">
          <BulkSelect />
          <AntdBtn
            disabled={!bulkState || selectedRowKeys.length === 0 || setStateMutation.isPending}
            onClick={bulkApply}
            style={{
              height: 40,
              borderRadius: 12,
              background: '#DADBE0',
              color: '#3A3A3A',
              border: 'none',
              padding: '0 16px',
            }}
          >
            Send
          </AntdBtn>
        </Flex>
      </Flex>

      <div className="comp-wrap comp-table">
        <Table<Row>
          rowKey="Id"
          loading={isLoading || setStateMutation.isPending}
          // @ts-ignore
          columns={columns}
          dataSource={data}
          rowSelection={{
            selectedRowKeys,
            onChange: (keys) => setSelectedRowKeys(keys),
          }}
          pagination={false}
        />
      </div>

      <Modal
        open={imgOpen}
        onCancel={() => setImgOpen(false)}
        footer={null}
        destroyOnClose
        centered
      >
        {imgUrl && <img src={imgUrl} alt="" style={{ width: '100%', display: 'block' }} />}
      </Modal>
    </Flex>
  );
};
