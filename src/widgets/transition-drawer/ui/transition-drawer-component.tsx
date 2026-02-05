import { FC, useMemo } from 'react';
import { CaretDownOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router';
import { Button } from '@shared/ui/button';
import { Drawer } from '@shared/ui/drawer';
import { useQuery } from '@tanstack/react-query';
import { Collapse, Descriptions, Typography, Flex, CollapseProps, Table } from 'antd';
import api from '@shared/services/axios';
import { useHeader } from '@shared/hooks/use-header';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';

dayjs.extend(customParseFormat);

const { Title, Text } = Typography;

interface TransitionDrawerProps {
  open: boolean;
  transartion: {
    Id: string;
    User: string;
    UserId: string;
    Amount: string;
    Type: number | string; // 1: Kinopark, 2: Kids, 3: GiftCard
    Status: string;
    PaymentRequestGroupId: string;
    OrderId: string;
  };
  onClose: () => void;
}

const CollapseTitle = {
  1: 'Kinopark Order Details',
  2: 'Capitan Kid Order Details',
  3: 'Kinopark Gift Card Order Details',
} as const;

const fmtDMYHM = (s?: string | null) =>
  s ? dayjs(s, 'DD-MM-YYYY H:mm').format('DD.MM.YYYY / HH:mm') : '—';

const dram = (n?: number | null) =>
  typeof n === 'number' ? `${n.toLocaleString('ru-RU')} ֏` : '—';

export const TransitionDrawer: FC<TransitionDrawerProps> = ({ open, transartion, onClose }) => {
  const navigate = useNavigate();
  const { messageApi } = useHeader();

  const { data: details } = useQuery({
    queryKey: ['transactions-details-items', transartion],
    enabled: open && !!transartion,
    queryFn: async () => {
      const { data } = await api.post('/User/GetTransactionDetails', {
        PaymentRequestGroupId: transartion.PaymentRequestGroupId,
        OrderId: transartion.OrderId,
      });
      if (data.HasError) {
        messageApi.error(data.Message);
        return null;
      }
      // ожидаем структуру:
      // {
      //   TransactionNumber, TransactionDate, CashBack, OperationType,
      //   ConcessionItems, Tickets, Cards, KidDepositeAmount, KidBonusAmount,
      //   TotalAmount, HallNumber, UserId, MovieName { am,en }, SessionTime,
      //   PromotionCodes, PromotionDealDescription { am,en }, HdmReceiptLink
      // }
      return data.Data;
    },
  });

  // === Transaction info (верхний блок) ===
  const transactionInfo = useMemo(() => {
    const tDate = fmtDMYHM(details?.TransactionDate);
    const total = dram(details?.TotalAmount);
    const cashBack = dram(details?.CashBack);
    const status = transartion?.Status ?? '—';
    const receipt = details?.HdmReceiptLink;

    return [
      { key: 'TransactionDate', label: 'Transaction Date', children: tDate },
      {
        key: 'TransactionID',
        label: 'Transaction ID',
        children: transartion?.Id ? (
          <Text ellipsis style={{ maxWidth: 240 }} copyable>
            {transartion.Id}
          </Text>
        ) : (
          '—'
        ),
      },
      {
        key: 'OrderID',
        label: 'Order ID',
        children: transartion?.OrderId ? (
          <Text ellipsis style={{ maxWidth: 240 }} copyable>
            {transartion.OrderId}
          </Text>
        ) : (
          '—'
        ),
      },
      { key: 'TransactionType', label: 'Operation Type', children: details?.OperationType ?? '—' },
      { key: 'TotalAmount', label: 'Total amount', children: total },
      { key: 'CashBack', label: 'CashBack', children: cashBack },
      { key: 'Status', label: 'Status', children: status },
      {
        key: 'RecipientLink',
        label: 'HDM Receipt Link',
        children: receipt ? <Link to={receipt}>View Receipt</Link> : '—',
      },
    ];
  }, [details, transartion]);

  // === Payment methods (если появятся детали по оплате) ===
  const renderPaymentMethods = () => {
    // в примере Cards = null; если структура появится — заполнить здесь
    // оставляем таблицу пустой/скрытой, если данных нет
    if (!details?.Cards || !Array.isArray(details.Cards) || details.Cards.length === 0) {
      return <Text type="secondary">No payment breakdown available.</Text>;
    }

    // пример на будущее: ожидаем [{ Type:'Card', Amount: number, Id:'**** 1234' }, ...]
    const tableData = details.Cards.map((c: any, idx: number) => ({
      key: String(idx + 1),
      type: c?.Type ?? 'Card',
      amount: dram(c?.Amount ?? 0),
      id: c?.Id ?? '—',
    }));

    const columns = [
      { title: 'Type', dataIndex: 'type', key: 'type' },
      { title: 'Amount', dataIndex: 'amount', key: 'amount' },
      { title: 'ID Number', dataIndex: 'id', key: 'id' },
    ];

    return (
      <Table
        columns={columns}
        dataSource={tableData}
        pagination={false}
        bordered={false}
        size="small"
        style={{ background: '#f9f8fc', borderRadius: 8 }}
      />
    );
  };

  // === Kinopark details (по примеру из ответа) ===
  const renderKinoparkOrderDetails = () => {
    const movieName = details?.MovieName?.en || details?.MovieName?.am || '—';
    const sessionTime = fmtDMYHM(details?.SessionTime);
    const hall = details?.HallNumber ?? '—';
    const promoList =
      details?.PromotionCodes && details.PromotionCodes.length
        ? details.PromotionCodes.join(', ')
        : '—';
    const promoDesc =
      details?.PromotionDealDescription?.en || details?.PromotionDealDescription?.am || '—';

    const movieInfo = [
      { key: 'MovieName', label: 'Movie Name', children: movieName },
      { key: 'SessionTime', label: 'Session Time', children: sessionTime },
      { key: 'Hall', label: 'Hall', children: String(hall) },
      { key: 'PromoCode', label: 'Promotion Code', children: promoList },
      { key: 'PromoDesc', label: 'Promotion Description', children: promoDesc },
    ];

    // Tickets
    const ticketColumns = [
      { title: 'Row', dataIndex: 'row', key: 'row' },
      { title: 'Seat', dataIndex: 'seat', key: 'seat' },
      { title: 'Amount', dataIndex: 'amount', key: 'amount' },
    ];
    const ticketData =
      details?.Tickets?.map((t: any, i: number) => ({
        key: String(i + 1),
        row: t?.RowIndex ?? '—',
        seat: t?.ColumnIndex ?? '—',
        amount: dram(t?.Price),
      })) ?? [];

    // Concessions (если будут)
    const concessionsColumns = [
      { title: 'Item Name', dataIndex: 'name', key: 'name' },
      { title: 'Item Value', dataIndex: 'value', key: 'value' },
      { title: 'Count', dataIndex: 'count', key: 'count' },
      { title: 'Item ID', dataIndex: 'id', key: 'id' },
      { title: 'Price', dataIndex: 'price', key: 'price' },
    ];
    const concessionsData =
      details?.ConcessionItems?.map((c: any, i: number) => ({
        key: String(i + 1),
        name: c?.Name ?? '—',
        value: c?.Value ?? '—',
        count: c?.Count ?? '—',
        id: c?.Id ?? '—',
        price: dram(c?.Price),
      })) ?? [];

    return (
      <>
        <Descriptions
          items={movieInfo}
          column={1}
          contentStyle={{ textAlign: 'right' }}
          labelStyle={{
            backgroundColor: '#f9f8fc',
            fontWeight: 500,
            width: '50%',
          }}
          style={{ background: '#f9f8fc', marginBottom: 16 }}
        />
        <Text strong style={{ color: '#E65896' }}>
          Ticket Information
        </Text>
        <Table
          columns={ticketColumns}
          dataSource={ticketData}
          pagination={false}
          size="small"
          style={{ marginBottom: 24 }}
        />
        {concessionsData.length > 0 && (
          <>
            <Text strong style={{ color: '#E65896' }}>
              Concessions
            </Text>
            <Table
              columns={concessionsColumns}
              dataSource={concessionsData}
              pagination={false}
              size="small"
            />
          </>
        )}
      </>
    );
  };

  const title = (
    <Flex justify="space-between" align="center">
      <Title level={3}>Transaction details</Title>
      <Button title="User details" onClick={() => navigate(`/users/${transartion.UserId}`)} />
    </Flex>
  );

  const collapseItems: CollapseProps['items'] = [
    {
      key: '1',
      label: (
        <Text strong style={{ color: '#E65896' }}>
          Transaction info
        </Text>
      ),
      children: (
        <Descriptions
          items={transactionInfo}
          column={1}
          contentStyle={{ textAlign: 'right' }}
          labelStyle={{
            backgroundColor: '#f9f8fc',
            fontWeight: 500,
            width: '50%',
          }}
          style={{ background: '#f9f8fc' }}
        />
      ),
    },
    // Показываем секцию оплаты только если есть данные
    ...(details?.Cards && Array.isArray(details.Cards) && details.Cards.length
      ? [
          {
            key: '2',
            label: (
              <Text strong style={{ color: '#E65896' }}>
                Payment Methods
              </Text>
            ),
            children: renderPaymentMethods(),
          },
        ]
      : []),
    ...(String(transartion.Type) === '1'
      ? [
          {
            key: '3',
            label: (
              <Text strong style={{ color: '#E65896' }}>
                {CollapseTitle[1]}
              </Text>
            ),
            children: renderKinoparkOrderDetails(),
          },
        ]
      : []),
    ...(String(transartion.Type) === '2'
      ? [
          {
            key: '4',
            label: (
              <Text strong style={{ color: '#E65896' }}>
                {CollapseTitle[2]}
              </Text>
            ),
            // данные для Kids в текущем ответе отсутствуют — оставлено как заглушка
            children: <Text type="secondary">No details.</Text>,
          },
        ]
      : []),
    ...(String(transartion.Type) === '3'
      ? [
          {
            key: '5',
            label: (
              <Text strong style={{ color: '#E65896' }}>
                {CollapseTitle[3]}
              </Text>
            ),
            // данные для Gift Card в текущем ответе отсутствуют — оставлено как заглушка
            children: <Text type="secondary">No details.</Text>,
          },
        ]
      : []),
  ];

  return (
    <Drawer title={title} onClose={onClose} open={open}>
      <Collapse
        bordered={false}
        expandIcon={({ isActive }) => (
          <CaretDownOutlined rotate={isActive ? 180 : 0} style={{ color: '#E65896' }} />
        )}
        items={collapseItems}
      />
    </Drawer>
  );
};
