import { CanActivate, ExecutionContext } from '@nestjs/common';
import { UsersService } from '../users.service';
import { Role } from '../user.entity';

export class AdminGuard implements CanActivate {
  constructor(private userService: UsersService) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    if (!request.currentUser) {
      return false;
    }
    if (request.currentUser.role === Role.ADMIN) {
      return true;
    }
    return false;
  }
}
