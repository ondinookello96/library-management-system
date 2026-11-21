import {
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Role, User } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { isPrismaKnownRequestError } from '../prisma/prisma-error';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';

type PublicUser = Pick<User, 'id' | 'email' | 'name' | 'role'>;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    if (dto.role !== undefined && dto.role !== Role.PATRON) {
      throw new ForbiddenException('A role cannot be assigned during registration.');
    }

    const password = await bcrypt.hash(dto.password, 12);
    try {
      const user = await this.prisma.user.create({
        data: {
          email: dto.email,
          password,
          name: dto.name ?? null,
        },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
        },
      });

      return this.createAuthResponse(user);
    } catch (error) {
      if (
        isPrismaKnownRequestError(error) &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('An account with this email already exists.');
      }

      throw error;
    }
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
      select: {
        id: true,
        email: true,
        password: true,
        name: true,
        role: true,
      },
    });

    if (!user || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    const publicUser = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    };
    return this.createAuthResponse(publicUser);
  }

  private async createAuthResponse(user: PublicUser) {
    const accessToken = await this.jwtService.signAsync({ sub: user.id });
    return {
      access_token: accessToken,
      user,
    };
  }
}
