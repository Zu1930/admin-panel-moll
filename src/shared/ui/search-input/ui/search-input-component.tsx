import { Input } from 'antd';
import { FC, useState, useEffect } from 'react';
import svg from '../../../../../public/svg/search.svg';

interface SearchInputProps {
  placeholder?: string;
  width?: string;
  onSearch: (value: string) => void;
  debounceDelay?: number; // optional, default = 500ms
}

export const SearchInput: FC<SearchInputProps> = ({
  placeholder = 'Search',
  width = '287px',
  onSearch,
  debounceDelay = 500,
  ...props
}) => {
  const [value, setValue] = useState('');

  // 🧠 Debounced search
  useEffect(() => {
    const handler = setTimeout(() => {
      onSearch(value.trim());
    }, debounceDelay);

    return () => clearTimeout(handler);
  }, [value, debounceDelay, onSearch]);

  return (
    <Input
      size="large"
      placeholder={placeholder}
      prefix={<img src={svg} alt="search icon" />}
      style={{ width, borderRadius: '8px' }}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      {...props}
    />
  );
};
