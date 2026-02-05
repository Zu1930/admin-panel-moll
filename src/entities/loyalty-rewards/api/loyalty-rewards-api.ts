import api from '@shared/services/axios';

export const getLoyaltyRewards = async () => {
  const { data } = await api.post('/ClubCard/GetClubServices', {});
  return data.Data;
};

export const getLoyaltyReward = async (loyaltyRewardId: string) => {
  const { data } = await api.post('/ClubCard/GetClubServiceById', {
    Id: loyaltyRewardId,
  });
  return data.Data;
};
