import { Injectable } from '@nestjs/common';

@Injectable()
export class UserService {
  private readonly users = [
    {
      userId: '1',
      username: 'john',
      password: 'password',
    },
    {
      userId: '2',
      username: 'maria',
      password: 'password',
    },
  ];

  async findOne(username: string): Promise<any> {
    return this.users.find((user) => user.username === username);
  }

  async findById(userId: string): Promise<any> {
    return this.users.find((user) => user.userId === userId);
  }
}
