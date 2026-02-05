import { Flex, Form, FormInstance, Input, Segmented, Typography } from 'antd';
import { FC, useState } from 'react';

const options = ['English', 'Armenia'] as const;
type Lang = (typeof options)[number];

type infoFields = {
  fullName: string;
  description: string;
};
// @ts-ignore
type saleFields = {
  saleSize: string;
  description: string;
};

interface ShopFormProps {
  form: FormInstance;
}

const { Text } = Typography;

export const ShopForm: FC<ShopFormProps> = ({ form }) => {
  const [lang, setLang] = useState<Lang>('English');
  const [info, setInfo] = useState<Record<Lang, infoFields>>({
    English: { fullName: '', description: '' },
    Armenia: { fullName: '', description: '' },
  });
  // const [sale, setSale] = useState<Record<Lang, saleFields>>({
  //   English: { saleSize: '', description: '' },
  //   Armenia: { saleSize: '', description: '' },
  // });

  const handleChangeInfo = (field: keyof infoFields, value: string) => {
    setInfo((prev) => {
      const updated = {
        ...prev,
        [lang]: {
          ...prev[lang],
          [field]: value,
        },
      };
      form.setFieldValue('contentByLang', updated);
      return updated;
    });
  };

  return (
    <Form layout="vertical" style={{ width: '100%' }}>
      <Flex vertical gap="small" style={{ width: '100%' }}>
        <Flex gap="small" style={{ width: '100%' }}>
          <Flex
            vertical
            gap="small"
            style={{
              width: '100%',
              backgroundColor: '#FFFF',
              borderRadius: '8px',
              padding: '16px',
            }}
          >
            <Segmented
              value={lang}
              size="large"
              onChange={(v) => setLang(v as Lang)}
              options={options as unknown as string[]}
              className="lang-segmented"
            />

            <Text className="field-label">Name</Text>
            <Input
              placeholder="Type here"
              value={info[lang].fullName}
              // @ts-ignore
              onChange={(e) => handleChange('fullName', e.target.value)}
              className="rounded-input"
              size="large"
            />

            <Text className="field-label">Title</Text>

            <Text className="field-label">Description</Text>
            <Input.TextArea
              placeholder="Type"
              value={info[lang].description}
              // @ts-ignore
              onChange={(e) => handleChange('description', e.target.value)}
              autoSize={{ minRows: 4, maxRows: 5 }}
              className="rounded-input"
            />
          </Flex>
          {/* @ts-ignore */}
          <Flex
            style={{ width: '100%', background: 'white', padding: '12px', borderRadius: '8px' }}
          ></Flex>
        </Flex>
        <Flex>
          <Flex
            vertical
            gap="small"
            style={{
              width: '100%',
              backgroundColor: '#FFFF',
              borderRadius: '8px',
              padding: '16px',
            }}
          >
            <Segmented
              value={lang}
              size="large"
              onChange={(v) => setLang(v as Lang)}
              options={options as unknown as string[]}
              className="lang-segmented"
            />

            <Text className="field-label">Name</Text>
            <Input
              placeholder="Type here"
              value={info[lang].fullName}
              onChange={(e) => handleChangeInfo('fullName', e.target.value)}
              className="rounded-input"
              size="large"
            />

            <Text className="field-label">Title</Text>

            <Text className="field-label">Description</Text>
            <Input.TextArea
              placeholder="Type"
              value={info[lang].description}
              onChange={(e) => handleChangeInfo('description', e.target.value)}
              autoSize={{ minRows: 4, maxRows: 5 }}
              className="rounded-input"
            />
          </Flex>
          <Flex>2</Flex>
        </Flex>
        <Flex>
          <Flex>1</Flex>
          <Flex>2</Flex>
        </Flex>
      </Flex>
    </Form>
  );
};
