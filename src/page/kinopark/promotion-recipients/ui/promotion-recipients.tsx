import { useHeader } from '@shared/hooks/use-header';
import { Badge, Flex, Table, Tag } from 'antd';
import { useEffect, useMemo, useRef, useState } from 'react';
import dayjs from 'dayjs';
import { FORMATEDDATE } from '@shared/config/formated';
import api from '@shared/services/axios';
import { useQuery } from '@tanstack/react-query';
import { ApplicationPosterDrawer } from '@widgets/application-poster-drawer';
import { Button } from '@shared/ui/button';

import { FilterPanel } from '@widgets/filter-panel/ui/filter-panel-component';
import { FilterButton } from '@shared/ui/filter-button';

const stateWeight: Record<string, number> = { Sent: 0, Used: 1, Expired: 2 };
const byState = (a?: string, b?: string) =>
  (stateWeight[a ?? ''] ?? 99) - (stateWeight[b ?? ''] ?? 99);

/* ========== справочники/цвета ========== */
const PromotionStateColor = {
  SentNotUsed: '#E4E6ED',
  Used: 'success',
  Expired: 'error',
} as const;

/* ========== утилиты фильтрации ========== */
const isFilled = (v: any) => v !== null && v !== undefined && v !== '';
const compactObject = <T extends Record<string, any>>(obj: T): T =>
  Object.keys(obj).reduce((acc, k) => {
    const v = obj[k as keyof T];
    if (isFilled(v)) (acc as any)[k] = v;
    return acc;
  }, {} as T);

/* ========== поля панели фильтров ========== */
type RecipientsFilterKeys =
  | 'FullName'
  | 'State'
  | 'Email'
  | 'PhoneNumber'
  | 'Gender'
  | 'BirthdayeStart'
  | 'BirthdayeEnd'
  | 'CreatedDateStart'
  | 'CreatedDateEnd'
  | 'ModifiedDateStart'
  | 'ModifiedDateEnd';

// предположим, что enum'ы такие (подстрой под бэк при необходимости)
const stateOptions = [
  { label: 'Sent not used', value: '1' },
  { label: 'Used', value: '2' },
  { label: 'Expired', value: '3' },
];

const filterFields = [
  { type: 'text', name: 'FullName' as const, label: 'Full Name', placeholder: 'Name...' },
  {
    type: 'select',
    name: 'State' as const,
    label: 'Promo State',
    options: stateOptions,
    showSearch: true,
  },
  { type: 'text', name: 'Email' as const, label: 'Email', placeholder: 'user@mail.com' },
  { type: 'text', name: 'PhoneNumber' as const, label: 'Phone number' },
];

/* ========== колонки таблицы ========== */
const columns = [
  { title: 'Full Name', dataIndex: 'FullName' },
  { title: 'Phone Number', dataIndex: 'PhoneNumber' },
  {
    title: 'Recipients Date',
    dataIndex: 'RecipientsDate',
    render: (text: string) => dayjs(text).format(FORMATEDDATE.DATE),
    // @ts-ignore
    sorter: (a, b) => dayjs(a.RecipientsDate).valueOf() - dayjs(b.RecipientsDate).valueOf(),
    sortDirections: ['descend', 'ascend'],
  },
  { title: 'Promocode', dataIndex: 'PromotionCode' },
  {
    title: 'Email State',
    dataIndex: 'EmailState',
    render: (text: string) => <Tag color={text === 'Sent' ? '#addccfff' : 'error'}>{text}</Tag>,
    // @ts-ignore
    sorter: (a, b) => byState(a.EmailState, b.EmailState),
  },
  {
    title: 'Promo State',
    dataIndex: 'PromotionState',
    render: (text: keyof typeof PromotionStateColor) => (
      <Tag color={PromotionStateColor[text]}>{text === 'SentNotUsed' ? 'Sent not used' : text}</Tag>
    ),
    // @ts-ignore
    sorter: (a, b) => byState(a.PromotionState, b.PromotionState),
  },
  {
    title: 'Promo Use Date',
    dataIndex: 'PromoUseDate ',
    render: (text: string) => dayjs(text).format(FORMATEDDATE.DATE),
    // @ts-ignore
    sorter: (a, b) => dayjs(a.PromoUseDate).valueOf() - dayjs(b.PromoUseDate).valueOf(),
    sortDirections: ['descend', 'ascend'],
  },
];

export const PromotionRecipients = () => {
  const { setTitle, setTitleHandleBack, setHandleBack } = useHeader();
  const [open, setOpen] = useState(false);

  // 👇 состояние фильтров для API/панели
  const [filters, setFilters] = useState<Partial<Record<RecipientsFilterKeys, any>>>({});

  // UI: открытие панели + якорь над таблицей
  const [isFiltersOpen, setFiltersOpen] = useState(false);
  const tableWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setTitle('Promotion Recipients');
    setTitleHandleBack('');
    setHandleBack(() => {});
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: ['promotion-recipients', compactObject(filters)],
    queryFn: async () => {
      const toIso = (d?: any) => (isFilled(d) ? dayjs(d).toISOString() : null);

      const body = {
        Filter: {
          FullName: filters.FullName ?? null,
          State: filters.State ?? null, // enum PromoCodeApplicationState
          Email: filters.Email ?? null,
          PhoneNumber: filters.PhoneNumber ?? null,
          Gender: filters.Gender ?? null, // enum Gender
          BirthdayeStart: toIso(filters.BirthdayeStart),
          BirthdayeEnd: toIso(filters.BirthdayeEnd),
          CreatedDateStart: toIso(filters.CreatedDateStart),
          CreatedDateEnd: toIso(filters.CreatedDateEnd),
          ModifiedDateStart: toIso(filters.ModifiedDateStart),
          ModifiedDateEnd: toIso(filters.ModifiedDateEnd),
          Paging: { PageNumber: 0, ItemCount: 200 },
        },
      };

      const { data } = await api.post('/kinoparkpromo/getpromocodeapplications', body);
      return data.Data;
    },
  });

  const onclose = () => setOpen(false);

  // для badge: считаем активные поля (true/false учитываем, пустую строку — нет)
  const activeFiltersCount = useMemo(
    () => Object.values(filters).filter(isFilled).length,
    [filters],
  );

  return (
    <Flex vertical>
      <ApplicationPosterDrawer open={open} onClose={onclose} />

      {/* панель управления */}
      <Flex
        justify="space-between"
        align="center"
        style={{ marginBottom: '16px', marginTop: '16px' }}
      >
        <Badge count={activeFiltersCount} offset={[8, -2]}>
          <FilterButton open={isFiltersOpen} onClick={() => setFiltersOpen((v) => !v)} />
        </Badge>
        <Button onClick={() => setOpen(true)} title="Aplication Poster" />
      </Flex>

      {/* таблица + якорь для панельки */}
      <div ref={tableWrapRef} style={{ position: 'relative' }}>
        <Table
          rowKey="Id"
          style={{ width: '100%' }}
          // @ts-ignore
          columns={columns}
          dataSource={data?.Items}
          loading={isLoading}
          scroll={{ y: 110 * 5 }}
        />

        {/* наша портальная панель фильтров “над” таблицей */}
        <FilterPanel<RecipientsFilterKeys>
          open={isFiltersOpen}
          onClose={() => setFiltersOpen(false)}
          // @ts-ignore
          anchorRef={tableWrapRef}
          values={filters}
          // @ts-ignore
          fields={filterFields}
          onApply={(next) => {
            // мержим только заполненные, но false/0 допускаем
            const cleaned = compactObject(next);
            setFilters((prev) => ({ ...prev, ...cleaned }));
            setFiltersOpen(false);
          }}
          onReset={() => setFilters({})}
          zIndex={2000}
        />
      </div>
    </Flex>
  );
};
