import { ProductType } from 'src/types';

export interface Tab {
  name?: string;
  id: ProductType;
  roles: string[];
  label: string;
  icon: string;
  userType: string;
  path: string;
}
