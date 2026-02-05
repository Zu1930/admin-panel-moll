import { DeleteGiftTemplateButton } from '@features/gift/delete-gift-template';
import { EditFilterShopButton } from '@features/shop/edit-filter-shop-button';
import { FORMATEDDATE } from '@shared/config/formated';
import { useHeader } from '@shared/hooks/use-header';
import api from '@shared/services/axios';
import { Button } from '@shared/ui/button';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { GiftTenplateEditDrawer, GiftTenplatesDrawer } from '@widgets/gift-templates-drawer';
import { Flex, Table, Tag, message } from 'antd';
import dayjs from 'dayjs';
import { useEffect, useState, FC, useMemo } from 'react';

const StateType = { 1: 'Inactive', 0: 'Active' } as const;
const PromotionGiftType = { 0: 'Gift', 1: 'Promocode' } as const;

/** Встроенная кнопка переключения состояния (0 ↔ 1) */
const ToggleStateBtn: FC<{ id: string; state: 0 | 1 }> = ({ id, state }) => {
  const qc = useQueryClient();
  const next = state === 1 ? 0 : 1;
  const isInactive = state === 0;
  // @ts-ignore
  const { mutate, isLoading } = useMutation({
    mutationFn: async () =>
      api.post('/GiftPromotion/UpdateGiftTemplateState', { Id: id, State: next }),
    onSuccess: () => {
      message.success('State updated');
      qc.invalidateQueries({ queryKey: ['gift-teplates'] });
    },
    onError: () => message.error('Failed to update state'),
  });

  return (
    <button
      onClick={() => mutate()}
      disabled={isLoading}
      style={{
        height: 28,
        padding: '0 12px',
        borderRadius: 999,
        fontWeight: 500,
        lineHeight: '26px',
        borderWidth: 1,
        borderStyle: 'solid',
        borderColor: isInactive ? '#F5222D' : '#BCF4DE',
        color: isInactive ? '#F5222D' : '#BCF4DE',
        background: 'transparent',
        cursor: isLoading ? 'not-allowed' : 'pointer',
        marginRight: 8,
      }}
    >
      {isInactive ? 'Inactive' : 'Active'}
    </button>
  );
};

export const GiftTemplate = () => {
  const { setTitle, setTitleHandleBack, setHandleBack } = useHeader();
  const [open, setOpen] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [id, setId] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['gift-teplates'],
    queryFn: async () => {
      const { data } = await api.post('/GiftPromotion/GetGiftTemplates', {
        Paging: { PageNumber: 0, ItemCount: 1000 },
      });
      return data.Data;
    },
  });

  const columns = useMemo(
    () => [
      {
        title: 'Type',
        dataIndex: 'Type',
        render: (type: keyof typeof PromotionGiftType) => PromotionGiftType[type],
        // @ts-ignore
        sorter: (a, b) => (a.Type ?? 0) - (b.Type ?? 0),
        sortDirections: ['ascend', 'descend'],
      },
      { title: 'Gift name', dataIndex: 'GiftName' },
      {
        title: 'Total count',
        dataIndex: 'TotalCount',
        // @ts-ignore
        sorter: (a, b) => (a.TotalCount ?? 0) - (b.TotalCount ?? 0),
        sortDirections: ['ascend', 'descend'],
      },
      {
        title: 'Winners count',
        dataIndex: 'WinnersCount',
        // @ts-ignore
        sorter: (a, b) => (a.WinnersCount ?? 0) - (b.WinnersCount ?? 0),
        sortDirections: ['ascend', 'descend'],
      },
      { title: 'Used count', dataIndex: 'UsedCount' },
      {
        title: 'State',
        dataIndex: 'State',
        render: (state: 0 | 1) => (
          <Tag color={state === 0 ? 'error' : 'success'}>{StateType[state]}</Tag>
        ),
        // @ts-ignore
        sorter: (a, b) => (a.State ?? 0) - (b.State ?? 0),
        sortDirections: ['ascend', 'descend'],
      },
      {
        title: 'Created date',
        dataIndex: 'CreatedDate',
        render: (text: string) => dayjs(text).format(FORMATEDDATE.DATE),
        // @ts-ignore
        sorter: (a, b) => dayjs(a.CreatedDate).valueOf() - dayjs(b.CreatedDate).valueOf(),
        sortDirections: ['descend', 'ascend'],
      },
      {
        title: 'Actions',
        key: 'Actions',
        width: '20%',
        // @ts-ignore
        render: (_: unknown, row: { Id: string; State: 0 | 1 }) => (
          <Flex>
            <ToggleStateBtn id={row.Id} state={row.State} />
            <EditFilterShopButton
              // @ts-ignore
              onClick={() => {
                setOpenEdit(true);
                setId(row.Id);
              }}
            />
            <DeleteGiftTemplateButton bannerId={row.Id} />
          </Flex>
        ),
      },
    ],
    [],
  );

  useEffect(() => {
    setTitle('Gift Template');
    setTitleHandleBack('');
    setHandleBack(() => {});
  }, []);

  return (
    <Flex vertical>
      {open && <GiftTenplatesDrawer open={open} onClose={() => setOpen(false)} />}
      {openEdit && (
        <GiftTenplateEditDrawer open={openEdit} onClose={() => setOpenEdit(false)} gitId={id} />
      )}

      <Flex justify="flex-end" style={{ marginBottom: '16px', marginTop: '16px' }}>
        <Button title="Create" onClick={() => setOpen(true)} />
      </Flex>
      {/* @ts-ignore */}
      <Table rowKey="Id" columns={columns} dataSource={data?.Items} loading={isLoading} />
    </Flex>
  );
};
