import { FC, useEffect, useMemo, useState } from 'react';
import { Flex, Table, Tag, Button as AntButton } from 'antd';
import { CheckOutlined, CloseOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { FORMATEDDATE } from '@shared/config/formated';
import { useHeader } from '@shared/hooks/use-header';
import api from '@shared/services/axios';
import { Button } from '@shared/ui/button';
import { PromocodeAliasDrawer } from '@widgets/promocode-alias-drawer';
import svg from '../../../../../public/svg/trash.svg';
import editPencil from '../../../../../public/svg/edit-rectangle.svg';
type AliasState = 'Active' | 'Inactive' | 'Deleted';

interface CardItem {
  Id: string;
  Alias: string;
  Code: string;
  CardNumber: string;
  State: AliasState;
  IsReusable: boolean;
  CreationDateFrom: string;
}

const AliasStateEnum = {
  0: 'Active',
  1: 'Inactive',
  2: 'Deleted',
} as const;

const AliasColor = {
  0: 'success',
  1: 'error',
} as const;

const stateWeight: Record<string, number> = { Active: 0, Inactive: 1, Deleted: 2 };
const byState = (a?: string, b?: string) =>
  (stateWeight[a ?? ''] ?? 99) - (stateWeight[b ?? ''] ?? 99);

export const PromocodeAlias: FC = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<'create' | 'update'>('create');
  const [editing, setEditing] = useState<CardItem | null>(null);

  const { setTitle, setTitleHandleBack, setHandleBack, messageApi } = useHeader();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['promo-aliases'],
    queryFn: async () => {
      const { data } = await api.post('/kinoparkpromo/GetPromoCodeAliases', {
        Filter: { Paging: { PageNumber: 0, ItemCount: 20 } },
      });
      return data.Data;
    },
  });

  const updateStateMutation = useMutation({
    mutationFn: async (payload: { Id: string; State: Exclude<AliasState, 'Deleted'> }) => {
      const { data } = await api.post('/kinoparkpromo/UpdatePromoCodeAliasState', payload);
      return data?.Data;
    },
    onSuccess: () => {
      messageApi.success('State updated');
      qc.invalidateQueries({ queryKey: ['promo-aliases'] });
    },
    onError: () => messageApi.error('Failed to update state'),
  });

  const toggleState = (row: CardItem) => {
    if (row.State === 'Deleted') return;
    console.log(row.State);

    // @ts-ignore
    const next: Exclude<AliasState, 'Deleted'> = row.State === 1 ? 0 : 1;
    updateStateMutation.mutate({ Id: row.Id, State: next });
  };

  const toggleDeleteState = (row: CardItem) => {
    // @ts-ignore
    updateStateMutation.mutate({ Id: row.Id, State: 2 });
  };

  const openCreate = () => {
    setEditing(null);
    setDrawerMode('create');
    setDrawerOpen(true);
  };

  const openUpdate = (row: CardItem) => {
    setEditing(row);
    setDrawerMode('update');
    setDrawerOpen(true);
  };

  useEffect(() => {
    setTitle('Promocode Alias');
    setTitleHandleBack('');
    setHandleBack(() => {});
  }, []);

  const columns = useMemo(
    () => [
      { title: 'Alias', dataIndex: 'Alias' },
      { title: 'Code', dataIndex: 'Code' },
      {
        title: 'State',
        dataIndex: 'State',
        render: (state: keyof typeof AliasStateEnum) => (
          // @ts-ignore
          <Tag color={AliasColor[state]}>{AliasStateEnum[state]}</Tag>
        ),
        // @ts-ignore
        sorter: (a: Row, b: Row) => byState(a.State, b.State),
      },
      {
        title: 'Is Reusable',
        dataIndex: 'IsReusable',
        render: (val: boolean) => String(val),
        // @ts-ignore
        sorter: (a, b) => a.IsReusable - b.IsReusable,
      },
      {
        title: 'Created Date',
        dataIndex: 'CreationDateFrom',
        render: (text: string) => dayjs(text).format(FORMATEDDATE.DATE),
        // @ts-ignore
        sorter: (a, b) => dayjs(a.CreationDateFrom).valueOf() - dayjs(b.CreationDateFrom).valueOf(),
        sortDirections: ['descend', 'ascend'],
      },
      {
        title: 'Action',
        key: 'action',
        render: (_: any, record: CardItem) => (
          <Flex gap="small" align="center">
            {record.State !== 'Deleted' && (
              <Tag
                color={record.State === 'Active' ? 'green' : 'red'}
                style={{
                  cursor: 'pointer',
                  userSelect: 'none',
                  opacity: updateStateMutation.isPending ? 0.6 : 1,
                }}
                onClick={() => toggleState(record)}
              >
                {record.State === 'Active' ? (
                  <>
                    Active <CheckOutlined />
                  </>
                ) : (
                  <>
                    Inactive <CloseOutlined />
                  </>
                )}
              </Tag>
            )}
            <AntButton
              type="text"
              onClick={() => openUpdate(record)}
              icon={<img src={editPencil} />}
            />
            <AntButton
              type="text"
              onClick={() => toggleDeleteState(record)}
              icon={<img src={svg} />}
            />
          </Flex>
        ),
      },
    ],
    [updateStateMutation.isPending],
  );

  return (
    <Flex vertical>
      <PromocodeAliasDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        mode={drawerMode}
        initial={
          editing
            ? {
                Id: editing.Id,
                Code: editing.Code,
                Alias: editing.Alias,
                IsReusable: editing.IsReusable,
                State: editing.State === 'Deleted' ? 'Inactive' : editing.State, // защитно
              }
            : undefined
        }
      />

      <Flex gap="middle">
        <Flex
          style={{ width: '100%', marginBottom: '16px', marginTop: '16px' }}
          justify="flex-end"
          align="center"
        >
          <Button title="Create" onClick={openCreate} />
        </Flex>
      </Flex>

      <Table<CardItem>
        rowKey="Id"
        loading={isLoading}
        columns={columns as any}
        dataSource={data?.Items}
        scroll={{ y: 110 * 5 }}
      />
    </Flex>
  );
};
