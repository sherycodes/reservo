import {
  type CreateChargeResponse,
  type PaginatedQueryResponse,
  PaginationQueryDto,
  type CreateChargePayload,
  PAYMENTS_SERVICE,
  type AuthUser,
} from '@app/common';
import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClientProxy } from '@nestjs/microservices';
import { Types } from 'mongoose';
import { firstValueFrom, timeout } from 'rxjs';
import { CreateReservationDto } from './dto/create-reservation.dto.js';
import { UpdateReservationDto } from './dto/update-reservation.dto.js';
import { Reservation } from './models/reservation.schema.js';
import { ReservationsRepository } from './reservations.repository.js';

@Injectable()
export class ReservationsService {
  constructor(
    @Inject(PAYMENTS_SERVICE) private readonly paymentsService: ClientProxy,
    private readonly reservationsRepository: ReservationsRepository,
    private readonly configService: ConfigService,
  ) {}

  private calculateAmount(startDate: Date, endDate: Date): number {
    const MS_PER_DAY = 24 * 60 * 60 * 1000;
    const nights = Math.max(
      1,
      Math.ceil((endDate.getTime() - startDate.getTime()) / MS_PER_DAY),
    );
    return nights * this.configService.getOrThrow<number>('PRICE_PER_NIGHT');
  }

  private async handlePaymentError(
    _id: Types.ObjectId,
    err: unknown,
  ): Promise<never> {
    const statusCode = (err as { statusCode?: number })?.statusCode;
    if (statusCode === 402) {
      await this.reservationsRepository.findOneAndUpdate(
        { _id },
        { status: 'failed' },
      );
      throw new HttpException('Payment failed', HttpStatus.PAYMENT_REQUIRED);
    }

    if (statusCode === 400) {
      await this.reservationsRepository.findOneAndUpdate(
        { _id },
        { status: 'failed' },
      );
      throw new BadRequestException((err as { message: string[] }).message);
    }

    throw new ServiceUnavailableException(
      'Payment service unavailable, try again',
    );
  }

  async create(
    createReservationDto: CreateReservationDto,
    { email, _id: userId }: AuthUser,
  ): Promise<Reservation> {
    const reservation = await this.reservationsRepository.create({
      startDate: createReservationDto.startDate,
      endDate: createReservationDto.endDate,
      userId,
      status: 'pending',
    });

    const amount = this.calculateAmount(
      createReservationDto.startDate,
      createReservationDto.endDate,
    );
    let charge: CreateChargeResponse;

    try {
      charge = await firstValueFrom(
        this.paymentsService
          .send<CreateChargeResponse, CreateChargePayload>('create_charge', {
            reservationId: reservation._id.toHexString(),
            amount,
            paymentMethodId: createReservationDto.paymentMethodId,
            email,
          })
          .pipe(timeout(10000)),
      );
    } catch (err) {
      return this.handlePaymentError(reservation._id, err);
    }

    return this.reservationsRepository.findOneAndUpdate(
      { _id: reservation._id },
      { status: 'success', invoiceId: charge.paymentIntentId },
    );
  }

  findOne(_id: Types.ObjectId, userId: string): Promise<Reservation> {
    return this.reservationsRepository.findOne({ _id, userId });
  }

  async findAll(
    paginationQueryDto: PaginationQueryDto,
    userId: string,
  ): Promise<PaginatedQueryResponse<Reservation>> {
    const { data, total } = await this.reservationsRepository.findAll(
      { userId },
      paginationQueryDto,
    );
    const result = {
      data,
      meta: {
        limit: paginationQueryDto.limit,
        page: paginationQueryDto.page,
        total,
        totalPages: Math.ceil(total / paginationQueryDto.limit),
      },
    };
    return result;
  }

  async update(
    _id: Types.ObjectId,
    updateReservationDto: UpdateReservationDto,
    userId: string,
  ): Promise<Reservation> {
    const { startDate, endDate } = updateReservationDto;

    if (startDate === undefined && endDate === undefined) {
      return this.reservationsRepository.findOneAndUpdate(
        { _id, userId },
        updateReservationDto,
      );
    }

    const reservation = await this.reservationsRepository.findOne({
      _id,
      userId,
    });

    const finalStartDate = startDate ?? reservation.startDate;
    const finalEndDate = endDate ?? reservation.endDate;

    if (finalEndDate <= finalStartDate) {
      throw new BadRequestException('endDate must be after startDate');
    }

    return this.reservationsRepository.findOneAndUpdate(
      { _id, userId },
      updateReservationDto,
    );
  }

  remove(_id: Types.ObjectId, userId: string): Promise<Reservation> {
    return this.reservationsRepository.findOneAndDelete({ _id, userId });
  }
}
