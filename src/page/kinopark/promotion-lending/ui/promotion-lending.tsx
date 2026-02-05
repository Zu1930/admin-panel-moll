import { FormMultiLang } from '@page/kinopark/blog-and-events/ui/create-event-form';
import { useHeader } from '@shared/hooks/use-header';
import { Button, Checkbox, Flex, Input, Select } from 'antd';
import { useEffect } from 'react';
import styles from '../styles/promotion-lending.module.css';
import { PromoUploads } from './promo-uploads';

export const PromotionLending = () => {
  const { setTitle, setTitleHandleBack, setHandleBack } = useHeader();

  useEffect(() => {
    setTitle('Promotion Lending');
    setTitleHandleBack('');
    setHandleBack(() => {});
  }, []);

  return (
    <>
      <Flex justify="flex-end" gap="small" style={{ marginBottom: '16px', marginTop: '16px' }}>
        <Button type="default" className={styles.button_discard}>
          Discard
        </Button>
        <Button type="default" className={styles.button_save}>
          Save
        </Button>
      </Flex>
      <Flex gap={8} style={{ height: '700px' }}>
        <Flex
          vertical
          style={{
            width: '100%',
            height: '100%',
          }}
          gap="small"
        >
          <Flex
            vertical
            gap="small"
            style={{
              width: '100%',
              height: '100%',
              background: 'white',
              padding: '12px',
              borderRadius: '12px',
            }}
          >
            <Flex gap="small">
              <Flex vertical style={{ width: '100%' }}>
                <span style={{ marginBottom: '5px' }}>Web Page State</span>
                <Select
                  mode="multiple"
                  size="large"
                  style={{ width: '100%' }}
                  placeholder="Select"
                />
              </Flex>
              <Flex vertical style={{ width: '100%' }}>
                <span style={{ marginBottom: '5px' }}>Instruction Body Type</span>
                <Select
                  mode="multiple"
                  size="large"
                  style={{ width: '100%' }}
                  placeholder="Select"
                />
              </Flex>
            </Flex>
            <div className={styles.select}>
              <span>URL</span>
              <Input placeholder="Video Link" size="large" />
            </div>
            <Flex gap="small">
              <div className={styles.checkbox_promocode}>
                <Checkbox>Get Promocode Button</Checkbox>
              </div>
              <div className={styles.checkbox_trailer}>
                <Checkbox>Trailer Button</Checkbox>
              </div>
            </Flex>
          </Flex>
          <PromoUploads />
        </Flex>
        <FormMultiLang />
      </Flex>
    </>
  );
};
