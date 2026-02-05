export const collectMallServicesFormData = async (form: any) => {
  const v = await form.validateFields();

  const payload = {
    Title: { am: v.Title?.am ?? '', en: v.Title?.en ?? '' },
    Description: { am: v.Description?.am ?? '', en: v.Description?.en ?? '' },
    OrderId: Number(v.OrderId ?? 0),
    ButtonAvailability: Boolean(v.ButtonAvailability),
    ButtonText: { am: v.ButtonText?.am ?? '', en: v.ButtonText?.en ?? '' },
    ButtonRedirectURL: v.ButtonRedirectURL ?? '',
    Status: Number(v.Status ?? 0),
  };

  const fd = new FormData();
  // Лучше отправлять JSON частью как Blob, чтобы сервер видел правильный content-type
  fd.append('data', new Blob([JSON.stringify(payload)], { type: 'application/json' }));

  if (v.Image instanceof File) {
    fd.append('Image', v.Image, v.Image.name);
  }

  return fd;
};
