import { AbstractDocument } from '@app/common';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export const RESERVATION_STATUSES = ['pending', 'success', 'failed'] as const;
export type ReservationStatus = (typeof RESERVATION_STATUSES)[number];

@Schema({ versionKey: false, timestamps: true })
export class Reservation extends AbstractDocument {
  @Prop({ required: true })
  startDate: Date;

  @Prop({ required: true })
  endDate: Date;

  @Prop({ required: true })
  userId: string;

  @Prop({ type: String, enum: RESERVATION_STATUSES, default: 'pending' })
  status: ReservationStatus;

  @Prop()
  invoiceId?: string;
}

export const ReservationSchema = SchemaFactory.createForClass(Reservation);
