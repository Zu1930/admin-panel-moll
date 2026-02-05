import { Card, Flex, Table, Typography, Switch, Button, theme } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useMemo, useState } from 'react';

type MatrixKey = string;

interface RowDef {
  rowKey: string;
  label: string;
  initial?: Record<MatrixKey, boolean>;
}

interface MatrixProps {
  title: string;
  rowLabel?: string;
  initialValues?: Record<MatrixKey, boolean>;
  rows?: RowDef[];
  columns: { key: MatrixKey; title: string }[];
  loading?: boolean;
  onSave?: (values: Record<string, Record<MatrixKey, boolean>>) => void;
}

export const SwitchSection: React.FC<MatrixProps> = ({
  title,
  rowLabel = 'Section accessibility',
  initialValues,
  rows,
  columns,
  loading,
  onSave,
}) => {
  const { token } = theme.useToken();

  // init
  const initialState: Record<string, Record<MatrixKey, boolean>> = useMemo(() => {
    if (rows?.length) {
      const acc: Record<string, Record<MatrixKey, boolean>> = {};
      rows.forEach((r) => {
        acc[r.rowKey] = {};
        columns.forEach((c) => (acc[r.rowKey][c.key] = r.initial?.[c.key] ?? false));
      });
      return acc;
    }
    const one: Record<MatrixKey, boolean> = {};
    columns.forEach((c) => (one[c.key] = initialValues?.[c.key] ?? false));
    return { single: one };
  }, [rows, columns, initialValues]);

  const [values, setValues] = useState(initialState);

  // datasource
  const data = useMemo(() => {
    const defs: { __rowKey: string; __label: string }[] = rows?.length
      ? rows.map((r) => ({ __rowKey: r.rowKey, __label: r.label }))
      : [{ __rowKey: 'single', __label: rowLabel }];

    return defs.map((d) => ({ __rowKey: d.__rowKey, __label: d.__label, ...values[d.__rowKey] }));
  }, [rows, rowLabel, values]);

  // columns (с фиксированной раскладкой)
  const tableColumns: ColumnsType<any> = useMemo(() => {
    const firstColWidth = 220; // подпись слева
    const switchColWidth = 140; // одинаково для всех свитч-колонок

    const headCol: ColumnsType<any>[number] = {
      title: <span style={{ color: token.colorTextSecondary }}>Item Name</span>,
      dataIndex: '__label',
      key: '__label',
      width: firstColWidth,
      fixed: 'left',
      render: (v: string) => <span style={{ fontWeight: 600 }}>{v}</span>,
    };

    const dynamic = columns.map((col) => ({
      title: col.title,
      dataIndex: col.key,
      key: col.key,
      width: switchColWidth,
      align: 'center' as const,
      render: (_: any, record: any) => (
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <Switch
            checked={record[col.key]}
            onChange={(checked) =>
              setValues((s) => ({
                ...s,
                [record.__rowKey]: { ...s[record.__rowKey], [col.key]: checked },
              }))
            }
          />
        </div>
      ),
    }));

    return [headCol, ...dynamic];
  }, [columns, token.colorTextSecondary]);

  return (
    <Card styles={{ body: { padding: 0 } }} bordered>
      <Flex
        align="center"
        justify="space-between"
        style={{ padding: 16, borderBottom: `1px solid ${token.colorSplit}` }}
      >
        <Typography.Text strong>{title}</Typography.Text>
        <Button type="primary" loading={loading} onClick={() => onSave?.(values)}>
          Save
        </Button>
      </Flex>

      <Table
        rowKey="__rowKey"
        size="middle"
        pagination={false}
        dataSource={data}
        columns={tableColumns}
        // ключевые фиксы
        tableLayout="fixed"
        scroll={{ x: true }}
        // стандартный заголовок включён — ширины колонок синхронизированы
        showHeader
      />
    </Card>
  );
};
