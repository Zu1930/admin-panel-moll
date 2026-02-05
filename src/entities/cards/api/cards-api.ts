import api from '@shared/services/axios';
import { YMGiftCards } from './cards-api-types';

export const getYMGiftCards = async ({
  filters,
}: {
  filters: YMGiftCards;
}): Promise<{ Items: YMGiftCards[] }> => {
  const { data } = await api.post('/User/GetGiftCardOrders', {
    Filter: filters,
  });
  return data.Data;
};

export const getBonusCards = async () => {
  const { data } = await api.post('/User/GetClubCards', {
    Filter: {
      Paging: {
        PageNumber: 0,
        ItemCount: 200,
      },
    },
  });
  return data.Data;
};

export const getPaymentCards = async () => {
  const { data } = await api.post('/User/GetPaymentCards', {
    Filter: { CardType: null, Paging: { PageNumber: 0, ItemCount: 1000 } },
  });
  return data.Data;
};
