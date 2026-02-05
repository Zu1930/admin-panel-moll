import { WinnerItem } from '@page/gift-drawing/winners-list/ui/winners-list';
import gift from '../../../../../public/svg/gift.svg';
import check from '../../../../../public/svg/check.svg';
import arrow from '../../../../../public/svg/arrow.svg';
import { Button } from 'antd';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@shared/services/axios';

const updateWinnerState = async ({ id, state }: { id: string; state: number }) => {
  const { data } = await api.post('/GiftPromotion/UpdatePromotionWinnerState', {
    Id: id,
    State: state + 1,
  });
  return data;
};

export const WinnerListActionButton = ({ item, prop }: { item: WinnerItem; prop?: any }) => {
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: updateWinnerState,
    onSuccess: () => {
      // если есть список победителей в query, можно инвалидиировать
      queryClient.invalidateQueries({ queryKey: ['winner'] });
    },
  });

  switch (item.State) {
    case 0:
      return (
        <Button disabled {...prop} type="text">
          <img src={arrow} />
        </Button>
      );
    case -1:
      return (
        <Button
          {...prop}
          type="text"
          loading={isPending}
          onClick={() => mutate({ id: item.Id, state: item.State })}
        >
          <img src={gift} />
        </Button>
      );
    case 2:
    case 3:
      return (
        <Button disabled {...prop} type="text">
          <img src={check} />
        </Button>
      );
    default:
      return null;
  }
};
