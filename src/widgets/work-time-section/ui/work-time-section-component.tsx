import { Card, Flex, Typography, Select, Segmented, Button, Row, Col, theme } from 'antd';
import { useMemo, useState } from 'react';

type HalfDay = 'AM' | 'PM';
type Weekday = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';

interface WorkTimeValue {
  startDay: Weekday | null;
  startHalf: HalfDay;
  endDay: Weekday | null;
  endHalf: HalfDay;
}

interface WorkTimeProps {
  title?: string;
  initial?: Partial<WorkTimeValue>;
  loading?: boolean;
  onSave?: (v: WorkTimeValue) => void;
}

const WEEKDAYS: Weekday[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export const WorkTimeSection: React.FC<WorkTimeProps> = ({
  title = 'Work time',
  initial,
  loading,
  onSave,
}) => {
  const { token } = theme.useToken();

  const [val, setVal] = useState<WorkTimeValue>({
    startDay: initial?.startDay ?? null,
    startHalf: initial?.startHalf ?? 'AM',
    endDay: initial?.endDay ?? null,
    endHalf: initial?.endHalf ?? 'AM',
  });

  const dayOptions = useMemo(() => WEEKDAYS.map((d) => ({ label: d, value: d })), []);

  return (
    <Card bordered style={{ borderRadius: 12, overflow: 'hidden' }}>
      <Flex align="center" justify="space-between" style={{ marginBottom: 8 }}>
        <Typography.Text strong>{title}</Typography.Text>
        <Button
          type="primary"
          onClick={() => onSave?.(val)}
          loading={loading}
          style={{ borderRadius: 20, paddingInline: 20 }}
        >
          Save
        </Button>
      </Flex>

      <Row gutter={[16, 16]} align="middle" wrap>
        <Col xs={24} md={12}>
          <Typography.Text type="secondary" style={{ display: 'block', marginBottom: 6 }}>
            Start work weekday
          </Typography.Text>
          <Flex gap={12} align="center">
            <Select
              size="large"
              placeholder="Select"
              options={dayOptions}
              value={val.startDay as any}
              onChange={(v) => setVal((s) => ({ ...s, startDay: v }))}
              style={{ minWidth: 220 }}
              allowClear
            />
            <Flex
              align="center"
              gap={8}
              style={{
                border: `1px solid ${token.colorBorder}`,
                borderRadius: 12,
                padding: 6,
              }}
            >
              <Typography.Text type="secondary">From</Typography.Text>
              <Segmented
                options={['AM', 'PM']}
                value={val.startHalf}
                onChange={(v) => setVal((s) => ({ ...s, startHalf: v as HalfDay }))}
              />
            </Flex>
          </Flex>
        </Col>

        <Col xs={24} md={12}>
          <Typography.Text type="secondary" style={{ display: 'block', marginBottom: 6 }}>
            End work weekday
          </Typography.Text>
          <Flex gap={12} align="center">
            <Select
              size="large"
              placeholder="Select"
              options={dayOptions}
              value={val.endDay as any}
              onChange={(v) => setVal((s) => ({ ...s, endDay: v }))}
              style={{ minWidth: 220 }}
              allowClear
            />
            <Flex
              align="center"
              gap={8}
              style={{
                border: `1px solid ${token.colorBorder}`,
                borderRadius: 12,
                padding: 6,
              }}
            >
              <Typography.Text type="secondary">To</Typography.Text>
              <Segmented
                options={['AM', 'PM']}
                value={val.endHalf}
                onChange={(v) => setVal((s) => ({ ...s, endHalf: v as HalfDay }))}
              />
            </Flex>
          </Flex>
        </Col>
      </Row>
    </Card>
  );
};
