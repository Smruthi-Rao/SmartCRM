export interface Account {
  id: string;
  name: string;
  industry: string | null;
  website: string | null;
  phone: string | null;
  address: string | null;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  owner: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  _count: {
    contacts: number;
    deals: number;
  };
}

export interface AccountListResponse {
  items: Account[];
  total: number;
  page: number;
  pageSize: number;
}

export interface AccountFormValues {
  name: string;
  industry: string;
  website: string;
  phone: string;
  address: string;
}
