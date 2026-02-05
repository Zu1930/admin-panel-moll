import { CardTitleEnum, DashboardCardTopInterface, PlatformEnum } from '@entities/dashboard/types';
import { Card, Flex, Typography } from 'antd';
import {
  CreditCard,
  DollarSign,
  Film,
  Gamepad2,
  Gift,
  Monitor,
  Smartphone,
  UserCheck,
  Users,
} from 'lucide-react';
import { FC } from 'react';

const { Text, Title } = Typography;

interface CardTopProps {
  card: DashboardCardTopInterface;
}

const HEX = {
  blue600: '#2563EB',
  green600: '#16A34A',
  purple600: '#7C3AED',
  emerald600: '#059669',
  amber600: '#D97706',
};

const BG = {
  blue100: '#DBEAFE',
  green100: '#DCFCE7',
  purple100: '#E9D5FF',
  emerald100: '#D1FAE5',
  amber100: '#FEF3C7',
};

type Key = keyof typeof CardTitleEnum;

function withBadge(
  icon: React.ReactNode,
  {
    bg,
    radius = 8,
    padding = 6,
    border,
    size = 48,
  }: { bg: string; radius?: number; padding?: number; border?: string; size?: number },
) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        background: bg,
        borderRadius: radius,
        border,

        boxSizing: 'border-box',
        padding,
      }}
    >
      {icon}
    </span>
  );
}

const getIconByType = (key: Key, size: number = 48) => {
  const iconSize = Math.max(12, size - 12);
  const stroke = 2.5;

  switch (key) {
    case 1:
      return withBadge(<Users size={iconSize} color={HEX.blue600} strokeWidth={stroke} />, {
        bg: BG.blue100,
        size,
      });
    case 2:
      return withBadge(<UserCheck size={iconSize} color={HEX.green600} strokeWidth={stroke} />, {
        bg: BG.green100,
        size,
      });
    case 3:
      return withBadge(<CreditCard size={iconSize} color={HEX.purple600} strokeWidth={stroke} />, {
        bg: BG.purple100,
        size,
      });
    case 4:
      return withBadge(<DollarSign size={iconSize} color={HEX.emerald600} strokeWidth={stroke} />, {
        bg: BG.emerald100,
        size,
      });
    case 5:
      return withBadge(<Gamepad2 size={iconSize} color={HEX.blue600} strokeWidth={stroke} />, {
        bg: BG.blue100,
        size,
      });
    case 6:
      return withBadge(<Film size={iconSize} color={HEX.purple600} strokeWidth={stroke} />, {
        bg: BG.purple100,
        size,
      });
    case 7:
      return withBadge(<Gift size={iconSize} color={HEX.green600} strokeWidth={stroke} />, {
        bg: BG.green100,
        size,
      });
    case 8:
      return withBadge(<Gift size={iconSize} color={HEX.amber600} strokeWidth={stroke} />, {
        bg: BG.amber100,
        size,
      });
    default:
      return <DollarSign size={size} color={HEX.emerald600} strokeWidth={stroke} />;
  }
};

const getIconByApp = (key: keyof typeof PlatformEnum) => {
  switch (key) {
    case 0:
      return <Monitor size={12} color={HEX.green600} />;
    case 1:
      return <Smartphone size={12} color={HEX.blue600} />;
  }
};

export const DashbordCard: FC<CardTopProps> = ({ card }) => {
  const header = (
    <Flex justify="space-between" gap="middle">
      <Flex justify="flex-start" vertical style={{ marginTop: '5px' }}>
        <Text>{CardTitleEnum[card.PanelType]}</Text>
        <Title level={2} style={{ padding: 0, margin: 0, marginTop: '5px' }}>
          {card.TotalValue}
        </Title>
        {card.Currency && (
          <Title level={3} style={{ padding: 0, margin: 0, marginTop: '5px' }}>
            {card.Currency}
          </Title>
        )}
      </Flex>
      <Flex align="center">{getIconByType(card.PanelType)}</Flex>
    </Flex>
  );

  return (
    <Card title={header} variant="borderless" style={{ width: '330px' }}>
      <Flex vertical>
        {card.DistributionBySources && <Text>Distribution by source:</Text>}
        {card.DistributionBySources &&
          card.DistributionBySources.map((DistributionBySource) => (
            <Flex gap="small" justify="space-between">
              <Text>
                {getIconByApp(DistributionBySource.PlatformType)}{' '}
                {PlatformEnum[DistributionBySource.PlatformType]}:
              </Text>
              <Text strong>{DistributionBySource.Value}</Text>
            </Flex>
          ))}
        {card.DiffPercentage && <Text>{card.DiffPercentage}</Text>}
      </Flex>
    </Card>
  );
};
