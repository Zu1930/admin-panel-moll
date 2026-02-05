import { Tooltip, Space } from 'antd';

export const RenderTextWithTooltip = (text: string) => {
  if (!text) return null;

  return (
    <Space>
      <Tooltip title={text}>
        <span>{text.length > 8 ? `${text.slice(0, 8)}...` : text}</span>
      </Tooltip>
    </Space>
  );
};
