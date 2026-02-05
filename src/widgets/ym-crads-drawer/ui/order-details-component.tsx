import { Collapse, Descriptions, Select, Button, Flex, Tag } from 'antd';
import { useState } from 'react';
import './order-details.css';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@shared/services/axios';
import { useHeader } from '@shared/hooks/use-header';
import {
  ColorDeliveryStatus,
  StatusTypeDelivery,
} from '@page/cards/yerevan-mall-gift-card/ui/yerevanmall-gift-card-component';

const { Panel } = Collapse;

interface BuyerInfo {
  firstName: string;
  lastName: string;
  passport: string;
  phoneNumber: string;
  email: string;
  amount: string;
}
interface RecipientInfo {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  address: string;
  note: string;
  status: string;
}
interface Props {
  buyer: BuyerInfo;
  recipient: RecipientInfo;
  isShort: boolean;
  id: string;
}

enum OrderStatus {
  Created = 1,
  Pending = 2,
  Shipping = 3,
  ReadyToReceive = 4,
  Completed = 5,
}
type StatusOption = { label: string; value: OrderStatus; disabled?: boolean };

// Полный список
const statusOptionsFull: StatusOption[] = [
  { label: 'Courier En Route', value: OrderStatus.Shipping },
  { label: 'Delivered', value: OrderStatus.Completed },
  { label: 'Ready to Ship', value: OrderStatus.Pending },
  { label: 'Order Needed', value: OrderStatus.Created },
  { label: 'Picked', value: OrderStatus.ReadyToReceive },
];

// Короткий список
const statusOptionsShort: StatusOption[] = [
  { label: 'Ready to Pick', value: OrderStatus.Pending },
  { label: 'Order Needed', value: OrderStatus.Created },
  { label: 'Picked', value: OrderStatus.Completed },
];

// функция выбора по boolean
function getStatusOptions(isShort: boolean): StatusOption[] {
  return isShort ? statusOptionsShort : statusOptionsFull;
}

export const OrderDetails = ({ buyer, recipient, isShort, id }: Props) => {
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const { messageApi } = useHeader();

  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: async (status: OrderStatus) => {
      const { data } = await api.post('/User/GiftCardOrderUpdateStatus', {
        Id: id,
        DeliveryStatus: status,
      });

      if (data.HasError) {
        messageApi.error(data.Message);
      }
      if (!data.HasError) {
        messageApi.success(data.Message);
        setSelectedStatus('');
      }

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ym-dgft-cards'] });
    },
  });

  return (
    <Collapse
      defaultActiveKey={['buyer', 'recipient']}
      ghost
      className="order-collapse"
      expandIconPosition="end"
    >
      <Panel
        header={<span className="panel-title">Buyer info</span>}
        key="buyer"
        className="panel-card"
      >
        <Descriptions column={1} className="od-desc" bordered>
          <Descriptions.Item label="Buyer First Name">{buyer.firstName}</Descriptions.Item>
          <Descriptions.Item label="Buyer Last Name">{buyer.lastName}</Descriptions.Item>
          <Descriptions.Item label="Buyer Passport">{buyer.passport}</Descriptions.Item>
          <Descriptions.Item label="Buyer Phone Number">{buyer.phoneNumber}</Descriptions.Item>
          <Descriptions.Item label="Buyer Email">{buyer.email}</Descriptions.Item>
          <Descriptions.Item label="Amount">
            <Flex justify="space-between" align="center">
              <span>{buyer.amount}</span>
              <span className="od-amount-currency">֏</span>
            </Flex>
          </Descriptions.Item>
        </Descriptions>
      </Panel>

      <Panel
        header={<span className="panel-title">Recipient info</span>}
        key="recipient"
        className="panel-card"
      >
        <Descriptions column={1} className="od-desc" bordered>
          <Descriptions.Item label="Recipient First Name">{recipient.firstName}</Descriptions.Item>
          <Descriptions.Item label="Recipient Last Name">{recipient.lastName}</Descriptions.Item>
          <Descriptions.Item label="Recipient Phone Number">
            {recipient.phoneNumber}
          </Descriptions.Item>
          <Descriptions.Item label="Recipient Address">{recipient.address}</Descriptions.Item>

          <Descriptions.Item label="Note">
            <div className="note-box">{recipient.note}</div>
          </Descriptions.Item>

          <Descriptions.Item label="Status">
            {/* @ts-ignore */}
            <Tag color={ColorDeliveryStatus[recipient.status]} className="status-tag">
              {/* @ts-ignore */}
              {StatusTypeDelivery[recipient.status]}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Change Status To">
            <Select
              size="large"
              className="od-select"
              // value={
              //   isShort ? statusOptionsShort[recipient.status] : statusOptionsFull[recipient.status]
              // }
              onChange={setSelectedStatus}
              options={getStatusOptions(isShort)}
              placeholder="Select"
            />
          </Descriptions.Item>
        </Descriptions>

        <Flex justify="flex-end">
          <Button
            type="primary"
            size="large"
            shape="round"
            className="save-btn"
            // @ts-ignore
            onClick={() => selectedStatus && mutate(selectedStatus)}
            disabled={!selectedStatus}
            loading={isPending}
          >
            Save
          </Button>
        </Flex>
      </Panel>
    </Collapse>
  );
};
