import { Controller, Get } from '@nestjs/common';
import { HealthStatusSchema } from 'contracts';

@Controller('health')
export class HealthController {
  @Get()
  check() {
    const status = HealthStatusSchema.parse({ status: 'ok' });
    return status;
  }
}
