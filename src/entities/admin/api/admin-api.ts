import api from '@shared/services/axios';
import { Admin } from './admin-api-types';
// @ts-ignore
export const getAdmins = async (filters) => {
  const { data } = await api.post('/Administrator/GetAdmins', {
    Filter: filters,
  });
  return data.Data;
};

export const createAdmin = async (payload: Admin) => {
  const formData = new FormData();

  formData.append('Name', payload.name);
  formData.append('LastName', payload.lastName);
  formData.append('FirstName', payload.firstName);
  formData.append('Email', payload.email);
  formData.append('Phone', payload.phone);
  formData.append('Password', payload.password);
  formData.append('Roles', JSON.stringify(payload.roles));

  if (payload.file) {
    formData.append('File', payload.file);
  }

  const { data } = await api.post('/Administrator/CreateNewAdmin', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  return data;
};

export const deleteAdmin = async (id: string) => {
  const { data } = await api.post('/Administrator/RemoveAdmin', { Id: id });
  return data;
};
