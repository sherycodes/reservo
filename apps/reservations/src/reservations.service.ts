import { Injectable } from '@nestjs/common';
import { Types } from 'mongoose';
import { CreateReservationDto } from './dto/create-reservation.dto.js';
import { UpdateReservationDto } from './dto/update-reservation.dto.js';
import { Reservation } from './models/reservation.schema.js';
import { ReservationsRepository } from './reservations.repository.js';

@Injectable()
export class ReservationsService {
  constructor(
    private readonly reservationsRepository: ReservationsRepository,
  ) {}

  create(createReservationDto: CreateReservationDto): Promise<Reservation> {
    return this.reservationsRepository.create(createReservationDto);
  }

  findOne(_id: Types.ObjectId): Promise<Reservation> {
    return this.reservationsRepository.findOne({ _id });
  }

  findAll(): Promise<Reservation[]> {
    return this.reservationsRepository.findAll({});
  }

  update(
    _id: Types.ObjectId,
    updateReservationDto: UpdateReservationDto,
  ): Promise<Reservation> {
    return this.reservationsRepository.findOneAndUpdate(
      { _id },
      updateReservationDto,
    );
  }

  remove(_id: Types.ObjectId): Promise<Reservation> {
    return this.reservationsRepository.findOneAndDelete({ _id });
  }
}
