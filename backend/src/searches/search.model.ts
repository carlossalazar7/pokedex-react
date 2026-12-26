export type SearchRecord = {
  id: number;
  username: string;
  email: string | null;
  term: string;
  typeFilter: string | null;
  createdAt: string;
};

export type NewSearch = Omit<SearchRecord, 'id' | 'createdAt'>;

export type SearchQuery = {
  user: string;
  page: number;
  pageSize: number;
};

export type SearchPage = {
  items: SearchRecord[];
  total: number;
  page: number;
  pageSize: number;
};
