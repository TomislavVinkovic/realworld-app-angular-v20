export interface User {
  email: string;
  token: string;
  refreshToken?: string;
  username: string;
  bio: string | null;
  image: string | null;
}