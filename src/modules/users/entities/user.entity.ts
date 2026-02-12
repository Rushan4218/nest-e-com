import { User } from 'generated/prisma/client';

export class UserEntity {
  message: string;
  users: User[];
}
