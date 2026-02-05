import api from '@shared/services/axios';
import { Filters } from '../types/transaction-types';

export const getTransactions = async (payload: Filters) => {
  const { data } = await api.post('/User/GetTransactionHistory', payload);
  return data.Data;
};
