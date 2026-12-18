import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Request } from 'express';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();

    // Mutation endpoints are protected when API_WRITE_KEY is configured.
    const configuredKey = process.env.API_WRITE_KEY;
    if (!configuredKey) return true;

    const suppliedKey = request.header('x-api-key');
    if (suppliedKey !== configuredKey) {
      throw new UnauthorizedException('Invalid or missing x-api-key');
    }
    return true;
  }
}
