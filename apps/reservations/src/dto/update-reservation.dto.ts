import { PartialType, PickType } from '@nestjs/mapped-types';
import { CreateReservationDto } from './create-reservation.dto.js';

export class UpdateReservationDto extends PartialType(
  PickType(CreateReservationDto, ['startDate', 'endDate']),
) {}
