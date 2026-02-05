import React, { FC, useMemo, useState } from 'react';
import { Card, Flex, Segmented, Button, Tag } from 'antd';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

/* ========= входные типы из бэка ========= */
export type RevenueByCategoryDTO = {
  PaymentCategory: number; // 1..4
  TotalRevenue: string; // "9150.00"
  DiffPercentage: string; // "17.60" — рост к прошлому периоду/году
}[];

export type RevenueByTimePeriodDTO = {
  PaymentCategory: number; // 1..4
  DashboardPeriod: number; // не используем сейчас
  TimePeriodPoints: {
    TimePoint: string; // "04:00"
    TotalRevenue: string; // "3000.00"
    DiffPreviousRevenue: string; // "0.00"  (можно вывести при желании)
  }[];
}[];

/* ========= словари / стиль ========= */
const CATEGORY_LABEL: Record<number, string> = {
  1: 'KID',
  2: 'Kino',
  3: 'YM Gift Card',
  4: 'KP Gift Card',
};

const COLORS: Record<number, string> = {
  1: '#4A7AF6',
  2: '#8559F0',
  3: '#3DB18B',
  4: '#E6AD3A',
};

const fmtNum = (n: number) => new Intl.NumberFormat('ru-RU').format(n);
const fmtPct = (n: number) =>
  new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 }).format(n) + '%';

type Props = {
  revenueByCategory: RevenueByCategoryDTO;
  revenueByTimePeriod: RevenueByTimePeriodDTO;
  currency?: string; // по умолчанию AMD
};

type Mode = 'abs' | 'pct';

/* ========= маппинг данных ========= */
function buildSeries(byTime: RevenueByTimePeriodDTO, byCat: RevenueByCategoryDTO, mode: Mode) {
  // Собираем полный список X (временных точек) в порядке
  const xOrder = Array.from(
    new Set(byTime.flatMap((c) => c.TimePeriodPoints.map((p) => p.TimePoint))),
  );

  // Рост % по категориям (берём статический DiffPercentage)
  const growthByCat = Object.fromEntries(
    byCat.map((c) => [c.PaymentCategory, Number(c.DiffPercentage)]),
  ) as Record<number, number>;

  // Строим массив точек для чарта
  const rows = xOrder.map((tp) => {
    const row: any = { x: tp };
    byTime.forEach((cat) => {
      const point = cat.TimePeriodPoints.find((p) => p.TimePoint === tp);
      const valAbs = Number(point?.TotalRevenue ?? 0);
      row[cat.PaymentCategory] = mode === 'abs' ? valAbs : growthByCat[cat.PaymentCategory] ?? 0; // плоская линия роста
    });
    return row;
  });

  return rows;
}

/* ========= кастомный тултип ========= */
const TooltipContent: React.FC<{
  active?: boolean;
  label?: string; // x
  payload?: any[];
  mode: Mode;
  visibleCats: number[];
  growthByCat: Record<number, number>;
  currency: string;
}> = ({ active, label, payload, mode, visibleCats, growthByCat, currency }) => {
  if (!active || !payload?.length) return null;

  // Оставляем только видимые категории и упорядочим по легенде
  const items = payload
    .filter((p) => visibleCats.includes(Number(p.dataKey)))
    .sort(
      (a, b) => visibleCats.indexOf(Number(a.dataKey)) - visibleCats.indexOf(Number(b.dataKey)),
    );

  return (
    <div
      style={{
        background: '#111827',
        color: '#fff',
        padding: 10,
        borderRadius: 8,
        boxShadow: '0 10px 20px rgba(0,0,0,.25)',
        minWidth: 180,
      }}
    >
      <div style={{ marginBottom: 6, opacity: 0.85 }}>{label}</div>
      {items.map((it) => {
        const cat = Number(it.dataKey);
        const color = it.color;
        const value = Number(it.value || 0);
        const growth = growthByCat[cat] ?? 0;
        return (
          <div key={cat} style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: color }} />
              <span>{CATEGORY_LABEL[cat]}</span>
            </div>
            <div style={{ textAlign: 'right' }}>
              {mode === 'abs' ? (
                <strong>
                  {fmtNum(value)} {currency}
                </strong>
              ) : (
                <strong>{fmtPct(value)}</strong>
              )}
              <div style={{ fontSize: 12, opacity: 0.8 }}>рост: {fmtPct(growth)}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ========= компонент ========= */
export const RevenueByCategoryTrends: FC<Props> = ({
  revenueByCategory,
  revenueByTimePeriod,
  currency = 'AMD',
}) => {
  const [mode, setMode] = useState<Mode>('abs');

  // какие категории вообще есть в данных
  const allCats = useMemo(
    () =>
      Array.from(new Set(revenueByTimePeriod.map((c) => c.PaymentCategory))).sort((a, b) => a - b),
    [revenueByTimePeriod],
  );

  // локальная видимость линий
  const [visible, setVisible] = useState<Record<number, boolean>>(
    () => Object.fromEntries(allCats.map((c) => [c, true])) as Record<number, boolean>,
  );

  // рост % по категориям (для тултипа и режима "Рост %")
  const growthByCat = useMemo(
    () =>
      Object.fromEntries(
        revenueByCategory.map((c) => [c.PaymentCategory, Number(c.DiffPercentage)]),
      ) as Record<number, number>,
    [revenueByCategory],
  );

  // табличка данных для графика
  const data = useMemo(
    () => buildSeries(revenueByTimePeriod, revenueByCategory, mode),
    [revenueByTimePeriod, revenueByCategory, mode],
  );

  const visibleCats = allCats.filter((c) => visible[c]);

  const showAll = () => setVisible(Object.fromEntries(allCats.map((c) => [c, true])) as any);
  const hideAll = () => setVisible(Object.fromEntries(allCats.map((c) => [c, false])) as any);

  return (
    <Card
      title={<div style={{ fontWeight: 700 }}>Revenue dynamics by category</div>}
      extra={
        <Segmented<Mode>
          size="large"
          value={mode}
          onChange={(v) => setMode(v as Mode)}
          options={[
            { label: 'Absolute', value: 'abs' },
            { label: 'Growth %', value: 'pct' },
          ]}
        />
      }
    >
      {/* «плашки» сверху можно собрать тут же, если нужно — из revenueByCategory */}

      {/* легенда с переключателями */}
      <Flex align="center" justify="space-between" style={{ marginBottom: 12 }}>
        <Flex align="center" gap={16} wrap="wrap">
          <span style={{ color: '#6B7280' }}>Displaying lines:</span>
          {allCats.map((c) => {
            const active = !!visible[c];
            return (
              <Tag
                key={c}
                color={active ? COLORS[c] : undefined}
                style={{
                  borderColor: COLORS[c],
                  color: active ? '#fff' : COLORS[c],
                  cursor: 'pointer',
                  userSelect: 'none',
                }}
                onClick={() => setVisible((v) => ({ ...v, [c]: !v[c] }))}
              >
                <span
                  style={{
                    display: 'inline-block',
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: active ? '#fff' : COLORS[c],
                    marginRight: 6,
                    verticalAlign: 'middle',
                  }}
                />
                {CATEGORY_LABEL[c]}
              </Tag>
            );
          })}
        </Flex>

        <Flex gap={8}>
          <Button onClick={showAll}>Show all</Button>
          <Button onClick={hideAll}>Hide all</Button>
        </Flex>
      </Flex>

      {/* сам график */}
      <div style={{ width: '100%', height: 360 }}>
        <ResponsiveContainer>
          <LineChart data={data} margin={{ left: 8, right: 16, top: 10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="x" tick={{ fill: '#6B7280' }} />
            <YAxis
              tick={{ fill: '#6B7280' }}
              tickFormatter={mode === 'abs' ? (n) => fmtNum(Number(n)) : (n) => fmtPct(Number(n))}
              domain={mode === 'abs' ? ['auto', 'auto'] : [0, 'auto']}
            />
            <Tooltip
              content={
                <TooltipContent
                  mode={mode}
                  visibleCats={visibleCats}
                  growthByCat={growthByCat}
                  currency={currency}
                />
              }
            />

            {allCats.map((c) =>
              visible[c] ? (
                <Line
                  key={c}
                  type="monotone"
                  dataKey={String(c)}
                  name={CATEGORY_LABEL[c]}
                  stroke={COLORS[c]}
                  strokeWidth={3}
                  dot={{ r: 3, stroke: '#fff', strokeWidth: 1.5 }}
                  activeDot={{ r: 5 }}
                  isAnimationActive={false}
                />
              ) : null,
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* подпись к сериями (ниже, как в макете) */}
      <div
        style={{
          marginTop: 16,
          background: '#F9FAFB',
          borderRadius: 10,
          padding: 10,
          textAlign: 'center',
          color: '#374151',
        }}
      >
        {mode === 'abs' ? 'Current period' : 'Current year'} {/* при желании корректируй подпись */}
      </div>
    </Card>
  );
};
