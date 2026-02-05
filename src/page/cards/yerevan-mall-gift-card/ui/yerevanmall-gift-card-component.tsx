import { FC, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { Badge, DatePickerProps, Flex, Table, TableColumnsType, Tag } from 'antd';
import dayjs from 'dayjs';

import { FORMATEDDATE } from '@shared/config/formated';
import { useQuery } from '@tanstack/react-query';
import { getYMGiftCards } from '@entities/cards/api/cards-api';
import { YMGiftCards } from '@entities/cards/api/cards-api-types';
import { useHeader } from '@shared/hooks/use-header';
import { ViewCardButton } from '@features/cards/ViewCardButton';
import { YmCardsDrawer } from '@widgets/ym-crads-drawer';
import { DatePicker } from '@shared/ui/date-picker';
import { FilterPanel } from '@widgets/filter-panel/ui/filter-panel-component';
import type { FieldConfig } from '@widgets/filter-panel/ui/filter-panel-types';
import { FilterButton } from '@shared/ui/filter-button';
import { SearchInput } from '@shared/ui/search-input';
import { RangePickerProps } from 'antd/es/date-picker';

export const StatusTypeDelivery = {
  5: 'Delivered',
  4: 'Courier En Route',
  3: 'Picked',
  2: 'Ready to Ship',
  1: 'Order Needed',
} as const;

export const StatusType = {
  1: 'Order Needed',
  4: 'Ready to Pick',
  5: 'Picked',
} as const;

export const ColorDeliveryStatus = {
  1: 'error',
  2: 'processing',
  4: 'warning',
  5: 'success',
} as const;

export const PaymentRequestStatuses = {
  1: 'Created',
  2: 'Pending',
  3: 'Confirm',
  4: 'Rejected',
  5: 'Frozen',
  6: 'ExternalError',
  7: 'InternalError',
  8: 'Refunded',
  9: 'NotRefund',
} as const;

const ColorPaymentRequestStatuses = {
  1: 'success',
  2: 'warning',
  8: 'Refunded',
} as const;

const stateWeight: Record<string, number> = {
  Created: 1,
  Pending: 2,
  Confirm: 3,
  Rejected: 4,
  Frozen: 5,
  ExternalError: 6,
  InternalError: 7,
  Refunded: 8,
  NotRefund: 8,
};
const byState = (a?: string, b?: string) =>
  (stateWeight[a ?? ''] ?? 99) - (stateWeight[b ?? ''] ?? 99);

type Row = YMGiftCards & {
  Id?: string;
  TransactionStatus?: keyof typeof PaymentRequestStatuses | null;
  DeliverToRecipient?: boolean | string | null;
  DeliveryStatus?: keyof typeof StatusTypeDelivery | keyof typeof StatusType | null;
};

const deliveryStatusWeight: Record<string, number> = {
  '1': 1,
  '2': 2,
  '3': 3,
  '4': 4,
  '5': 5,
};

const getDeliverToRecipientWeight = (value: Row['DeliverToRecipient']) => {
  if (typeof value === 'boolean') {
    return value ? 1 : 0;
  }
  if (typeof value === 'string') {
    return value.toLowerCase() === 'true' || value === '1' ? 1 : 0;
  }
  return 0;
};

const getDeliveryStatusWeight = (value: Row['DeliveryStatus']) => {
  if (value == null) {
    return 99;
  }
  const key = String(value);
  return deliveryStatusWeight[key] ?? 99;
};

const normalizeTransactionStatusKey = (
  status: Row['TransactionStatus'],
): keyof typeof PaymentRequestStatuses | undefined => {
  if (status === null || status === undefined) {
    return undefined;
  }

  if (typeof status === 'number') {
    return status as keyof typeof PaymentRequestStatuses;
  }

  if (typeof status === 'string') {
    const numeric = Number(status);

    if (!Number.isNaN(numeric) && numeric in PaymentRequestStatuses) {
      return numeric as keyof typeof PaymentRequestStatuses;
    }

    const matchedEntry = Object.entries(PaymentRequestStatuses).find(
      ([, label]) => label === status,
    );

    if (matchedEntry) {
      return Number(matchedEntry[0]) as keyof typeof PaymentRequestStatuses;
    }
  }

  return undefined;
};

const normalizeTransactionStatusLabel = (status: Row['TransactionStatus']) => {
  const key = normalizeTransactionStatusKey(status);

  if (key !== undefined) {
    return PaymentRequestStatuses[key];
  }

  return typeof status === 'string' ? status : undefined;
};

const getTransactionStatusColor = (status: Row['TransactionStatus']) => {
  const key = normalizeTransactionStatusKey(status);

  if (key !== undefined && key in ColorPaymentRequestStatuses) {
    return ColorPaymentRequestStatuses[key as keyof typeof ColorPaymentRequestStatuses];
  }

  return undefined;
};

export const YerevanMallGiftCard: FC = () => {
  const { setTitle, setTitleHandleBack, setHandleBack } = useHeader();

  const [openDrawer, setOpenDrawer] = useState(false);
  const [openId, setOpenId] = useState('');
  const [filters, setFilter] = useState<YMGiftCards>({
    DeliveryStatus: null,
    DeliverToRecipient: null,
    TransactionStatus: null,
    Paging: {
      PageNumber: 0,
      ItemCount: 200,
    },
  });
  const [isFiltersOpen, setFiltersOpen] = useState(false);
  const tableWrapRef = useRef<HTMLDivElement>(null);

  const onOpen = (id: string) => {
    setOpenId(id);
    setOpenDrawer(true);
  };

  const columns: TableColumnsType<Row> = [
    {
      title: 'Buyer',
      dataIndex: 'BuyerLastName',
      key: 'BuyerLastName',
    },
    {
      title: 'Buyer Phone Number',
      dataIndex: 'BuyerPhoneNumber',
      key: 'BuyerPhoneNumber',
    },
    {
      title: 'Recipient',
      dataIndex: 'Recipient',
      key: 'Recipient',
      // @ts-ignore
      render: (text: string, obj: YMGiftCards) =>
        `${obj.RecipientFirstName} ${obj.RecipientLastName}`,
    },
    {
      title: 'Create Date',
      dataIndex: 'CreationDateFrom',
      key: 'CreateDate',
      render: (text: string) => dayjs(text).format(FORMATEDDATE.DATE),
      sorter: (a, b) =>
        dayjs(a.CreationDateFrom ?? 0).valueOf() - dayjs(b.CreationDateFrom ?? 0).valueOf(),
    },
    {
      title: 'Transaction Status',
      dataIndex: 'TransactionStatus',
      key: 'TransactionStatus',
      render: (status: Row['TransactionStatus']) => (
        <Tag color={getTransactionStatusColor(status)}>
          {normalizeTransactionStatusLabel(status)}
        </Tag>
      ),
      sorter: (a, b) =>
        byState(
          normalizeTransactionStatusLabel(a.TransactionStatus),
          normalizeTransactionStatusLabel(b.TransactionStatus),
        ),
    },
    {
      title: 'Delivery',
      dataIndex: 'DeliverToRecipient',
      key: 'Delivery',
      width: 90,

      render: (transactionStatus: Row['DeliverToRecipient']) => {
        const isDelivered =
          typeof transactionStatus === 'boolean'
            ? transactionStatus
            : typeof transactionStatus === 'string'
            ? transactionStatus.toLowerCase() === 'true' || transactionStatus === '1'
            : false;

        return <Tag color={isDelivered ? 'success' : 'error'}>{isDelivered ? 'Yes' : 'No'}</Tag>;
      },
      sorter: (a, b) =>
        getDeliverToRecipientWeight(a.DeliverToRecipient) -
        getDeliverToRecipientWeight(b.DeliverToRecipient),
    },
    {
      title: 'Status',
      dataIndex: 'DeliveryStatus',
      key: 'DeliveryStatus',
      width: 150,
      //@ts-ignore
      render: (status: string, card: Row) => (
        // @ts-ignore
        <Tag color={ColorDeliveryStatus[status]}>
          {/* @ts-ignore */}
          {card.DeliverToRecipient ? StatusTypeDelivery[status] : StatusType[status]}
        </Tag>
      ),
      sorter: (a, b) =>
        getDeliveryStatusWeight(a.DeliveryStatus) - getDeliveryStatusWeight(b.DeliveryStatus),
    },
    {
      title: 'Actions',
      dataIndex: 'Actions',
      key: 'Actions',
      width: 90,
      // @ts-ignore
      render: (value, obj) => <ViewCardButton onClick={() => onOpen(obj.Id)} />,
    },
  ];

  const cleanedFilters = useMemo(() => {
    const next: Record<string, any> = { ...filters };
    if (typeof next.DeliverToRecipient === 'boolean') {
      next.DeliverToRecipient = next.DeliverToRecipient ? 'true' : 'false';
    }
    Object.keys(next).forEach((key) => {
      if (key !== 'Paging' && (next[key] === null || next[key] === undefined || next[key] === '')) {
        delete next[key];
      }
    });
    return next as YMGiftCards;
  }, [filters]);

  const { data, isLoading } = useQuery({
    queryKey: ['ym-dgft-cards', cleanedFilters],
    queryFn: () => getYMGiftCards({ filters: cleanedFilters }),
  });

  const deliveryStatusOptions = useMemo(() => {
    const pairs = Object.entries({ ...StatusTypeDelivery, ...StatusType });
    const seen = new Map<string, string>();
    pairs.forEach(([value, label]) => {
      if (!seen.has(value)) {
        seen.set(value, label as string);
      }
    });
    return Array.from(seen.entries()).map(([value, label]) => ({
      value,
      label,
    }));
  }, []);

  const transactionStatusOptions = useMemo(
    () =>
      Object.entries(PaymentRequestStatuses).map(([value, label]) => ({
        value,
        label,
      })),
    [],
  );

  type GiftCardFilterKeys = 'DeliveryStatus' | 'DeliverToRecipient' | 'TransactionStatus';

  const filterFields: FieldConfig<GiftCardFilterKeys>[] = useMemo(
    () => [
      {
        type: 'select' as const,
        name: 'DeliveryStatus' as const,
        label: 'Status',
        options: deliveryStatusOptions,
      },
      {
        type: 'select' as const,
        name: 'DeliverToRecipient' as const,
        label: 'Delivery',
        options: [
          { label: 'Yes', value: 'true' },
          { label: 'No', value: 'false' },
        ],
      },
      {
        type: 'select' as const,
        name: 'TransactionStatus' as const,
        label: 'Transaction Status',
        options: transactionStatusOptions,
      },
    ],
    [deliveryStatusOptions, transactionStatusOptions],
  );

  const activeFiltersCount = useMemo(() => {
    const { DeliveryStatus, DeliverToRecipient, TransactionStatus } = filters;
    return [DeliveryStatus, DeliverToRecipient, TransactionStatus].filter(
      (v) => v !== null && v !== undefined && v !== '',
    ).length;
  }, [filters]);

  useEffect(() => {
    setTitle('YM gift Card');
    setTitleHandleBack('');
    setHandleBack(() => {});
  }, []);

  const onClose = () => {
    setOpenDrawer(false);
  };

  const handleSearch = useCallback((val: string) => {
    setFilter((prev) => ({
      ...prev,
      SearchPhrase: val,
      Paging: prev.Paging ? { ...prev.Paging, PageNumber: 0 } : prev.Paging,
    }));
  }, []);

  const onChange = (value: DatePickerProps['value'] | RangePickerProps['value']) => {
    const [dateFrom, dateTo] = Array.isArray(value) ? value : [];

    setFilter((filters) => ({
      ...filters,
      CreationDateFrom: dateFrom ? dayjs(dateFrom).toISOString() : null,
      CreationDateTo: dateTo ? dayjs(dateTo).toISOString() : null,
      Paging: filters.Paging ? { ...filters.Paging, PageNumber: 0 } : filters.Paging,
    }));
  };

  return (
    <Flex vertical>
      <YmCardsDrawer open={openDrawer} onClose={onClose} cardId={openId} />
      <Flex gap="middle">
        <Flex
          style={{ width: '100%', marginBottom: '16px', marginTop: '16px' }}
          justify="space-between"
          align="center"
        >
          <Flex gap="small" align="center">
            <SearchInput placeholder="Search by buyer name/number" onSearch={handleSearch} />
            <Badge count={activeFiltersCount} offset={[8, -2]}>
              <FilterButton onClick={() => setFiltersOpen(true)} />
            </Badge>
          </Flex>
          <Flex>
            <DatePicker onChange={onChange} />
          </Flex>
        </Flex>
      </Flex>
      <div ref={tableWrapRef} style={{ position: 'relative' }}>
        <Table<Row>
          rowKey="Id"
          loading={isLoading}
          columns={columns}
          dataSource={(data?.Items as Row[]) ?? []}
          scroll={{ y: 105 * 5 }}
        />

        <FilterPanel<GiftCardFilterKeys>
          open={isFiltersOpen}
          onClose={() => setFiltersOpen(false)}
          anchorRef={tableWrapRef as RefObject<HTMLElement>}
          values={{
            DeliveryStatus: (filters.DeliveryStatus as string | null) ?? null,
            DeliverToRecipient:
              typeof filters.DeliverToRecipient === 'boolean'
                ? filters.DeliverToRecipient
                  ? 'true'
                  : 'false'
                : (filters.DeliverToRecipient as string | null) ?? null,
            TransactionStatus: (filters.TransactionStatus as string | null) ?? null,
          }}
          fields={filterFields}
          onApply={(next) => {
            setFilter((prev) => ({
              ...prev,
              ...next,
              Paging: prev.Paging ? { ...prev.Paging, PageNumber: 0 } : prev.Paging,
            }));
            setFiltersOpen(false);
          }}
          onReset={() => {
            setFilter((prev) => ({
              ...prev,
              DeliveryStatus: null,
              DeliverToRecipient: null,
              TransactionStatus: null,
              Paging: prev.Paging ? { ...prev.Paging, PageNumber: 0 } : prev.Paging,
            }));
          }}
          zIndex={2000}
        />
      </div>
    </Flex>
  );
};
