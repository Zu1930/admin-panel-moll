// import api from '@shared/services/axios';
// import { Drawer } from '@shared/ui/drawer';
// import { useQuery } from '@tanstack/react-query';

// import { Descriptions, Typography } from 'antd';
// import type { DescriptionsProps } from 'antd';
// import dayjs from 'dayjs';
// import { FC } from 'react';

// type SectionData = Record<string, unknown>;
// type Payload = { Request?: SectionData; Response?: SectionData };

// const { Text } = Typography;

// const toLabel = (key: string) =>
//   key
//     .replace(/Id$/, 'ID')
//     .replace(/([a-z])([A-Z])/g, '$1 $2')
//     .replace(/^./, (s) => s.toUpperCase());

// const isIsoDate = (v: string) => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(v);

// const fmtNumber = (n: number) =>
//   new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 4 }).format(n);

// const renderVal = (val: unknown) => {
//   if (val === null || val === undefined || val === '') return '—';

//   if (typeof val === 'boolean') return val ? 'true' : 'false';

//   if (typeof val === 'number') return fmtNumber(val);

//   if (typeof val === 'string') {
//     if (isIsoDate(val)) return dayjs(val).format('YYYY-MM-DD HH:mm:ss Z');
//     return val;
//   }

//   // массивы/объекты — как JSON, но компактно
//   try {
//     return <Text code>{JSON.stringify(val)}</Text>;
//   } catch {
//     return String(val);
//   }
// };

// const buildItems = (data?: SectionData): DescriptionsProps['items'] =>
//   data
//     ? Object.entries(data).map(([k, v]) => ({
//         key: k,
//         label: toLabel(k),
//         children: renderVal(v),
//       }))
//     : [];

// type Props = {
//   data: Payload;
//   column?: number;
//   bordered?: boolean;
// };

// export function RequestResponseDescriptions({ data, column = 1, bordered = true }: Props) {
//   return (
//     <>
//       {data?.Request && (
//         <Descriptions
//           title="Request"
//           size="small"
//           bordered={bordered}
//           column={column}
//           items={buildItems(data.Request)}
//           style={{ marginBottom: 16 }}
//         />
//       )}
//       {data?.Response && (
//         <Descriptions
//           title="Response"
//           size="small"
//           bordered={bordered}
//           column={column}
//           items={buildItems(data.Response)}
//         />
//       )}
//     </>
//   );
// }

// interface KidBonuceRawerProps {
//   open: boolean;
//   onClose: () => void;
//   balanceId: string;
// }

// export const KidBonuceRawer: FC<KidBonuceRawerProps> = ({ balanceId, onClose, open }) => {
//   const { data } = useQuery({
//     queryKey: ['bonus-info', balanceId],
//     queryFn: async () => {
//       const { data } = await api.post('/kid/GetKidBalanceRequestResponseById', { Id: balanceId });
//       return data.Data;
//     },
//   });

//   return (
//     <Drawer title="More" open={open} onClose={onClose}>
//       <RequestResponseDescriptions data={data} />
//     </Drawer>
//   );
// };

import api from '@shared/services/axios';
import { Drawer } from '@shared/ui/drawer';
import { useQuery } from '@tanstack/react-query';
import { Table, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { FC, ReactNode, useMemo } from 'react';

type SectionData = Record<string, unknown>;
type Payload = { Request?: SectionData; Response?: SectionData };
type KVRow = { key: string; label: string; value: ReactNode };

const { Text, Title } = Typography;

/* helpers */
const toLabel = (key: string) =>
  key
    .replace(/Id$/, 'ID')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/^./, (s) => s.toUpperCase());

const isIsoDate = (v: string) => /^\d{4}-\d{2}-\d{2}T/.test(v);
const fmtNumber = (n: number) =>
  new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 4 }).format(n);

const renderVal = (val: unknown): ReactNode => {
  if (val === null || val === undefined || val === '') return '—';
  if (typeof val === 'boolean') return val ? 'true' : 'false';
  if (typeof val === 'number') return fmtNumber(val);
  if (typeof val === 'string')
    return isIsoDate(val) ? dayjs(val).format('YYYY-MM-DD HH:mm:ss Z') : val;
  try {
    return <Text code>{JSON.stringify(val)}</Text>;
  } catch {
    return String(val);
  }
};

const toRows = (obj?: SectionData): KVRow[] =>
  obj
    ? Object.entries(obj).map(([k, v]) => ({ key: k, label: toLabel(k), value: renderVal(v) }))
    : [];

/* таблица без границ */
const BorderlessTable: FC<{ title: string; data?: SectionData }> = ({ title, data }) => {
  const rows = useMemo(() => toRows(data), [data]);

  const columns: ColumnsType<KVRow> = [
    {
      dataIndex: 'label',
      render: (t: string) => <Text type="secondary">{t}:</Text>,
      width: '40%',
    },
    {
      dataIndex: 'value',
      render: (v) => <Text style={{ wordBreak: 'break-word' }}>{v}</Text>,
    },
  ];

  return (
    <div
      style={{
        background: '#fff',
        borderRadius: 12,
        padding: 12,
        boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
        marginBottom: 16,
      }}
    >
      <Title level={5} style={{ margin: 0, padding: '4px 8px 12px' }}>
        {title}
      </Title>
      <Table<KVRow>
        rowKey="key"
        columns={columns}
        dataSource={rows}
        size="small"
        pagination={false}
        showHeader={false}
        // полоски и без границ
        bordered={false}
        rowClassName={(_, idx) => (idx % 2 ? 'row-alt' : 'row')}
        style={{ margin: 0 }}
      />
      <style>{`
        .row td { border: none !important; padding: 8px 12px !important; }
        .row-alt td { border: none !important; padding: 8px 12px !important; background: #FAFAFA; border-radius: 8px; }
        /* убираем разделители контейнера */
        .ant-table-container, .ant-table, .ant-table-cell, .ant-table-content { border: none !important; }
      `}</style>
    </div>
  );
};

export const RequestResponseTables: FC<{ data: Payload }> = ({ data }) => (
  <>
    {data?.Request && <BorderlessTable title="Request" data={data.Request} />}
    {data?.Response && <BorderlessTable title="Response" data={data.Response} />}
  </>
);

interface KidBonuceRawerProps {
  open: boolean;
  onClose: () => void;
  balanceId: string;
}

export const KidBonuceRawer: FC<KidBonuceRawerProps> = ({ balanceId, onClose, open }) => {
  const { data } = useQuery({
    queryKey: ['bonus-info', balanceId],
    queryFn: async () => {
      const { data } = await api.post('/kid/GetKidBalanceRequestResponseById', { Id: balanceId });
      return data.Data as Payload;
    },
  });

  return (
    <Drawer title="More" open={open} onClose={onClose}>
      {data && <RequestResponseTables data={data} />}
    </Drawer>
  );
};
