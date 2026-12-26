export type User = {
  id: number;
  username: string;
  email: string | null;
};

export type NewUser = Omit<User, 'id'>;

export type UserWithSearchCount = User & { searchCount: number };
