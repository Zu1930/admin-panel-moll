import api from '@shared/services/axios';

export const getMallService = async (MallServicesId: string) => {
  const { data } = await api.get(`/MallServices/${MallServicesId}`);
  return data.Data;
};

export const deleteMallServices = async (MallServicesId: string) => {
  const { data } = await api.post('/MallServices/Delete', {
    Id: MallServicesId,
  });
  return data;
};

// export const createMallServices = async (payload: Admin) => {
//   const formData = new FormData();
//   console.log(payload, 'payload');

//   formData.append('Name', payload.name);
//   formData.append('LastName', payload.lastName);
//   formData.append('FirstName', payload.firstName);
//   formData.append('Email', payload.email);
//   formData.append('Phone', payload.phone);
//   formData.append('Password', payload.password);
//   formData.append('Type', String(payload.type));
//   formData.append('Roles', JSON.stringify(payload.roles));

//   if (payload.file) {
//     formData.append('File', payload.file);
//   }

//   const { data } = await api.post('/Administrator/CreateNewAdmin', formData, {
//     headers: { 'Content-Type': 'multipart/form-data' },
//   });

//   return data;
// };
