import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
  ) {}

  async validateUser(loginDto: LoginDto): Promise<any> {
    const user = await this.userService.findOne(loginDto.username);

    // Для примера используем простое сравнение, но лучше использовать bcrypt
    // const isPasswordValid = await bcrypt.compare(pass, user.password);
    if (user && user.password === loginDto.password) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  async login(user: any) {
    const payload = {
      username: user.username,
      sub: user.userId,
    };

    return {
      access_token: this.jwtService.sign(payload),
    };
  }

  // Альтернативный метод для регистрации с хешированием пароля
  async register(username: string, password: string) {
    // const hashedPassword = await bcrypt.hash(password, 12);
    // Реализация регистрации...
  }
}
