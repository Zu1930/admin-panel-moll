import { Button as AntButton, ButtonProps as AntButtonProps } from 'antd';

import { FC } from 'react';

interface ButtonProps extends AntButtonProps {
  title?: string;
  size?: 'large' | 'middle' | 'small';
  colorType?: 'primary' | 'secondary';
}

export const Button: FC<ButtonProps> = ({
  title,
  size = 'large',
  colorType = 'primary',
  disabled,
  ...props
}) => {
  return (
    <AntButton
      size={size}
      type="primary"
      disabled={disabled}
      style={{
        background: `${disabled ? '#D1D5E3' : colorType === 'primary' ? '#E65896' : '#FFFFFF'}`,
        color: `${colorType !== 'primary' ? '#E65896' : '#FFFFFF'}`,
        border: `1px solid ${colorType === 'secondary' && '#E65896'}`,
        borderRadius: '12.5px',
      }}
      {...props}
    >
      {title}
    </AntButton>
  );
};
