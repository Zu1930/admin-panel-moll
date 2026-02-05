import { useMemo, useState } from 'react';
import { Card, Flex, Segmented, SegmentedProps, Statistic, Tag } from 'antd';
import type { SegmentedValue } from 'antd/es/segmented';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from 'recharts';

/* ===================== types from backend ===================== */

export type PaymentsByCategoriesDTO = {
  Type: number;
  PercentageOfTotal: string;
  TotalRevenue: string;
  Currency: string;
  DiffPercentage: string;
}[];

export type PaymentsByStatusesDTO = {
  PaymentCategory: number;
  PaymentByStatusItems: {
    Status: number;
    TotalCount: number;
    PercentageOfTotal: string;
  }[];
}[];

export type PaymentByCardTypesDTO = {
  PaymentCategory: number;
  PaymentByCardTypeItems: {
    CardTypes: number;
    TotalCount: number;
    TotalAmount: string;
    PercentageOfTotal: string;
  }[];
}[];

/* ===================== dictionaries ===================== */

const CATEGORY_LABEL: Record<number, string> = {
  1: 'KID',
  2: 'Kino',
  3: 'YM Gift Card',
  4: 'KP Gift Card',
};

const STATUS_LABEL: Record<number, string> = {
  1: 'Success',
  2: 'Processing',
  3: 'Pending',
  4: 'Declined',
  5: 'Canceled',
  6: 'Refunded',
  7: 'Chargeback',
  8: 'Error',
  9: 'Unknown',
};

const CARD_LABEL: Record<number, string> = {
  1: 'Bonus Card',
  2: 'Bank Card',
  3: 'Gift Card',
  4: 'IDram',
  8: 'Tellcell',
};

const COLORS = ['#4A7AF6', '#8559F0', '#3DB18B', '#E6AD3A', '#F46D6D', '#6B7280'];

/* helpers */
const toNumber = (v: string | number) => (typeof v === 'number' ? v : Number(v));
const hexToRgba = (hex: string, a = 0.35) => {
  const h = hex.replace('#', '');
  const n = parseInt(
    h.length === 3
      ? h
          .split('')
          .map((c) => c + c)
          .join('')
      : h,
    16,
  );
  const r = (n >> 16) & 255,
    g = (n >> 8) & 255,
    b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${a})`;
};

/* ===================== mapping ===================== */

function mapCategories(source: PaymentsByCategoriesDTO) {
  const items = source.map((p) => ({
    key: p.Type,
    label: CATEGORY_LABEL[p.Type] ?? `Category ${p.Type}`,
    percent: toNumber(p.PercentageOfTotal),
    amount: toNumber(p.TotalRevenue),
    currency: p.Currency,
  }));
  const total = items.reduce((acc, i) => acc + i.amount, 0);
  return { items, total, currency: items[0]?.currency ?? 'AMD' };
}

function mapStatuses(source: PaymentsByStatusesDTO, cat: number | 'all') {
  const rows =
    cat === 'all'
      ? source.flatMap((s) => s.PaymentByStatusItems)
      : source.find((s) => s.PaymentCategory === cat)?.PaymentByStatusItems ?? [];

  // убираем дубли по статусу: оставляем запись с максимальным TotalCount
  const byStatus = new Map<number, (typeof rows)[number]>();

  rows.forEach((r) => {
    const existed = byStatus.get(r.Status);
    if (!existed || r.TotalCount > existed.TotalCount) {
      byStatus.set(r.Status, r);
    }
  });

  const uniqueRows = Array.from(byStatus.values());

  // считаем общий total из уже "уникальных" строк
  const totalCount = uniqueRows.reduce((sum, r) => sum + r.TotalCount, 0);

  return uniqueRows
    .map((r) => {
      const count = r.TotalCount;
      const percent = totalCount ? (count / totalCount) * 100 : 0;

      return {
        key: r.Status,
        label: STATUS_LABEL[r.Status] ?? `Status ${r.Status}`,
        count,
        percent,
      };
    })
    .sort((a, b) => b.count - a.count);
}
function mapCardTypes(source: PaymentByCardTypesDTO, cat: number | 'all') {
  const rows =
    cat === 'all'
      ? source.flatMap((s) => s.PaymentByCardTypeItems)
      : source.find((s) => s.PaymentCategory === cat)?.PaymentByCardTypeItems ?? [];

  const byType = new Map<number, { count: number; amount: number; percent: number }>();
  rows.forEach((r) => {
    const prev = byType.get(r.CardTypes) ?? { count: 0, amount: 0, percent: 0 };
    byType.set(r.CardTypes, {
      count: prev.count + r.TotalCount,
      amount: prev.amount + toNumber(r.TotalAmount),
      percent: prev.percent + toNumber(r.PercentageOfTotal),
    });
  });

  return Array.from(byType, ([t, v]) => ({
    type: CARD_LABEL[t] ?? `Type ${t}`,
    count: v.count,
    amount: v.amount,
    percent: v.percent,
  })).sort((a, b) => b.amount - a.amount);
}

/* ===================== sub-charts ===================== */

function CategoriesBlock({ data }: { data: PaymentsByCategoriesDTO }) {
  const { items, total, currency } = useMemo(() => mapCategories(data), [data]);
  const pieData = items.map((i) => ({ name: i.label, value: i.amount }));

  return (
    <Flex justify="space-between" gap={32}>
      <div style={{ width: 420, height: 260 }}>
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={pieData}
              dataKey="value"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={2}
              label={{ fill: '#111827', fontWeight: 600, fontSize: 12 }} // <-- ЧЕРНЫЙ ТЕКСТ
              labelLine={false}
            >
              {pieData.map((_, idx) => (
                <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(v: number) => v.toLocaleString()} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <Flex vertical style={{ flex: 1 }} gap={12}>
        <Statistic title="Total revenue" value={total} suffix={currency} />
        {items.map((i, idx) => (
          <Card key={i.key} size="small" style={{ background: 'rgba(79,70,229,0.03)' }}>
            <Flex align="center" justify="space-between">
              <Flex align="center" gap={12}>
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    background: COLORS[idx % COLORS.length],
                  }}
                />
                <div>
                  <div style={{ fontWeight: 600 }}>{i.label}</div>
                  <div style={{ color: '#6b7280' }}>{i.percent}% of total revenue</div>
                </div>
              </Flex>
              <div style={{ textAlign: 'right', fontWeight: 700 }}>
                {i.amount.toLocaleString()} {i.currency}
              </div>
            </Flex>
          </Card>
        ))}
      </Flex>
    </Flex>
  );
}

function StatusesBlock({
  data,
  categoryFilter,
  onChangeCategory,
  categories,
}: {
  data: PaymentsByStatusesDTO;
  categoryFilter: number | 'all';
  onChangeCategory: (v: number | 'all') => void;
  categories: { value: number; label: string }[];
}) {
  const rows = useMemo(() => mapStatuses(data, categoryFilter), [data, categoryFilter]);
  const pieData = rows.map((r) => ({ name: r.label, value: r.percent }));

  return (
    <>
      <Flex justify="space-between" align="center" style={{ marginBottom: 12 }}>
        <div style={{ fontWeight: 600 }}>Transaction statuses</div>
        <Segmented
          size="large"
          options={[{ label: 'All categories', value: 'all' as const }, ...categories]}
          value={categoryFilter as SegmentedValue}
          onChange={(v) => onChangeCategory(v as any)}
        />
      </Flex>

      <Flex gap={32}>
        <div style={{ width: 420, height: 260 }}>
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={1}
                label={{ fill: '#111827', fontWeight: 600, fontSize: 12 }}
                labelLine={false}
              >
                {pieData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v: number) => `${v.toFixed(1)}%`} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <Flex vertical gap={12} style={{ flex: 1 }}>
          {rows.map((r, i) => (
            <Card key={r.key} size="small">
              <Flex align="center" justify="space-between">
                <Flex align="center" gap={12}>
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      background: COLORS[i % COLORS.length],
                    }}
                  />
                  <div>
                    <div style={{ fontWeight: 600 }}>{r.label}</div>
                    <div style={{ color: '#6b7280' }}>{r.percent.toFixed(1)}% of total</div>
                  </div>
                </Flex>
                <div style={{ fontWeight: 700 }}>{r.count.toLocaleString()}</div>
              </Flex>
            </Card>
          ))}
        </Flex>
      </Flex>
    </>
  );
}

function CardTypesBlock({
  data,
  categoryFilter,
  onChangeCategory,
  categories,
}: {
  data: PaymentByCardTypesDTO;
  categoryFilter: number | 'all';
  onChangeCategory: (v: number | 'all') => void;
  categories: { value: number; label: string }[];
}) {
  const rows = useMemo(() => mapCardTypes(data, categoryFilter), [data, categoryFilter]);

  return (
    <>
      <Flex justify="space-between" align="center" style={{ marginBottom: 12 }}>
        <div style={{ fontWeight: 600 }}>Payment methods</div>
        <Segmented
          size="large"
          options={[{ label: 'All categories', value: 'all' as const }, ...categories]}
          value={categoryFilter as SegmentedValue}
          onChange={(v) => onChangeCategory(v as any)}
        />
      </Flex>

      <div style={{ width: '100%', height: 300 }}>
        <ResponsiveContainer>
          <BarChart data={rows} barCategoryGap={24}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="type" />
            <YAxis
              yAxisId="left"
              orientation="left"
              tickFormatter={(n) => Number(n).toLocaleString()}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              tickFormatter={(n) => Number(n).toLocaleString()}
            />
            <Tooltip
              formatter={(v: any, name) =>
                name === 'amount' ? `${Number(v).toLocaleString()} AMD` : Number(v).toLocaleString()
              }
            />
            <Legend />

            {/* цветные столбцы по категориям */}
            <Bar yAxisId="right" dataKey="count" name="count">
              {rows.map((_, i) => (
                <Cell key={`count-${i}`} fill={COLORS[i % COLORS.length]} />
              ))}
            </Bar>
            <Bar yAxisId="left" dataKey="amount" name="amount">
              {rows.map((_, i) => (
                <Cell key={`amount-${i}`} fill={hexToRgba(COLORS[i % COLORS.length], 0.35)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <Flex wrap gap={12} style={{ marginTop: 16 }}>
        {rows.map((r, i) => (
          <Card key={r.type} style={{ flex: '1 1 300px' }}>
            <Flex justify="space-between" align="center">
              <Flex align="center" gap={8}>
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    background: COLORS[i % COLORS.length],
                  }}
                />
                <div style={{ fontWeight: 600 }}>{r.type}</div>
              </Flex>
              <Tag>{r.percent.toFixed(0)}%</Tag>
            </Flex>
            <div>
              Transactions: <b>{r.count.toLocaleString()}</b>
            </div>
            <div>
              Amount: <b>{r.amount.toLocaleString()} AMD</b>
            </div>
          </Card>
        ))}
      </Flex>
    </>
  );
}

/* ===================== main component ===================== */

type TabKey = 'categories' | 'statuses' | 'payments';

export type DashboardRevenueCardProps = {
  categories: PaymentsByCategoriesDTO;
  statuses: PaymentsByStatusesDTO;
  cardTypes: PaymentByCardTypesDTO;
};

export default function DashboardRevenueCard(props: DashboardRevenueCardProps) {
  const [tab, setTab] = useState<TabKey>('categories');
  const [categoryFilter, setCategoryFilter] = useState<number | 'all'>('all');

  const categoryOptions = useMemo<NonNullable<SegmentedProps<number>['options']>>(
    () =>
      Array.from(new Set(props.categories.map((c) => c.Type)))
        .sort((a, b) => a - b)
        .map((id) => ({ label: CATEGORY_LABEL[id] ?? `Category ${id}`, value: id })),
    [props.categories],
  );

  return (
    <Card
      title={
        <Flex align="center" gap={8}>
          <span style={{ fontWeight: 700 }}>Revenue distribution</span>
        </Flex>
      }
      extra={
        <Segmented<TabKey>
          value={tab}
          onChange={(v) => setTab(v as TabKey)}
          size="large"
          options={[
            { label: 'Categories', value: 'categories' },
            { label: 'Statuses', value: 'statuses' },
            { label: 'Payments', value: 'payments' },
          ]}
        />
      }
    >
      {tab === 'categories' && <CategoriesBlock data={props.categories} />}

      {tab === 'statuses' && (
        <StatusesBlock
          data={props.statuses}
          categoryFilter={categoryFilter}
          onChangeCategory={setCategoryFilter}
          categories={categoryOptions as { value: number; label: string }[]}
        />
      )}

      {tab === 'payments' && (
        <CardTypesBlock
          data={props.cardTypes}
          categoryFilter={categoryFilter}
          onChangeCategory={setCategoryFilter}
          categories={categoryOptions as { value: number; label: string }[]}
        />
      )}
    </Card>
  );
}
