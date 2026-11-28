import { type CreateChargeResponse } from '@app/common';
import { Controller, UsePipes, ValidationPipe } from '@nestjs/common';
import { MessagePattern, Payload, RpcException } from '@nestjs/microservices';
import { CreateChargeDto } from './dto/create-charge.dto.js';
import { PaymentsService } from './payments.service.js';

@Controller()
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @MessagePattern('create_charge')
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      exceptionFactory: (errors) =>
        new RpcException({
          statusCode: 400,
          message: errors.flatMap((e) => Object.values(e.constraints ?? {})),
        }),
    }),
  )
  createCharge(
    @Payload() data: CreateChargeDto,
  ): Promise<CreateChargeResponse> {
    return this.paymentsService.createCharge(data);
  }
}
