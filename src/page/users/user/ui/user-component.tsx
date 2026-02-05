import { FC, useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Flex, Collapse, Table, Space, Button as AntButton, Tag, Tooltip } from 'antd';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';

import { getUser } from '@entities/user/api/user-api';
import { Button } from '@shared/ui/button';
import { UserCard } from '@entities/user/ui/user-card-component';
import { UserOutlined, ReloadOutlined, MailOutlined, EyeOutlined } from '@ant-design/icons';
import { CreateMessageDrawer } from '@widgets/create-message-drawer';
import api from '@shared/services/axios';
import { TransitionDrawer } from '@widgets/transition-drawer';

const { Panel } = Collapse;

/* ======================= Типы ======================= */

// Devices
interface UserDeviceApiItem {
  Id: string;
  UserId: string;
  DeviceId: string;
  NotifyId: string;
  Language: number;
  MobileOSType: number;
  CreationDate: string;
  LastUpdateDate: string;
}

interface UserDevicesResponse {
  PageItemCount: number;
  CurrentPageNumber: number;
  TotalCount: number;
  TotalFilteredCount: number;
  Items: UserDeviceApiItem[];
}

interface UserDeviceTableItem {
  id: string;
  userId: string;
  deviceId: string;
  notifyId: string;
  language: string;
  os: string;
  createdAt: string;
  updatedAt: string;
}

// FeedBacks из GetUserAccountDetails
interface UserAccountFeedbackApiItem {
  Id: string;
  State: string; // "Responded", "Active" и т.п.
  Title: string;
  Message: string;
  HasFileAttached: boolean;
  DeviceId: string;
  UserId: string;
  SenderFullName: string | null;
  UserPhoneNumber: string | null;
  CreatedDate: string;
  ResponseDate: string | null;
}

// Recipe History из GetUserAccountDetails → LotteryCheckHistory
interface LotteryCheckHistoryApiItem {
  CheckId: string;
  State: number;
  FiscalNumber: string;
  Amount: number;
  RejectResponseMessage?: unknown | null;
  Store: string | null;
  Location: string | null;
  CreationDate: string;
  UpdatedDate: string;
}

// Cards из GetUserAccountDetails → Cards
interface UserAccountCardApiItem {
  Id: string;
  CardId: number;
  UserId: string;
  CardType: number;
  CardNumber: string;
  Currency: number;
  CreationDate: string;
  IsArchived: boolean;
  ArchivedDate: string | null;
}

interface UserAccountDetailsResponse {
  Id: string;
  State: string;
  ImageId: string | null;
  FirstName: string;
  LastName: string;
  PhoneNumber: string;
  Email: string;
  BirthDate: string;
  Gender: string;
  DeviceId: string;
  Cards?: UserAccountCardApiItem[];
  FeedBacks?: UserAccountFeedbackApiItem[];
  LotteryCheckHistory?: LotteryCheckHistoryApiItem[];
  IsUserVerified: boolean;
  IsPhoneVerified: boolean;
  IsNotify: boolean;
  Language: number;
  MobileOSType: number;
  RegisterDate: string;
  SuspendedDate: string | null;
}

interface UserCardTableItem {
  id: string;
  type: string;
  number: string;
  createdAt: string;
}

interface UserFeedbackTableItem {
  id: string;
  state: string;
  title: string;
  message: string;
  createdAt: string;
  responseDate: string;
}

interface RecipeHistoryTableItem {
  id: string;
  store: string;
  fiscalNumber: string;
  createdAt: string;
  updatedAt: string;
  amount: string;
  location: string;
}

/* ======================= Хелперы ======================= */

const formatDateTime = (value?: string | null): string => {
  if (!value) return '';
  const d = dayjs(value);
  if (!d.isValid()) return '';
  if (d.year() <= 1900) return '';
  return d.format('DD.MM.YY / HH:mm');
};

const mapLanguage = (lang: number): string => {
  switch (lang) {
    case 0:
      return 'Armenian';
    case 1:
      return 'Russian';
    default:
      return `Lang #${lang}`;
  }
};

const mapMobileOS = (osType: number): string => {
  switch (osType) {
    case 0:
      return 'iOS';
    case 1:
      return 'Android';
    default:
      return `OS #${osType}`;
  }
};

// заглушка, поправишь под реальные типы карты
const mapCardType = (cardType: number): string => {
  switch (cardType) {
    case 1:
      return 'Bank Card';
    case 2:
      return 'Kinopark Card';
    case 3:
      return 'Kapitan Kid Card';
    default:
      return `Card type #${cardType}`;
  }
};

const getFeedbackTagColor = (state: string): string => {
  switch (state) {
    case 'Active':
      return 'green';
    case 'Responded':
      return 'blue';
    case 'Rejected':
      return 'red';
    default:
      return 'default';
  }
};

/* ======================= Таблицы ======================= */

interface CardInformationProps {
  data: UserCardTableItem[];
  loading?: boolean;
}

const CardInformation: FC<CardInformationProps> = ({ data, loading }) => {
  const columns = [
    { title: 'Card Type', dataIndex: 'type' },
    { title: 'Card Number', dataIndex: 'number' },
    { title: 'Card ID', dataIndex: 'id' },
    { title: 'Creation Date', dataIndex: 'createdAt' },
  ];

  return (
    <Table columns={columns} dataSource={data} pagination={false} rowKey="id" loading={loading} />
  );
};

interface UserDeviceProps {
  data: UserDeviceTableItem[];
  loading?: boolean;
}

const UserDevice: FC<UserDeviceProps> = ({ data, loading }) => {
  const columns = [
    { title: 'ID', dataIndex: 'id', width: 200 },
    { title: 'User ID', dataIndex: 'userId', width: 200 },
    {
      title: 'Device ID',
      dataIndex: 'deviceId',
      width: 220,
      ellipsis: { showTitle: false },
      render: (value: string) => (
        <Tooltip title={value}>
          <span>{value}</span>
        </Tooltip>
      ),
    },
    {
      title: 'Notify ID',
      dataIndex: 'notifyId',
      width: 260,
      ellipsis: { showTitle: false },
      render: (value: string) => (
        <Tooltip title={value}>
          <span>{value}</span>
        </Tooltip>
      ),
    },
    { title: 'Language', dataIndex: 'language', width: 160 },
    { title: 'MobileOS Type', dataIndex: 'os', width: 160 },
    { title: 'Creating Date', dataIndex: 'createdAt', width: 200 },
    { title: 'Last Update Date', dataIndex: 'updatedAt', width: 200 },
    {
      title: 'Actions',
      width: 140,
      render: () => (
        <Space>
          <AntButton icon={<UserOutlined />} />
          <AntButton icon={<ReloadOutlined />} />
        </Space>
      ),
    },
  ];

  return (
    <Table
      style={{ width: '100%' }}
      columns={columns}
      dataSource={data}
      pagination={false}
      rowKey="id"
      loading={loading}
      scroll={{ x: 'max-content' }}
    />
  );
};

interface UserFeedbackProps {
  data: UserFeedbackTableItem[];
  loading?: boolean;
}

const UserFeedback: FC<UserFeedbackProps> = ({ data, loading }) => {
  const columns = [
    {
      title: 'State',
      dataIndex: 'state',
      width: 160,
      render: (value: string) => <Tag color={getFeedbackTagColor(value)}>{value}</Tag>,
    },
    { title: 'Title', dataIndex: 'title', width: 220 },
    {
      title: 'Message',
      dataIndex: 'message',
      ellipsis: { showTitle: false },
      render: (value: string) => (
        <Tooltip title={value}>
          <span>{value}</span>
        </Tooltip>
      ),
    },
    { title: 'Creation Date', dataIndex: 'createdAt', width: 200 },
    { title: 'Response Date', dataIndex: 'responseDate', width: 200 },
    {
      title: 'Actions',
      width: 140,
      render: () => (
        <Space>
          <AntButton icon={<MailOutlined />} />
          <AntButton icon={<EyeOutlined />} />
        </Space>
      ),
    },
  ];

  return (
    <Table
      columns={columns}
      dataSource={data}
      pagination={false}
      rowKey="id"
      loading={loading}
      scroll={{ x: 'max-content' }}
    />
  );
};

interface RecipeHistoryProps {
  data: RecipeHistoryTableItem[];
  loading?: boolean;
}

const RecipeHistory: FC<RecipeHistoryProps> = ({ data, loading }) => {
  const columns = [
    { title: 'Store', dataIndex: 'store' },
    {
      title: 'Fiscal Number',
      dataIndex: 'fiscalNumber',
      ellipsis: { showTitle: false },
      render: (value: string) => (
        <Tooltip title={value}>
          <span>{value}</span>
        </Tooltip>
      ),
    },
    { title: 'Creating Date', dataIndex: 'createdAt' },
    { title: 'Updated Date', dataIndex: 'updatedAt' },
    { title: 'Amount', dataIndex: 'amount' },
    { title: 'Location', dataIndex: 'location' },
  ];

  return (
    <Table columns={columns} dataSource={data} pagination={false} rowKey="id" loading={loading} />
  );
};

/* ======================= Детали юзера ======================= */

interface UserDetailsProps {
  cards: UserCardTableItem[];
  devices: UserDeviceTableItem[];
  feedbacks: UserFeedbackTableItem[];
  recipeHistory: RecipeHistoryTableItem[];
  isAccountDetailsLoading?: boolean;
  isDevicesLoading?: boolean;
}

const UserDetails: FC<UserDetailsProps> = ({
  cards,
  devices,
  feedbacks,
  recipeHistory,
  isAccountDetailsLoading,
  isDevicesLoading,
}) => {
  const hasCards = cards.length > 0;
  const hasDevices = devices.length > 0;
  const hasFeedbacks = feedbacks.length > 0;
  const hasRecipeHistory = recipeHistory.length > 0;

  if (!hasCards && !hasDevices && !hasFeedbacks && !hasRecipeHistory) return null;

  const defaultActiveKey = useMemo(() => {
    const keys: string[] = [];
    if (hasCards) keys.push('cards');
    if (hasFeedbacks) keys.push('feedbacks');
    if (hasDevices) keys.push('devices');
    if (hasRecipeHistory) keys.push('recipe-history');
    return keys;
  }, [hasCards, hasDevices, hasFeedbacks, hasRecipeHistory]);

  return (
    <Collapse
      defaultActiveKey={defaultActiveKey}
      size="large"
      ghost
      style={{ maxWidth: '100%', overflowX: 'auto' }}
    >
      {hasCards && (
        <Panel
          header="Card information"
          key="cards"
          style={{ background: 'white', borderRadius: '8px', marginBottom: '12px' }}
        >
          <CardInformation data={cards} loading={isAccountDetailsLoading} />
        </Panel>
      )}

      {hasFeedbacks && (
        <Panel
          header="User Feedback"
          key="feedbacks"
          style={{ background: 'white', borderRadius: '8px', marginBottom: '12px' }}
        >
          <UserFeedback data={feedbacks} loading={isAccountDetailsLoading} />
        </Panel>
      )}

      {hasDevices && (
        <Panel
          header="User Device"
          key="devices"
          style={{ background: 'white', borderRadius: '8px', marginBottom: '12px' }}
        >
          <UserDevice data={devices} loading={isDevicesLoading} />
        </Panel>
      )}

      {hasRecipeHistory && (
        <Panel
          header="Recipe History"
          key="recipe-history"
          style={{ background: 'white', borderRadius: '8px' }}
        >
          <RecipeHistory data={recipeHistory} loading={isAccountDetailsLoading} />
        </Panel>
      )}
    </Collapse>
  );
};

/* ======================= Страница ======================= */

export const User: FC = () => {
  const [openDrawer, setOpenDrawer] = useState(false);
  const [openTransactionDrawer, setOpenTransactionDrawer] = useState(false);
  const navigate = useNavigate();
  const { userId } = useParams<{ userId: string }>();

  const { data: user } = useQuery({
    queryKey: ['user-information', userId],
    queryFn: () => getUser({ userId }),
    enabled: !!userId,
  });

  const { data: userDevices, isLoading: isUserDevicesLoading } = useQuery<UserDevicesResponse>({
    queryKey: ['user-devices', userId],
    queryFn: async () => {
      const { data } = await api.post('/User/GetUserDevices', {
        Filter: {
          UserId: userId,
          Paging: {
            PageNumber: 0,
            ItemCount: 200,
          },
        },
      });

      return data.Data as UserDevicesResponse;
    },
    enabled: !!userId,
  });

  const { data: userAccountDetails, isLoading: isUserAccountDetailsLoading } =
    useQuery<UserAccountDetailsResponse>({
      queryKey: ['user-account-details', userId],
      queryFn: async () => {
        const { data } = await api.post('/User/GetUserAccountDetails', {
          UserId: userId,
        });

        return data.Data as UserAccountDetailsResponse;
      },
      enabled: !!userId,
    });

  const onClose = () => setOpenDrawer(false);
  const onOpen = () => setOpenDrawer(true);
  const onClickDrawer = () => setOpenTransactionDrawer((prev) => !prev);
  const handleNavigate = () => navigate(`/transactions/${userId}`);

  const cardRows: UserCardTableItem[] = useMemo(
    () =>
      (userAccountDetails?.Cards ?? []).map((item) => ({
        id: item.Id.toString(),
        type: mapCardType(item.CardType),
        number: item.CardNumber,
        createdAt: formatDateTime(item.CreationDate),
      })),
    [userAccountDetails],
  );

  const feedbackRows: UserFeedbackTableItem[] = useMemo(
    () =>
      (userAccountDetails?.FeedBacks ?? []).map((item) => ({
        id: item.Id,
        state: item.State,
        title: item.Title,
        message: item.Message,
        createdAt: formatDateTime(item.CreatedDate),
        responseDate: formatDateTime(item.ResponseDate),
      })),
    [userAccountDetails],
  );

  const recipeHistoryRows: RecipeHistoryTableItem[] = useMemo(
    () =>
      (userAccountDetails?.LotteryCheckHistory ?? []).map((item) => ({
        id: item.CheckId,
        store: item.Store ?? '',
        fiscalNumber: item.FiscalNumber,
        createdAt: formatDateTime(item.CreationDate),
        updatedAt: formatDateTime(item.UpdatedDate),
        amount: item.Amount?.toString() ?? '',
        location: item.Location ?? '',
      })),
    [userAccountDetails],
  );

  const deviceRows: UserDeviceTableItem[] = useMemo(
    () =>
      (userDevices?.Items ?? []).map((item) => ({
        id: item.Id,
        userId: item.UserId,
        deviceId: item.DeviceId,
        notifyId: item.NotifyId,
        language: mapLanguage(item.Language),
        os: mapMobileOS(item.MobileOSType),
        createdAt: formatDateTime(item.CreationDate),
        updatedAt: formatDateTime(item.LastUpdateDate),
      })),
    [userDevices],
  );

  return (
    <Flex vertical gap="small">
      {openTransactionDrawer && (
        <TransitionDrawer
          open={openTransactionDrawer}
          // @ts-ignore
          transartion={selectedItem}
          onClose={onClickDrawer}
        />
      )}

      <CreateMessageDrawer open={openDrawer} onClose={onClose} userId={user?.Id} />

      <Flex gap="small" justify="flex-end" style={{ marginBottom: '16px', marginTop: '16px' }}>
        <Button title="User Transaction" colorType="secondary" onClick={handleNavigate} />
        <Button title="Send Message" onClick={onOpen} />
      </Flex>

      <UserCard user={user} />

      <UserDetails
        cards={cardRows}
        devices={deviceRows}
        feedbacks={feedbackRows}
        recipeHistory={recipeHistoryRows}
        isAccountDetailsLoading={isUserAccountDetailsLoading}
        isDevicesLoading={isUserDevicesLoading}
      />
    </Flex>
  );
};
