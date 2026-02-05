import React from 'react';
import { Button } from 'antd';
import { DownOutlined } from '@ant-design/icons';
import svg from '../../../../../public/svg/filter.svg';
import clsx from 'clsx';
import styles from './filter-button.module.css';

type Props = {
  open?: boolean; // для поворота стрелки/активного состояния
  onClick?: () => void;
  className?: string;
  style?: React.CSSProperties;
  disabled?: boolean;
  title?: string;
};

export const FilterButton: React.FC<Props> = ({
  open,
  onClick,
  className,
  style,
  disabled,
  title = 'Filters',
}) => {
  return (
    <Button
      className={clsx(styles.root, open && styles.open, className)}
      onClick={onClick}
      style={style}
      disabled={disabled}
      aria-expanded={open}
      aria-label={title}
    >
      <img src={svg} />
      <DownOutlined className={clsx(styles.chevron, open && styles.chevronOpen)} />
    </Button>
  );
};
