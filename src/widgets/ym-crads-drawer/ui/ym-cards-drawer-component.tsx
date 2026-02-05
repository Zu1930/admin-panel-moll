import { Drawer } from '@shared/ui/drawer';
import { OrderDetails } from './order-details-component';
import { FC } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@shared/services/axios';

interface YmCardsDrawer {
  open: boolean;
  onClose: () => void;
  cardId: string;
}

export const YmCardsDrawer: FC<YmCardsDrawer> = ({ open, onClose, cardId }) => {
  const { data } = useQuery({
    queryKey: ['cards-details-items', cardId],
    enabled: open && !!cardId,
    queryFn: async () => {
      const { data } = await api.post('/User/GetGiftCardOrderDetails', {
        Filter: { id: cardId },
      });
      return data.Data.Items[0];
    },
  });

  return (
    <Drawer title="More" open={open} onClose={onClose}>
      <OrderDetails
        id={data?.Id}
        isShort={!data?.DeliverToRecipient}
        buyer={{
          firstName: data?.BuyerFirstName,
          lastName: data?.BuyerLastName,
          passport: data?.BuyerPassport,
          phoneNumber: data?.BuyerPhoneNumber,
          email: data?.BuyerEmail,
          amount: `${data?.Amount} ֏`,
        }}
        recipient={{
          firstName: data?.RecipientFirstName,
          lastName: data?.RecipientLastName,
          phoneNumber: data?.RecipientPhoneNumber,
          address: data?.RecipientAddress,
          note: data?.Note,
          status: data?.DeliveryStatus,
        }}
      />
    </Drawer>
  );
};
