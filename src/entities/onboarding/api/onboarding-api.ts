import api from '@shared/services/axios';

export const getOnboarding = async (onboardingId: string) => {
  const { data } = await api.post('OnBoarding/StepById', { Id: onboardingId });
  return data.Data;
};

export const deleteOnboarding = async (onboardingId: string) => {
  const { data } = await api.post('/OnBoarding/Remove', {
    Id: onboardingId,
  });
  return data;
};
