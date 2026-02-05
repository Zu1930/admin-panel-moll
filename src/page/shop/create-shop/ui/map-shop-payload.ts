// utils/mapShopFormToPayload.ts
type LangBlock = {
  en?: { fullName?: string; description?: string; saleSize?: string; saleDescription?: string };
  am?: { fullName?: string; description?: string; saleSize?: string; saleDescription?: string };
};

type FormValues = {
  translations: LangBlock;
  hasSale?: boolean;
  category?: string; // -> ShopCategory
  filters?: string[]; // -> Categories
  from?: string; // "HH:mm" ИЛИ произвольный текст
  to?: string; // "HH:mm" ИЛИ произвольный текст
  fromAmPm?: 'AM' | 'PM';
  toAmPm?: 'AM' | 'PM';
  startWeekday?: number; // 1..7
  endWeekday?: number; // 1..7
  floor?: number;
  phone?: string;
  orderId?: string | number;
  mapId?: string;
  url?: string;
  facebook?: string;
  instagram?: string;
  topStoreOrderId?: string | number;
  topShop?: boolean; // -> IsTop
  view?: 'slim' | 'big'; // -> BigView ("true"/"false")
};

const to24 = (t?: string, ap?: 'AM' | 'PM') => {
  if (!t) return '';
  // если строка не выглядит как hh:mm — вернём как есть (поддержка текстов вроде "All day")
  const m = /^(\d{1,2}):(\d{2})$/.exec(t);
  if (!m) return t;
  const [_, hStr, mm] = m;
  const h = Number(hStr);
  if (!ap) return `${String(h).padStart(2, '0')}:${mm}`;
  const hh = (h % 12) + (ap === 'PM' ? 12 : 0);
  return `${String(hh).padStart(2, '0')}:${mm}`;
};

export function mapShopFormToPayload(values: FormValues) {
  const en = values.translations?.en || {};
  const am = values.translations?.am || {};

  return {
    OrderId: values.orderId ? Number(values.orderId) : 0,
    ShopCategory: values.category || '',
    Categories: Array.isArray(values.filters) ? values.filters : [],

    FullName: {
      am: am.fullName || '',
      en: en.fullName || '',
    },
    Description: {
      am: am.description || '',
      en: en.description || '',
    },

    StartWorkTime: to24(values.from, values.fromAmPm),
    EndWorkTime: to24(values.to, values.toAmPm),

    StartWorkWeekday: values.startWeekday ?? '',
    EndWorkWeekday: values.endWeekday ?? '',

    HasSale: values.hasSale ? 'true' : 'false', // если нужен boolean — поменяй на !!values.hasSale

    SaleSize: {
      am: am.saleSize || '',
      en: en.saleSize || '',
    },
    SaleDescription: {
      am: am.saleDescription || '',
      en: en.saleDescription || '',
    },

    URL: values.url || '',
    FacebookURL: values.facebook || '',
    InstagramURL: values.instagram || '',
    PhoneNumber: values.phone || '',

    IsTop: values.topShop ?? null,
    TopStoreOrderId: values.topStoreOrderId ? Number(values.topStoreOrderId) : 0,

    BigView: values.view === 'big' ? 'true' : 'false',
    BigViewURL: '', // файлы отправляешь отдельно — оставляем пусто
    SlimView: '', // файлы отправляешь отдельно — оставляем пусто

    Floor: values.floor ?? '',
    MappedInId: values.mapId || '',
  };
}
