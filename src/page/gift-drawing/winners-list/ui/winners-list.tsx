import { useEffect, useLayoutEffect, useMemo, useRef, useState, type Key } from 'react';
import { Badge, Flex, Input, Table, Tag, Typography, message } from 'antd';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';

import { ViewCardButton } from '@features/cards/ViewCardButton';
import { InfoUserButton } from '@features/users/info-user-button';
import { TransitionDrawer } from '@widgets/transition-drawer';
import { useHeader } from '@shared/hooks/use-header';
import { FORMATEDDATE } from '@shared/config/formated';
import api from '@shared/services/axios';

import { FilterPanel } from '@widgets/filter-panel/ui/filter-panel-component';
import { FilterButton } from '@shared/ui/filter-button';
import { WinnerListActionButton } from '@features/gift-drawing/winner-list-action-button';
import { Button } from '@shared/ui/button';
import { Drawer } from '@shared/ui/drawer';

/* ================= dicts ================= */
const TransactionType = {
  1: 'KinoPark',
  2: 'Kid Deposit',
  3: 'Gift Card',
  4: 'Club Card service',
  5: 'KinoPark Gift Card',
} as const;

const GiftType = { 0: 'Gift', 1: 'Promocode' } as const;

const StateType = { 0: 'Send', '-1': 'Send', 2: 'Used', 3: 'Used' } as const;

const StateColor = { 0: 'processing', 1: 'processing', 2: 'success', 3: 'success' } as const;

const { TextArea } = Input;

/* ================= helpers ================= */
const isFilled = (v: any) => v !== null && v !== undefined && v !== '';
const compactObject = <T extends Record<string, any>>(obj: T): T =>
  Object.keys(obj).reduce((acc, k) => {
    const v = obj[k as keyof T];
    if (isFilled(v)) (acc as any)[k] = v;
    return acc;
  }, {} as T);

/* ================= filter fields ================= */
type WinnerFilterKeys =
  | 'TransactionType'
  | 'GiftType'
  | 'State'
  | 'PromotionName'
  | 'GiftName'
  | 'CreatedDateFrom'
  | 'CreatedDateTo'
  | 'UserId';

const filterFields = [
  {
    type: 'select',
    name: 'TransactionType' as const,
    label: 'Transaction Type',
    options: Object.entries(TransactionType).map(([value, label]) => ({
      label,
      value: Number(value),
    })),
    showSearch: true,
  },
  {
    type: 'select',
    name: 'GiftType' as const,
    label: 'Gift Type',
    options: Object.entries(GiftType).map(([value, label]) => ({ label, value: Number(value) })),
  },
  {
    type: 'select',
    name: 'State' as const,
    label: 'State',
    options: Object.entries(StateType).map(([value, label]) => ({ label, value: Number(value) })),
  },
  { type: 'text', name: 'PromotionName' as const, label: 'Promotion Name', placeholder: 'Name...' },
  { type: 'text', name: 'GiftName' as const, label: 'Gift Name', placeholder: 'Name...' },
  { type: 'text', name: 'UserId' as const, label: 'User Id', placeholder: 'e.g. 123...' },
  { type: 'date', name: 'CreatedDateFrom' as const, label: 'Created from' },
  { type: 'date', name: 'CreatedDateTo' as const, label: 'Created to' },
];

/* ================= types ================= */
export interface WinnerItem {
  Id: string; // <-- WinnerId (для payload)
  User: string;
  UserId: string;
  Amount: string;
  TransactionId?: string;
  TransactionType?: number;
  GiftType?: number;
  PromotionName?: string;
  GiftName?: string;
  CreatedDate?: string;
  State: number;
  Type?: string | number;
  Status?: string;
  PaymentRequestGroupId?: string;
  OrderId?: string;
}

/* ================= component ================= */
export const WinnersList = () => {
  const { setTitle, setTitleHandleBack, setHandleBack } = useHeader();
  const [openDrawer, setOpenDrawer] = useState(false);
  const [selectedItem, setSelectedItem] = useState<WinnerItem | null>(null);

  const [open, setOpen] = useState(false); // drawer "Replay All"
  const [submitting, setSubmitting] = useState(false); // submit state

  const [filters, setFilters] = useState<Partial<Record<WinnerFilterKeys, any>>>({});
  const [isFiltersOpen, setFiltersOpen] = useState(false);

  // чекбоксы таблицы
  const [selectedRowKeys, setSelectedRowKeys] = useState<Key[]>([]);
  const [selectedRows, setSelectedRows] = useState<WinnerItem[]>([]);

  // выбранные userId (для доступности кнопки)
  const selectedUserIds = useMemo(() => {
    const ids = selectedRows.map((r) => r.UserId).filter(Boolean) as string[];
    return Array.from(new Set(ids));
  }, [selectedRows]);

  // выбранные WinnerIds (Id строк) — для payload
  const selectedWinnerIds = useMemo(() => {
    const ids = selectedRows.map((r) => r.Id).filter(Boolean) as string[];
    return Array.from(new Set(ids));
  }, [selectedRows]);

  // контейнер, в котором меряем доступную высоту для scroll.y
  const tableWrapRef = useRef<HTMLDivElement>(null);
  const [scrollY, setScrollY] = useState<number>(0);

  useEffect(() => {
    setTitle('Winners List');
    setTitleHandleBack('');
    setHandleBack(() => {});
  }, []);

  const [formState, setFormState] = useState({
    amTitle: '',
    amDescription: '',
    enTitle: '',
    enDescription: '',
  });

  const handleClose = () => {
    setFormState({
      amTitle: '',
      amDescription: '',
      enTitle: '',
      enDescription: '',
    });
    setOpen(false);
  };

  const { data, isLoading } = useQuery({
    queryKey: ['winner', compactObject(filters)],
    queryFn: async () => {
      const body = {
        Paging: { PageNumber: 0, ItemCount: 1000 },
        ...compactObject({
          ...filters,
          CreatedDateFrom: filters.CreatedDateFrom
            ? dayjs(filters.CreatedDateFrom).toISOString()
            : undefined,
          CreatedDateTo: filters.CreatedDateTo
            ? dayjs(filters.CreatedDateTo).toISOString()
            : undefined,
        }),
      };
      const { data } = await api.post('/GiftPromotion/GetPromotionWinners', body);
      return data.Data;
    },
  });

  // пересчитываем доступную высоту, чтобы пагинация была у нижнего края
  useLayoutEffect(() => {
    const calc = () => {
      const wrap = tableWrapRef.current;
      if (!wrap) return;

      const rect = wrap.getBoundingClientRect();
      const paginationEl = wrap.querySelector<HTMLElement>('.ant-table-pagination') ?? undefined;
      const paginationH = paginationEl?.offsetHeight ?? 0;

      const padding = 8; // небольшой запас
      const h = window.innerHeight - rect.top - paginationH - padding;

      setScrollY(Math.max(h, 200));
    };

    calc();
    const ro = new ResizeObserver(calc);
    ro.observe(document.body);
    window.addEventListener('resize', calc);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', calc);
    };
  }, []);

  // подёрнем пересчёт при изменении состояний, влияющих на геометрию
  useEffect(() => {
    window.dispatchEvent(new Event('resize'));
  }, [isFiltersOpen, isLoading]);

  const columns = [
    { title: 'User', dataIndex: 'UserName', width: 220 },
    { title: 'Transaction Id', dataIndex: 'TransactionId' },
    {
      title: 'Transaction Type',
      dataIndex: 'TransactionType',
      render: (type: keyof typeof TransactionType) => TransactionType[type],
      sorter: (a: WinnerItem, b: WinnerItem) => (a.TransactionType ?? 0) - (b.TransactionType ?? 0),
    },
    { title: 'Amount', dataIndex: 'Amount' },
    {
      title: 'Gift type',
      dataIndex: 'GiftType',
      render: (type: keyof typeof GiftType) => GiftType[type],
      sorter: (a: WinnerItem, b: WinnerItem) => (a.GiftType ?? 0) - (b.GiftType ?? 0),
    },
    { title: 'Promotion Name', dataIndex: 'PromotionName' },
    { title: 'Gift name', dataIndex: 'GiftName' },
    {
      title: 'Created Date',
      dataIndex: 'CreatedDate',
      render: (text: string) => dayjs(text).format(FORMATEDDATE.DATE),
      sorter: (a: WinnerItem, b: WinnerItem) => {
        if (!a.CreatedDate && !b.CreatedDate) return 0;
        if (!a.CreatedDate) return 1;
        if (!b.CreatedDate) return -1;
        return dayjs(a.CreatedDate).valueOf() - dayjs(b.CreatedDate).valueOf();
      },
    },
    {
      title: 'State',
      dataIndex: 'State',
      width: 80,
      render: (state: keyof typeof StateType) => (
        <Tag color={StateColor[state as keyof typeof StateColor]}>{StateType[state]}</Tag>
      ),
      sorter: (a: WinnerItem, b: WinnerItem) => a.State - b.State,
    },
    {
      title: 'Actions',
      width: 220,
      render: (_: string, obj: WinnerItem) => (
        <Flex>
          <WinnerListActionButton item={obj} />
          <InfoUserButton userId={obj.UserId} />
          <ViewCardButton
            // @ts-ignore
            onClick={() => {
              setOpenDrawer(true);
              setSelectedItem(obj);
            }}
          />
        </Flex>
      ),
    },
  ];

  const activeFiltersCount = useMemo(
    () => Object.values(filters).filter(isFilled).length,
    [filters],
  );

  // конфиг для чекбоксов AntD
  const rowSelection = {
    selectedRowKeys,
    preserveSelectedRowKeys: true,
    onChange: (keys: Key[], rows: WinnerItem[]) => {
      setSelectedRowKeys(keys);
      setSelectedRows(rows);
    },
    selections: [
      Table.SELECTION_ALL,
      Table.SELECTION_INVERT,
      Table.SELECTION_NONE,
      {
        key: 'current-page',
        text: 'Select current page',
        onSelect: (changableRowKeys: Key[]) => {
          setSelectedRowKeys(changableRowKeys);
          const map = new Map((data?.Items ?? []).map((r: WinnerItem) => [r.Id, r]));
          setSelectedRows(
            changableRowKeys.map((k) => map.get(k as string)).filter(Boolean) as WinnerItem[],
          );
        },
      },
    ] as any,
  } as const;

  // отправка уведомления
  const handleSubmit = async () => {
    if (!selectedWinnerIds.length) return;

    const payload = {
      WinnerIds: selectedWinnerIds,
      Title: {
        en: (formState.enTitle ?? '').trim(),
        am: (formState.amTitle ?? '').trim(),
      },
      Message: {
        en: (formState.enDescription ?? '').trim(),
        am: (formState.amDescription ?? '').trim(),
      },
    };

    try {
      setSubmitting(true);
      await api.post('/GiftPromotion/SendCustomNotificationToWinners', payload);
      message.success('Notifications sent');

      // очистить форму и выбор
      setFormState({ amTitle: '', amDescription: '', enTitle: '', enDescription: '' });
      setSelectedRowKeys([]);
      setSelectedRows([]);
      setOpen(false);
    } catch (e: any) {
      message.error(e?.response?.data?.Message ?? 'Send failed');
      // console.log('Payload:', payload, 'Error:', e);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Flex vertical style={{ minHeight: '100vh' }}>
      {selectedItem && (
        <TransitionDrawer
          open={openDrawer}
          // @ts-ignore
          transartion={selectedItem}
          onClose={() => setOpenDrawer(false)}
        />
      )}

      <Drawer
        title={
          <span
            style={{
              display: 'flex',
              justifyContent: 'center',
              fontSize: '20px',
            }}
          >
            Replay All
          </span>
        }
        onClose={handleClose}
        open={open}
      >
        <Typography.Title level={4}>Armenian</Typography.Title>
        <Input
          placeholder="Title"
          style={{ marginBottom: 8 }}
          value={formState.amTitle}
          onChange={(e) => setFormState((prev) => ({ ...prev, amTitle: e.target.value }))}
        />
        <TextArea
          placeholder="Description"
          rows={4}
          style={{ marginBottom: 24, height: '180px', resize: 'none' }}
          autoSize={false}
          value={formState.amDescription}
          onChange={(e) => setFormState((prev) => ({ ...prev, amDescription: e.target.value }))}
        />

        <Typography.Title level={4}>English</Typography.Title>
        <Input
          placeholder="Title"
          style={{ marginBottom: 8 }}
          value={formState.enTitle}
          onChange={(e) => setFormState((prev) => ({ ...prev, enTitle: e.target.value }))}
        />
        <TextArea
          placeholder="Description"
          rows={4}
          style={{ marginBottom: 24, height: '180px', resize: 'none' }}
          autoSize={false}
          value={formState.enDescription}
          onChange={(e) => setFormState((prev) => ({ ...prev, enDescription: e.target.value }))}
        />

        <Flex justify="end" gap="small">
          <Button colorType="secondary" onClick={handleClose} title="Cancel" />
          <Button
            title={submitting ? 'Sending…' : 'Send'}
            disabled={submitting || selectedWinnerIds.length === 0}
            loading={submitting}
            onClick={handleSubmit}
          />
        </Flex>
      </Drawer>

      {/* панель управления */}
      <Flex justify="space-between" align="center" style={{ marginBottom: 16, marginTop: 16 }}>
        <Badge count={activeFiltersCount} offset={[8, -2]}>
          <FilterButton open={isFiltersOpen} onClick={() => setFiltersOpen((v) => !v)} />
        </Badge>

        {/* Кнопка активна, если выбран хотя бы один userId; открывает Drawer */}
        <Button
          title={selectedUserIds.length ? `Send (${selectedUserIds.length})` : 'Send'}
          disabled={selectedUserIds.length === 0}
          onClick={() => setOpen(true)}
        />
      </Flex>

      {/* таблица + якорь для фильтров */}
      <div
        ref={tableWrapRef}
        style={{
          position: 'relative',
          flex: 1,
          minHeight: 0, // важно для корректного flex-скролла
        }}
      >
        <Table<WinnerItem>
          columns={columns as any}
          dataSource={data?.Items}
          loading={isLoading}
          rowKey="Id"
          pagination={{ position: ['bottomRight'] }}
          scroll={{ y: scrollY }}
          rowSelection={rowSelection}
        />

        <FilterPanel<WinnerFilterKeys>
          open={isFiltersOpen}
          onClose={() => setFiltersOpen(false)}
          // @ts-ignore
          anchorRef={tableWrapRef}
          values={filters}
          // @ts-ignore
          fields={filterFields}
          onApply={(next) => {
            setFilters((prev) => ({ ...prev, ...compactObject(next) }));
            setFiltersOpen(false);
          }}
          onReset={() => setFilters({})}
          zIndex={2000}
        />
      </div>
    </Flex>
  );
};
