import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document } from "mongoose";
import { ACCOUNT_STATUS } from "../../../common/constants/app.constants";

export type CustomerDocument = Customer & Document;

@Schema({
  timestamps: true,
  collection: "customers",
  toJSON: {
    virtuals: true,
    transform: (_, ret) => {
      delete ret.__v;
      return ret;
    },
  },
})
export class Customer {
  @Prop({ type: String, required: true, trim: true })
  firstName: string;

  @Prop({ type: String, required: true, trim: true })
  lastName: string;

  @Prop({ type: String, required: false, trim: true, unique: true })
  email?: string;

  @Prop({ type: String, required: true, trim: true })
  phone: string;

  @Prop({ type: String, required: false, trim: true })
  alternatePhone?: string;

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

  @Prop({
    type: String,
    enum: ["retail", "wholesale", "both"],
    default: "retail",
  })
  customerType: string;

  @Prop({ type: String, required: false, trim: true })
  taxId?: string;

  @Prop({
    type: String,
    enum: Object.values(ACCOUNT_STATUS),
    default: ACCOUNT_STATUS.ACTIVE,
  })
  status: string;

  @Prop({ type: Number, default: 0 })
  totalPurchases: number;

  @Prop({ type: Number, default: 0 })
  creditLimit: number;

  @Prop({ type: Number, default: 0 })
  outstandingBalance: number;

  @Prop({ type: Date, required: false })
  lastPurchaseDate?: Date;

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;
}

export const CustomerSchema = SchemaFactory.createForClass(Customer);

CustomerSchema.index({ email: 1 });
CustomerSchema.index({ phone: 1 });
CustomerSchema.index({ customerType: 1 });
CustomerSchema.index({ status: 1 });
CustomerSchema.index({ createdAt: -1 });
