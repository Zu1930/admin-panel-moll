import React, { FC, useEffect, useMemo, useRef, useState } from 'react';
import { Flex, Table, Button as AntdButton } from 'antd';
import type { ColumnsType, TableProps } from 'antd/es/table';
import dayjs from 'dayjs';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { FORMATEDDATE } from '@shared/config/formated';
import { useHeader } from '@shared/hooks/use-header';
import api from '@shared/services/axios';
import { Button } from '@shared/ui/button';
import { useNavigate } from 'react-router';
import { Routes } from '@app/providers/router/route.config';
import editSvg from '../../../../../public/svg/edit-rectangle.svg';
import { DeletePromotionButton } from '@features/promotions-setup/ui/delete-button-component';

/* ================= helpers & types ================= */
type Row = {
  Id: string;
  PromotionsName: string;
  GiftsCount: number;
  WinnersCount: number;
  GiftsBalance: number;
  StartDate: string | null;
  DueDate: string | null;
  State: number | string; // 0|'Active', 1|'Inactive'
};

type ApiResponse = {
  Items: Row[];
  TotalCount?: number;
};

const toTs = (v?: string | null) => (v ? dayjs(v).valueOf() : 0);
const isActiveState = (v: number | string) => v === 0 || v === 'Active';

/* ======== Single Action Button (одна кнопка: Active | Decline) ======== */
const ActionButton: React.FC<{
  row: Row;
  isUpdating: boolean;
  lastId?: string;
  onUpdate: (id: string, state: 0 | 1) => void;
}> = ({ row, isUpdating, lastId, onUpdate }) => {
  const active = isActiveState(row.State);
  const [locked, setLocked] = useState(false); // блокируем кнопку сразу после клика

  // разблокируем при обновлении строки (после рефетча данные изменятся)
  useEffect(() => {
    setLocked(false);
  }, [row.Id, row.State]);

  const loading = isUpdating && lastId === row.Id;

  const baseStyle: React.CSSProperties = {
    padding: '2px 10px',
    borderRadius: 999,
    fontWeight: 500,
    background: '#fff',
  };

  const view = active
    ? {
        text: 'Decline',
        style: {
          ...baseStyle,
          color: '#e04141',
          border: '1px solid #ff807a',
          boxShadow: '0 8px 16px rgba(224,65,65,0.12)',
        } as React.CSSProperties,
        next: 1 as const, // -> Inactive
      }
    : {
        text: 'Active',
        style: {
          ...baseStyle,
          color: '#45b769',
          border: '1px solid #7be0b5',
          boxShadow: '0 8px 16px rgba(69,183,105,0.12)',
        } as React.CSSProperties,
        next: 0 as const, // -> Active
      };

  return (
    <AntdButton
      size="middle"
      loading={loading}
      disabled={locked}
      onClick={() => {
        setLocked(true); // мгновенная визуальная блокировка
        onUpdate(row.Id, view.next); // отправляем апдейт
      }}
      style={view.style}
    >
      {view.text}
    </AntdButton>
  );
};

/* ================= Page ================= */
export const PromotionSetup: FC = () => {
  const { setTitle, setTitleHandleBack, setHandleBack } = useHeader();
  const navigate = useNavigate();

  // pagination
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const { data, isLoading } = useQuery({
    queryKey: ['promotion-setup', page, pageSize],
    queryFn: async () => {
      const { data } = await api.post('/GiftPromotion/GetPromotionOverview', {
        Paging: { PageNumber: page - 1, ItemCount: pageSize },
      });
      return data.Data as ApiResponse;
    },
  });

  useEffect(() => {
    setTitle('Promotion Setup');
    setTitleHandleBack('');
    setHandleBack(() => {});
  }, [setHandleBack, setTitle, setTitleHandleBack]);

  /* ==== change state action ==== */
  const queryClient = useQueryClient();
  const {
    mutateAsync: updateState,
    // @ts-ignore
    isLoading: isUpdating,
    variables: lastVars,
  } = useMutation({
    mutationFn: async ({ id, state }: { id: string; state: 0 | 1 | 2 }) => {
      const { data } = await api.post('/GiftPromotion/UpdateGiftPromotionConfigurationState', {
        Id: id,
        State: state,
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['promotion-setup'] });
    },
  });

  const columns: ColumnsType<Row> = useMemo(
    () => [
      { title: 'Promotions Name', dataIndex: 'PromotionsName' },
      { title: 'Gift Count', dataIndex: 'GiftsCount' },
      { title: 'Winners Counts', dataIndex: 'WinnersCount' },
      { title: 'Gift Balance', dataIndex: 'GiftsBalance' },
      {
        title: 'Start Date',
        dataIndex: 'StartDate',
        render: (text?: string | null) => (text ? dayjs(text).format(FORMATEDDATE.DATE) : '—'),
        sorter: (a, b) => toTs(a.StartDate) - toTs(b.StartDate),
        sortDirections: ['descend', 'ascend'],
      },
      {
        title: 'Due Date',
        dataIndex: 'DueDate',
        render: (text?: string | null) => (text ? dayjs(text).format(FORMATEDDATE.DATE) : '—'),
        sorter: (a, b) => toTs(a.DueDate) - toTs(b.DueDate),
        sortDirections: ['descend', 'ascend'],
      },
      {
        title: 'State',
        dataIndex: 'State',
        width: 140,
        sorter: (a, b) => (isActiveState(a.State) ? 0 : 1) - (isActiveState(b.State) ? 0 : 1),
        sortDirections: ['descend', 'ascend'],
        render: (text: number | string) => {
          const active = isActiveState(text);
          return (
            <span
              style={{
                padding: '2px 10px',
                borderRadius: 999,
                border: `1px solid ${active ? '#95e5c6' : '#eee'}`,
                background: active ? '#eafaf2' : '#f7f7f7',
                color: active ? '#52c41a' : '#999',
                fontWeight: 500,
              }}
            >
              {active ? 'Active' : 'Inactive'}
            </span>
          );
        },
      },
      {
        title: 'Action',
        key: 'action',
        width: 200,
        render: (_, record) => (
          <Flex align="center" gap="small" justify="space-between">
            <ActionButton
              row={record}
              isUpdating={isUpdating}
              lastId={(lastVars as any)?.id}
              onUpdate={(id, state) => updateState({ id, state })}
            />
            <AntdButton
              type="text"
              icon={<img src={editSvg} onClick={() => onHandleOpenPageEdit(record.Id)} />}
            />
            <DeletePromotionButton bannerId={record.Id} />
          </Flex>
        ),
      },
    ],
    [isUpdating, lastVars, updateState],
  );

  // dynamic scroll height
  const containerRef = useRef<HTMLDivElement | null>(null);
  const toolbarRef = useRef<HTMLDivElement | null>(null);
  const [scrollY, setScrollY] = useState<number>(360);

  const recomputeHeights = () => {
    const container = containerRef.current;
    if (!container) return;

    const toolbarH = toolbarRef.current?.offsetHeight ?? 0;
    const theadH =
      container.querySelector('.ant-table-thead') instanceof HTMLElement
        ? (container.querySelector('.ant-table-thead') as HTMLElement).offsetHeight
        : 0;
    const paginationH =
      container.querySelector('.ant-table-pagination') instanceof HTMLElement
        ? (container.querySelector('.ant-table-pagination') as HTMLElement).offsetHeight
        : 56;

    const paddings = 16;
    const total = container.clientHeight;
    const bodyY = Math.max(160, total - toolbarH - theadH - paginationH - paddings);
    setScrollY(bodyY);
  };

  useEffect(() => {
    recomputeHeights();
    const ro = new ResizeObserver(recomputeHeights);
    if (containerRef.current) ro.observe(containerRef.current);
    window.addEventListener('resize', recomputeHeights);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', recomputeHeights);
    };
  }, [data, page, pageSize]);

  const onChange: TableProps<Row>['onChange'] = (pagination) => {
    if (pagination.current) setPage(pagination.current);
    if (pagination.pageSize) setPageSize(pagination.pageSize);
    // пересчёт после перерисовки
    setTimeout(recomputeHeights, 0);
  };
  // @ts-ignore
  const total = (data?.TotalCount ?? data?.Items?.length) || 0;
  const onHandleOpenPageCreate = () => navigate(Routes.CREATE_PROMOTION_SETUP);
  const onHandleOpenPageEdit = (value: string) =>
    navigate(`${Routes.CREATE_PROMOTION_SETUP}/${value}`);

  return (
    <Flex vertical ref={containerRef} style={{ height: '100%', minHeight: 0 }}>
      <Flex gap="middle" ref={toolbarRef}>
        <Flex
          style={{ width: '100%', marginBottom: 16, marginTop: 16 }}
          justify="flex-end"
          align="center"
        >
          <Button title="Create" onClick={onHandleOpenPageCreate} />
        </Flex>
      </Flex>

      <Table<Row>
        rowKey="Id"
        loading={isLoading}
        columns={columns}
        // @ts-ignore
        dataSource={data?.Items}
        onChange={onChange}
        pagination={{
          current: page,
          pageSize,
          total,
          showSizeChanger: true,
          pageSizeOptions: [10, 20, 50, 100],
          showTotal: (t, [s, e]) => `${s}–${e} из ${t}`,
        }}
        scroll={{ y: scrollY }}
      />
    </Flex>
  );
};
