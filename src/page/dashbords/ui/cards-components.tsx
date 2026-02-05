import { DashboardCardTopInterface } from '@entities/dashboard/types';
import { Flex, Skeleton } from 'antd';
import { FC } from 'react';
import { DashbordCard } from './dashbord-card-component';

interface CardsProps {
  cards: DashboardCardTopInterface[];
  isLoading: boolean;
}

const skeletonArr = [1, 2, 3, 4, 5, 6, 7, 8];

export const Cards: FC<CardsProps> = ({ cards, isLoading }) => {
  return (
    <>
      {isLoading && (
        <Flex gap="middle" wrap>
          {skeletonArr.map(() => (
            <Skeleton.Node active={isLoading} style={{ width: 330, height: 200 }} />
          ))}
        </Flex>
      )}
      <Flex gap="middle" wrap>
        {cards?.map((card) => (
          <DashbordCard card={card} />
        ))}
      </Flex>
    </>
  );
};
