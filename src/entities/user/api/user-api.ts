import api from '@shared/services/axios';

import { User, UserDevice } from './user-type';
import { MessageInstance } from 'antd/es/message/interface';

export const getUsers = async ({ filters }: { filters: User }): Promise<{ Items: User[] }> => {
  const { data } = await api.post('/Administrator/GetUsers', {
    Filter: filters,
  });
  return data.Data;
};

export const getUser = async ({ userId }: { userId?: string }) => {
  const { data } = await api.post('/User/GetUserAccountDetails', {
    UserId: userId,
  });
  return data.Data;
};

export const getUserDevice = async ({
  filters,
}: {
  filters: UserDevice;
}): Promise<{ Items: UserDevice[] }> => {
  const { data } = await api.post('/User/GetUserDevices', { Filter: filters });
  return data.Data;
};
// @ts-ignore
export const getUserSessions = async ({ filters }): Promise<{ Items: UserDevice[] }> => {
  const { data } = await api.post('/Administrator/GetUserSessions', {
    Filter: {
      filters,
    },
  });
  return data.Data;
};

export const getKinoparkSubscriptions = async () => {
  const { data } = await api.post('/KinoPark/GetSubscribers', {
    CreationEndDate: null,
    CreationStartDate: null,
    EmailFilter: null,
    Paging: {
      PageNumber: 0,
      ItemCount: 1000,
    },
  });
  return data.Data;
};

export const deleteSubscription = async (id: string, messageApi: MessageInstance) => {
  const { data } = await api.post('/KinoPark/Remove', { Id: id });
  if (!data.HasError) {
    messageApi.success(data.Message);
  }
  return data;
};
