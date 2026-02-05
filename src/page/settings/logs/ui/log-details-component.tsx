import { Card, Descriptions, Typography } from 'antd';
import dayjs from 'dayjs';
import { FORMATEDDATE } from '@shared/config/formated';
import { FC } from 'react';

const { Paragraph } = Typography;

interface LogDetailsProps {
  data?: {
    Date?: string;
    Message?: string;
    Exception?: string | object;
  };
}

export const LogDetails: FC<LogDetailsProps> = ({ data }) => {
  if (!data) return null;

  const renderException = (value: string | object) => {
    try {
      const obj = typeof value === 'string' ? JSON.parse(value) : value;
      return (
        <Card
          size="small"
          bordered={false}
          style={{ background: '#fafafa', boxShadow: 'none', overflowX: 'auto' }}
          bodyStyle={{ padding: 12 }}
        >
          <pre
            style={{
              margin: 0,
              fontSize: 13,
              lineHeight: 1.4,
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-all',
            }}
          >
            {JSON.stringify(obj, null, 2)}
          </pre>
        </Card>
      );
    } catch {
      return (
        <Paragraph
          style={{ fontSize: 13, whiteSpace: 'pre-wrap', wordBreak: 'break-all', margin: 0 }}
        >
          {String(value)}
        </Paragraph>
      );
    }
  };

  return (
    <Card
      bordered={false}
      style={{ width: '100%', borderRadius: 8, boxShadow: 'none' }}
      bodyStyle={{ padding: 24 }}
    >
      <Descriptions
        // bordered    <-- убрано
        colon
        column={1}
        labelStyle={{ width: 120, fontWeight: 500, padding: '8px 0' }}
        contentStyle={{ background: 'transparent', padding: '8px 0' }}
      >
        <Descriptions.Item label="Date">
          {data.Date ? dayjs(data.Date).format(FORMATEDDATE.DATE) : '-'}
        </Descriptions.Item>

        {data.Message && (
          <Descriptions.Item label="Message">
            <Paragraph style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{data.Message}</Paragraph>
          </Descriptions.Item>
        )}

        {data.Exception && (
          <Descriptions.Item label="Exception">{renderException(data.Exception)}</Descriptions.Item>
        )}
      </Descriptions>
    </Card>
  );
};
