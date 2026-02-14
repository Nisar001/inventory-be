import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document } from "mongoose";

export type WarehouseDocument = Warehouse & Document;

@Schema({
  timestamps: true,
  collection: "warehouses",
  toJSON: {
    virtuals: true,
    transform: (_, ret) => {
      delete ret.__v;
      return ret;
    },
  },
})
export class Warehouse {
  @Prop({ type: String, required: true, unique: true, trim: true })
  name: string;

  @Prop({ type: String, required: false, trim: true })
  code?: string;

  @Prop({ type: String, required: false, trim: true })
  address?: string;

  @Prop({ type: String, required: false, trim: true })
  city?: string;

  @Prop({ type: String, required: false, trim: true })
  state?: string;

  @Prop({ type: String, required: false, trim: true })
  zipCode?: string;

  @Prop({ type: String, required: false, trim: true })
  country?: string;

  @Prop({ type: String, required: false, trim: true })
  phone?: string;

  @Prop({ type: String, required: false, trim: true })
  email?: string;

  @Prop({ type: String, required: false, trim: true })
  managerName?: string;

  @Prop({
    type: {
      latitude: Number,
      longitude: Number,
    },
    required: false,
  })
  coordinates?: { latitude: number; longitude: number };

  @Prop({ type: Number, default: 0 })
  capacity: number;

  @Prop({ type: Boolean, default: true })
  isActive: boolean;

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;
}

export const WarehouseSchema = SchemaFactory.createForClass(Warehouse);

WarehouseSchema.index({ name: 1 });
WarehouseSchema.index({ code: 1 });
WarehouseSchema.index({ isActive: 1 });
