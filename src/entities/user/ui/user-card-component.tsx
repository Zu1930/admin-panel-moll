import { FORMATEDDATE } from '@shared/config/formated';
import { Card, Row, Col, Typography, Divider, Image, Flex, Tag } from 'antd';
import dayjs from 'dayjs';

import userCard from '../../../../public/Gemini_Generated_Image_z4ofxz4ofxz4ofxz.png';

const { Text } = Typography;

const OsType = {
  0: 'Android',
  1: 'IOS',
} as const;

const StateType = {
  Delete: 'processing',
  Active: 'success',
  New: 'warning',
} as const;

// @ts-ignore
export const UserCard = ({ user }) => {
  const infoItems = [
    { label: 'First Name', value: user?.FirstName },
    { label: 'Last Name', value: user?.LastName },
    { label: 'Mobile Number', value: user?.PhoneNumber },
    // TODO поправить тип для user и OsType
    // @ts-ignore
    { label: 'Mobile OS Type', value: OsType[user?.MobileOSType] },
    { label: 'Gender', value: 'Mail' },
    { label: 'Language', value: 'Armenian' },
    { label: 'Register Date', value: dayjs(user?.RegisterDate).format(FORMATEDDATE.DATE) },
    { label: 'Email', value: user?.Email },
  ];

  return (
    <Card
      style={{
        borderRadius: 12,
        boxShadow: '0 4px 8px rgba(0, 0, 0, 0.04)',
        padding: 24,
      }}
      bodyStyle={{ padding: 0 }}
    >
      <Flex align="center" gap="small">
        <Text>User information</Text>
        {/* @ts-ignore */}
        <Tag color={StateType[user?.State]} style={{ borderRadius: 8, fontWeight: 600 }}>
          {user?.State}
        </Tag>
      </Flex>
      <Flex align="center" justify="flex-start">
        <Image
          src={userCard}
          alt="User"
          style={{ objectFit: 'cover', width: '133px', height: '133px' }}
        />
        <div style={{ padding: '12px', width: '100%' }}>
          <Row gutter={[0, 24]}>
            {infoItems.slice(0, 4).map(({ label, value }) => (
              <Col key={label} span={6}>
                <Text style={{ fontWeight: 600, color: '#000' }}>{label}</Text>
                <div style={{ color: '#5B5B98' }}>{value}</div>
              </Col>
            ))}
          </Row>

          <Divider style={{ margin: '24px 0' }} />

          <Row gutter={[0, 24]}>
            {infoItems.slice(4).map(({ label, value }) => (
              <Col key={label} span={6}>
                <Text style={{ fontWeight: 600, color: '#000' }}>{label}</Text>
                <div style={{ color: '#5B5B98' }}>{value}</div>
              </Col>
            ))}
          </Row>
        </div>
      </Flex>
    </Card>
  );
};
