import { IsEmail, IsEnum, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Role } from '../user.entity';

export class CreateUserDto {
  @ApiProperty({ example: 'kunalpop@gmail.com', required: true })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'soni@123', required: true })
  @IsString()
  password: string;

  @ApiProperty()
  @IsOptional()
  @IsEnum(Role)
  role: Role;
}
