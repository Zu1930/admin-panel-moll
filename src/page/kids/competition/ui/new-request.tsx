import { useEffect, useState } from 'react';
import { Flex, Table, Tag, Dropdown, Space, Modal, Button as AntdBtn } from 'antd';
import type { MenuProps, TableProps } from 'antd';
import { PictureOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { FORMATEDDATE } from '@shared/config/formated';
import { useHeader } from '@shared/hooks/use-header';
import api from '@shared/services/axios';
import { Button } from '@shared/ui/button';
import { useNavigate } from 'react-router';
import { Routes } from '@app/providers/router/route.config';

type State = 'Approved' | 'Panding' | 'Rejected';

type Row = {
  Id: string;
  User: string;
  CreatedDate: string;
  UpdatedDate: string;
  State: State;
  EntityId?: string; // если картинка по другому id, как у тебя в onClick
};

const tagColor: Record<State, 'success' | 'warning' | 'error'> = {
  Approved: 'success',
  Panding: 'warning',
  Rejected: 'error',
};

const actionLabel: Record<'approve' | 'reject', string> = {
  approve: 'Approve ✓',
  reject: 'Reject ✗',
};

export const NewRequest = () => {
  const { setTitle, setTitleHandleBack, setHandleBack, messageApi } = useHeader();
  const navigate = useNavigate();
  const qc = useQueryClient();

  // <<< пагинация >>>
  const [page, setPage] = useState(1); // AntD — 1-based
  const [pageSize, setPageSize] = useState(10);

  // === список ===
  const { data, isLoading } = useQuery({
    queryKey: ['Competitions', page, pageSize],
    queryFn: async () => {
      const { data } = await api.post('/ApproveRequests/GetAll', {
        Filter: { Paging: { PageNumber: page - 1, ItemCount: pageSize } }, // API — 0-based
      });
      // ожидаем, что вернется { Items, TotalCount? }
      return data.Data as { Items: Row[]; TotalCount?: number };
    },
    // @ts-ignore
    keepPreviousData: true,
  });

  // === approve / reject ===
  const mutateDecision = useMutation({
    mutationFn: async ({ id, action }: { id: string; action: 'approve' | 'reject' }) => {
      const url = action === 'approve' ? '/ApproveRequests/Approve' : '/ApproveRequests/Reject';
      const { data } = await api.post(url, { Id: id });
      return data;
    },
    onSuccess: () => {
      messageApi.success('Updated');
      qc.invalidateQueries({ queryKey: ['Competitions'] });
    },
    onError: () => messageApi.error('Failed to update'),
  });

  // === image preview ===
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
  // @ts-ignore
  useEffect(() => () => imgUrl && URL.revokeObjectURL(imgUrl), [imgUrl]);

  const ActionSelect = ({ row }: { row: Row }) => {
    const disabled = row.State !== 'Panding';
    const items: MenuProps['items'] = [
      {
        key: 'approve',
        label: actionLabel.approve,
        disabled: disabled || mutateDecision.isPending,
        onClick: () => mutateDecision.mutate({ id: row.Id, action: 'approve' }),
      },
      {
        key: 'reject',
        label: actionLabel.reject,
        disabled: disabled || mutateDecision.isPending,
        onClick: () => mutateDecision.mutate({ id: row.Id, action: 'reject' }),
      },
    ];
    return (
      <Flex align="center" gap={8}>
        <Dropdown trigger={['click']} menu={{ items }}>
          <button
            type="button"
            style={{
              height: 32,
              borderRadius: 999,
              padding: '0 12px',
              border: '1px solid #D9D9D9',
              background: disabled ? '#F5FFFA' : '#FFFFFF',
              cursor: disabled ? 'not-allowed' : 'pointer',
            }}
            disabled={disabled}
          >
            <Space>
              {row.State === 'Approved'
                ? actionLabel.approve
                : row.State === 'Rejected'
                ? actionLabel.reject
                : 'Select action'}
              <span style={{ transform: 'translateY(1px)' }}>▾</span>
            </Space>
          </button>
        </Dropdown>

        <AntdBtn
          type="text"
          icon={<PictureOutlined />}
          onClick={() => fetchImage.mutate(row.EntityId ?? row.Id)}
          loading={fetchImage.isPending}
        />
      </Flex>
    );
  };

  const columns = [
    { title: 'User', dataIndex: 'CreatedByFullName' },
    {
      title: 'Request date',
      dataIndex: 'CreatedDate',
      render: (t: string) => dayjs(t).format(FORMATEDDATE.DATE),
    },
    {
      title: 'Action date',
      dataIndex: 'UpdatedDate',
      render: (t: string) => dayjs(t).format(FORMATEDDATE.DATE),
    },
    {
      title: 'State',
      dataIndex: 'State',
      render: (s: State) => <Tag color={tagColor[s]}>{s}</Tag>,
    },
    {
      title: 'Actions',
      width: 260,
      // @ts-ignore
      render: (_v, row) => <ActionSelect row={row} />,
    },
  ];

  useEffect(() => {
    setTitle('Competitions');
    setTitleHandleBack('');
    setHandleBack(() => {});
  }, []);

  // управляемая пагинация таблицы
  const onChange: TableProps<Row>['onChange'] = (pagination) => {
    if (pagination?.current) setPage(pagination.current);
    if (pagination?.pageSize) setPageSize(pagination.pageSize);
  };
  // @ts-ignore
  const total = data?.TotalCount ?? data?.Items?.length ?? 0;

  return (
    <Flex vertical>
      <Flex gap="small" style={{ marginBottom: '16px', marginTop: '16px' }}>
        <Button title="New Requests" />
        <Button
          title="Competitions"
          colorType="secondary"
          onClick={() => navigate(Routes.KIDS_COMPETITION)}
        />
      </Flex>

      <Table<Row>
        columns={columns as any}
        // @ts-ignore
        dataSource={data?.Items}
        loading={isLoading || mutateDecision.isPending}
        rowKey="Id"
        pagination={{
          current: page,
          pageSize,
          total,
          showSizeChanger: true,
          pageSizeOptions: [5, 10, 20, 50, 100],
          showTotal: (t, [s, e]) => `${s}-${e} из ${t}`,
        }}
        onChange={onChange}
      />

      <Modal
        open={imgOpen}
        onCancel={() => setImgOpen(false)}
        footer={null}
        destroyOnClose
        centered
        bodyStyle={{ padding: 0 }}
      >
        {imgUrl && (
          <img
            src={imgUrl}
            alt="Kid custom"
            style={{ display: 'block', width: '100%', height: 'auto' }}
          />
        )}
      </Modal>
    </Flex>
  );
};
