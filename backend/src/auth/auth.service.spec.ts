import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

describe('AuthService', () => {
  let service: AuthService;
  let usersService: UsersService;
  let jwtService: JwtService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: {
            findByEmail: jest.fn(),
            create: jest.fn(),
            findById: jest.fn(),
            validatePassword: jest.fn(),
          },
        },
        {
          provide: JwtService,
          useValue: { sign: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    usersService = module.get<UsersService>(UsersService);
    jwtService = module.get<JwtService>(JwtService);
  });

  it('should return tokens for valid credentials', async () => {
    const mockUser = {
      id: '1',
      email: 'test@example.com',
      passwordHash: await bcrypt.hash('password123', 10),
      firstName: 'Jan',
      lastName: 'Kowalski',
      role: 'USER',
    };
    jest.spyOn(usersService, 'findByEmail').mockResolvedValue(mockUser as any);
    jest.spyOn(usersService, 'validatePassword').mockResolvedValue(true);
    jest.spyOn(jwtService, 'sign').mockReturnValue('mock_token');

    const result = await service.login('test@example.com', 'password123');

    expect(result).toHaveProperty('accessToken');
    expect(result.user.email).toBe('test@example.com');
  });

  it('should throw UnauthorizedException for invalid password', async () => {
    const mockUser = {
      id: '1',
      email: 'test@example.com',
      passwordHash: await bcrypt.hash('password123', 10),
      firstName: 'Jan',
      lastName: 'Kowalski',
      role: 'USER',
    };
    jest.spyOn(usersService, 'findByEmail').mockResolvedValue(mockUser as any);
    jest.spyOn(usersService, 'validatePassword').mockResolvedValue(false);

    await expect(
      service.login('test@example.com', 'wrongpassword'),
    ).rejects.toThrow(UnauthorizedException);
  });
});
