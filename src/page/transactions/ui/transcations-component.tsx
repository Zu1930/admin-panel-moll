import { useEffect, useMemo, useRef, useState } from 'react';
import { Badge, Flex, Table, Tag, type DatePickerProps } from 'antd';
import type { RangePickerProps } from 'antd/es/date-picker';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';

import { TransitionDrawer } from '@widgets/transition-drawer';
import { FORMATEDDATE } from '@shared/config/formated';
import { useHeader } from '@shared/hooks/use-header';
import { Button } from '@shared/ui/button';
import { DatePicker } from '@shared/ui/date-picker';

import type { Filters } from '@entities/transactions/types/transaction-types';
import { getTransactions } from '@entities/transactions/api/transactions-api';
import { RenderTextWithTooltip } from '@shared/lib/table-renders';
import api from '@shared/services/axios';
import { FilterPanel } from '@widgets/filter-panel/ui/filter-panel-component';
import type { FieldConfig } from '@widgets/filter-panel/ui/filter-panel-types';
import { FilterButton } from '@shared/ui/filter-button';
import { useParams } from 'react-router';

/* словари */
const TransactionType = {
  '1': 'Kinopark',
  '2': 'Kid deposit',
  '3': 'Gift card',
  '4': 'Club card service',
} as const;

const ApplicationType = {
  '1': 'App',
  '2': 'Kinopark Web',
  '3': 'Terminal',
} as const;

const StatusType = {
  '1': { text: 'Created', color: 'success' },
  '2': { text: 'Pending', color: 'gold' },
  '3': { text: 'Confirm', color: 'success' },
  '4': { text: 'Rejected', color: 'error' },
  '5': { text: 'Frozen', color: 'processing' },
  '6': { text: 'Refound', color: 'purple' },
} as const;

/* колонки */
const colums = [
  { title: 'User', dataIndex: 'User', key: 'User' },
  {
    title: 'User ID',
    dataIndex: 'UserId',
    key: 'UserId',
    render: (v: string) => RenderTextWithTooltip(v),
  },
  {
    title: 'Created',
    dataIndex: 'CreationDate',
    key: 'CreationDate',
    render: (t: string) => dayjs(t).format(FORMATEDDATE.DATE),
    // client-side сортировка по дате
    // @ts-ignore
    sorter: (a, b) => dayjs(a.CreationDate).valueOf() - dayjs(b.CreationDate).valueOf(),
    sortDirections: ['descend', 'ascend'],
    defaultSortOrder: 'descend',
  },
  {
    title: 'Transaction Id',
    dataIndex: 'Id',
    key: 'Id',
    render: (v: string) => RenderTextWithTooltip(v),
  },
  {
    title: 'Order Id',
    dataIndex: 'OrderId',
    key: 'OrderId',
    render: (v: string) => RenderTextWithTooltip(v),
  },
  {
    title: 'Platform',
    dataIndex: 'ApplicationType',
    key: 'ApplicationType',
    render: (t: keyof typeof ApplicationType) => ApplicationType[t],
  },
  {
    title: 'Type',
    dataIndex: 'Type',
    key: 'Type',
    render: (t: keyof typeof TransactionType) => TransactionType[t],
  },
  { title: 'Amount', dataIndex: 'Amount', key: 'Amount', render: (a: string) => a + '֏' },
  {
    title: 'Status',
    dataIndex: 'Status',
    key: 'Status',
    render: (s: keyof typeof StatusType) => (
      <Tag color={StatusType[s]?.color || 'default'}>{StatusType[s]?.text}</Tag>
    ),
  },
];

/* типы */
interface Item {
  Id: string;
  User: string;
  UserId: string;
  Amount: string;
  Type: string | number;
  Status: string;
  PaymentRequestGroupId: string;
  OrderId: string;
}

/* поля фильтра */
type TxFilterKeys = 'Status' | 'ApplicationType' | 'Type' | 'PaymentType';

const filterFields: FieldConfig<TxFilterKeys>[] = [
  {
    type: 'select' as const,
    name: 'Status' as const,
    label: 'Status',
    options: [
      { label: 'Created', value: '1' },
      { label: 'Pending', value: '2' },
      { label: 'Confirm', value: '3' },
      { label: 'Rejected', value: '4' },
      { label: 'Frozen', value: '5' },
      { label: 'Refound', value: '6' },
    ],
  },
  {
    type: 'select' as const,
    name: 'ApplicationType' as const,
    label: 'Platform',
    options: [
      { label: 'App', value: '1' },
      { label: 'Kinopark Web', value: '2' },
      { label: 'Terminal', value: '3' },
    ],
  },
  {
    type: 'select' as const,
    name: 'Type' as const,
    label: 'Type',
    options: [
      { label: 'Kinopark', value: '1' },
      { label: 'Kid deposit', value: '2' },
      { label: 'Gift card', value: '3' },
      { label: 'Club card service', value: '4' },
    ],
  },
  {
    type: 'select' as const,
    name: 'PaymentType' as const,
    label: 'Payment Method',
    options: [
      { label: 'Card', value: '1' },
      { label: 'MALLCLUBCARD', value: '2' },
      { label: 'Idram', value: '5' },
    ],
  },
];

/** размеры страниц для пагинации */
const PAGE_SIZES = [10, 20, 50, 100, 125, 250, 500, 1000] as const;

export const Transactions = () => {
  const { setTitle, setTitleHandleBack, setHandleBack } = useHeader();
  const [openDrawer, setOpenDrawer] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);

  const { UserId } = useParams();

  const [filters, setFilters] = useState<Filters>({
    // оставляю твой дефолт 1000 (есть в списке)

    Paging: { PageNumber: 0, ItemCount: 20 },
  });

  // состояние панели фильтров + контейнер для позиционирования панели
  const [isFiltersOpen, setFiltersOpen] = useState(false);
  const tableWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setTitle('Transactions');
    setTitleHandleBack('');
    setHandleBack(() => {});

    if (UserId) {
      setFilters((prev) => ({ UserId, ...prev }));
    }
  }, [setTitle, setTitleHandleBack, setHandleBack, UserId]);

  const onChange = (value: DatePickerProps['value'] | RangePickerProps['value']) => {
    const [dateFrom, dateTo] = Array.isArray(value) ? value : [];
    setFilters((prev) => ({
      ...prev,
      CreationDateFrom: dateFrom ? dayjs(dateFrom).toISOString() : null,
      CreationDateTo: dateTo ? dayjs(dateTo).toISOString() : null,
      Paging: prev.Paging ? { ...prev.Paging, PageNumber: 0 } : prev.Paging,
    }));
  };

  const { data, isLoading } = useQuery({
    queryKey: ['transactions-items', filters],
    queryFn: () => getTransactions(cleanFiltersForApi(filters)),
  });

  const total = data?.TotalCount ?? data?.Items?.length ?? 0;

  const handleRowClick = (record: Item) => {
    setSelectedItem(record);
    setOpenDrawer(true);
  };
  const onClose = () => setOpenDrawer(false);

  const onHandleDownload = async () => {
    try {
      const response = await api.post(
        '/User/DownloadTransactionHistoryReportExcel',
        {},
        { responseType: 'blob' },
      );
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'transaction-report.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Ошибка при скачивании отчета:', error);
    }
  };

  // счётчик активных фильтров (кроме дат/пейджинга)
  const activeFiltersCount = useMemo(() => {
    const f: any = { ...filters };
    delete f.Paging;
    delete f.CreationDateFrom;
    delete f.CreationDateTo;
    return Object.values(f).filter((v) =>
      Array.isArray(v) ? v.length > 0 : v !== '' && v !== undefined && v !== null && v !== false,
    ).length;
  }, [filters]);

  // Очистка null значений перед отправкой в API
  const cleanFiltersForApi = (f: Filters): Filters => {
    const cleaned: any = { ...f };
    // Удаляем null значения, но сохраняем Paging
    Object.keys(cleaned).forEach((k) => {
      if (k !== 'Paging' && cleaned[k] === null) {
        delete cleaned[k];
      }
    });
    return cleaned;
  };

  const mergeAppliedFilters = (
    prev: Filters,
    next: Partial<Record<TxFilterKeys, any>>,
  ): Filters => {
    // Применяем фильтры: null значения остаются, чтобы можно было очистить фильтр
    return {
      ...prev,
      ...next,
      Paging: prev.Paging ? { ...prev.Paging, PageNumber: 0 } : prev.Paging,
    };
  };

  const clearKeys = <T extends string>(obj: Filters, keys: T[]): Filters => {
    const clone = { ...obj } as any;
    // Устанавливаем null вместо удаления, чтобы FilterPanel правильно отображал состояние
    keys.forEach((k) => {
      clone[k] = null;
    });
    if (clone.Paging) clone.Paging = { ...clone.Paging, PageNumber: 0 };
    return clone;
  };

  return (
    <Flex vertical style={{ height: '100%', minHeight: '100vh' }}>
      {selectedItem && (
        <TransitionDrawer open={openDrawer} transartion={selectedItem} onClose={onClose} />
      )}

      <Flex
        gap="small"
        justify="space-between"
        align="center"
        style={{ marginBottom: '16px', marginTop: '16px' }}
      >
        <Badge count={activeFiltersCount} offset={[8, -2]}>
          <FilterButton onClick={() => setFiltersOpen(true)} />
        </Badge>
        <Flex gap="small" align="center">
          <DatePicker onChange={onChange} />
          <Button title="Export to Excel" onClick={onHandleDownload} />
        </Flex>
      </Flex>

      {/* контейнер таблицы — якорь для портальной панели */}
      <div
        ref={tableWrapRef}
        style={{
          position: 'relative',
          flex: 1,
          minHeight: 0,
        }}
      >
        <Table
          style={{ width: '100%' }}
          // @ts-ignore
          columns={colums}
          loading={isLoading}
          dataSource={data?.Items}
          rowKey="Id"
          onRow={(record: Item) => ({ onClick: () => handleRowClick(record) })}
          // scroll={{ y: tableY }}
          pagination={{
            current: (filters.Paging?.PageNumber ?? 0) + 1, // анtd — 1-based
            pageSize: filters.Paging?.ItemCount ?? PAGE_SIZES[2],
            total,
            showSizeChanger: true,
            pageSizeOptions: [...PAGE_SIZES],
            showTotal: (t, [from, to]) => `${from}-${to} of ${t}`,
            onChange: (page, pageSize) => {
              setFilters((prev) => ({
                ...prev,
                Paging: { PageNumber: page - 1, ItemCount: pageSize },
              }));
            },
          }}
        />

        <FilterPanel<TxFilterKeys>
          open={isFiltersOpen}
          onClose={() => setFiltersOpen(false)}
          anchorRef={tableWrapRef as React.RefObject<HTMLElement>}
          values={{
            Status: filters.Status ?? null,
            ApplicationType: filters.ApplicationType ?? null,
            Type: filters.Type ?? null,
            PaymentType: filters.PaymentType ?? null,
          }}
          fields={filterFields}
          onApply={(next) => {
            setFilters((prev) => mergeAppliedFilters(prev, next));
            setFiltersOpen(false);
          }}
          onReset={() => {
            setFilters((prev) =>
              clearKeys(prev, ['Status', 'ApplicationType', 'Type', 'PaymentType']),
            );
          }}
          zIndex={2000}
        />
      </div>
    </Flex>
  );
};
