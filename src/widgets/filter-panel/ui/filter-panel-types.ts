export type ColSpan = 1 | 2 | 3;

export type BaseField<T extends string = string> = {
  name: T;
  label?: string;
  placeholder?: string;
  colSpan?: ColSpan;
  disabled?: boolean;
  hidden?: boolean;
};

export type TextField<T extends string = string> = BaseField<T> & {
  type: 'text' | 'number';
};

export type SelectOption = { label: string; value: string | number };

export type SelectField<T extends string = string> = BaseField<T> & {
  type: 'select' | 'multiselect';
  options: SelectOption[];
  showSearch?: boolean;
};

export type SwitchField<T extends string = string> = BaseField<T> & {
  type: 'switch';
};

export type DateField<T extends string = string> = BaseField<T> & {
  type: 'date';
};

export type FieldConfig<T extends string = string> =
  | TextField<T>
  | SelectField<T>
  | SwitchField<T>
  | DateField<T>;

export type FilterValues<T extends string = string> = Partial<Record<T, any>>;
