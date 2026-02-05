import { Button, ConfigProvider, Flex, Form, Input, Typography } from 'antd';
import Cookies from 'js-cookie';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import useMessage from 'antd/es/message/useMessage';

import { useUserStore } from '@entities/user/model/user-store';
import api from '@shared/services/axios';

import svg from '../../../../public/stroke_welcom.svg';
import icon from '../../../../public/svg/YM-logo-vertical.svg';

import styles from './login-styles.module.css';

const { Text } = Typography;

const { Item } = Form;

export const Login = () => {
  const navigate = useNavigate();
  const [isSuccess, setIsSuccess] = useState(false);
  const [messageApi, contextHolder] = useMessage();
  const [loading, isLoading] = useState(false);
  const [error, setError] = useState('');

  const { setUser } = useUserStore();

  const onFinish = async (values: { email: string; password: string }) => {
    isLoading(true);

    try {
      const { data } = await api.post('/Administrator/Login', {
        Username: values.email.trim(),
        Password: values.password.trim(),
      });

      if (data.HasError) {
        isLoading(false);
        setError(data.Message);
        return;
      }

      Cookies.set('AuthorizationToken', data.Data.AuthorizationToken, {
        expires: 7,
        secure: true,
        sameSite: 'Strict',
      });

      const { data: userData } = await api.post('/Administrator/GetAdminByIdNew', {
        Id: data.Data.AdminId,
      });

      setUser({
        adminId: userData.Data.AdminId,
        name: userData.Data.FirstName
          ? `${userData.Data.FirstName} ${userData.Data.LastName}`
          : userData.Data.Name,
        email: userData.Data?.Email,
      });

      isLoading(false);

      setTimeout(() => {
        setIsSuccess(true);
      }, 500);
      // @ts-ignore
    } catch ({ message }) {
      messageApi.error(message);
    }
  };

  useEffect(() => {
    if (isSuccess) {
      const timer = setTimeout(() => {
        navigate('/');
      }, 1500);

      return () => clearTimeout(timer);
    }
  }, [isSuccess, navigate]);

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimaryHover: '#cc4a7e',
          colorLinkHover: '#cc4a7e',
        },
      }}
    >
      {contextHolder}
      <Flex className={styles.login_wrapper}>
        {isSuccess ? (
          <Flex className={styles.success_wrapper}>
            <div className={styles.success_content}>
              <h1 className={styles.success_text}>Welcome!</h1>
              <div className={styles.success_circle}>
                <div className={styles.success_circle_second}>
                  <img src={svg} alt="" />
                </div>
              </div>
            </div>
          </Flex>
        ) : (
          <div className={styles.login_content_container}>
            <img src={icon} />
            <div className={styles.login_form}>
              <section className={styles.login_form_section}>
                <h1>Welcome to our back office Sign In to see latest updates.</h1>
                <p style={{ color: '#80879E' }}>Enter your details to proceed further</p>
              </section>

              <Form layout="vertical" onFinish={onFinish} className={styles.login_form_section}>
                <Item
                  label="Log In"
                  name="email"
                  rules={[
                    { required: true, message: 'Please enter your email' },
                    { min: 4, message: 'Email must be at least 4 characters' },
                  ]}
                >
                  <Input className={styles.login_form_item} placeholder="Username" />
                </Item>

                <Item
                  label="Password"
                  name="password"
                  rules={[
                    { required: true, message: 'Please enter your password' },
                    {
                      min: 6,
                      message: 'Password must be at least 6 characters',
                    },
                  ]}
                >
                  <Input.Password className={styles.login_form_item} placeholder="Password" />
                </Item>
                {error && (
                  <Item>
                    <Text style={{ color: 'red' }}>{error}</Text>
                  </Item>
                )}

                <Item>
                  <Button
                    className={styles.login_form_button}
                    type="primary"
                    htmlType="submit"
                    loading={loading}
                    block
                  >
                    Log In
                  </Button>
                </Item>
              </Form>

              <section className={styles.login_form_section}>
                <p>
                  If you don’t remember your credentials or have any problems with the login{' '}
                  <span>Contact your administrator</span>
                </p>
              </section>
            </div>
          </div>
        )}
      </Flex>
    </ConfigProvider>
  );
};
