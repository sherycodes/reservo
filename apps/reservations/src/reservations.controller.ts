import {
  AuthServiceGuard,
  CurrentUser,
  PaginationQueryDto,
  type UserDto,
} from '@app/common';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { CreateReservationDto } from './dto/create-reservation.dto.js';
import { UpdateReservationDto } from './dto/update-reservation.dto.js';
import { ReservationsService } from './reservations.service.js';

@UseGuards(AuthServiceGuard)
@Controller('reservations')
export class ReservationsController {
  constructor(private readonly reservationsService: ReservationsService) {}

  @Post()
  create(@Body() data: CreateReservationDto, @CurrentUser() user: UserDto) {
    return this.reservationsService.create(data, user._id);
  }

  @Get(':id')
  findOne(@Param('id', ParseObjectIdPipe) id: Types.ObjectId) {
    return this.reservationsService.findOne(id);
  }

  @Get()
  findAll(@Query() query: PaginationQueryDto) {
    return this.reservationsService.findAll(query);
  }

  @Patch(':id')
  update(
    @Param('id', ParseObjectIdPipe) id: Types.ObjectId,
    @Body() data: UpdateReservationDto,
  ) {
    return this.reservationsService.update(id, data);
  }

  @Delete(':id')
  remove(@Param('id', ParseObjectIdPipe) id: Types.ObjectId) {
    return this.reservationsService.remove(id);
  }
}
