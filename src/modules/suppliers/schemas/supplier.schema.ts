import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";
import { ACCOUNT_STATUS } from "../../../common/constants/app.constants";

export type SupplierDocument = Supplier & Document;

@Schema({
  timestamps: true,
  collection: "suppliers",
  toJSON: {
    virtuals: true,
    transform: (_, ret) => {
      delete ret.__v;
      return ret;
    },
  },
})
export class Supplier {
  @Prop({ type: String, required: true, unique: true, trim: true })
  name: string;

  @Prop({ type: String, required: false, trim: true })
  contactPerson?: string;

  @Prop({ type: String, required: true, trim: true })
  email: string;

  @Prop({ type: String, required: true, trim: true })
  phone: string;

  @Prop({ type: String, required: false, trim: true })
  alternatePhone?: string;

  @Prop({ type: String, required: true, trim: true })
  address: string;

  @Prop({ type: String, required: false, trim: true })
  city?: string;

  @Prop({ type: String, required: false, trim: true })
  state?: string;

  @Prop({ type: String, required: false, trim: true })
  zipCode?: string;

  @Prop({ type: String, required: false, trim: true })
  country?: string;

  @Prop({ type: String, required: false, trim: true })
  taxId?: string;

  @Prop({ type: String, required: false, trim: true })
  bankName?: string;

  @Prop({ type: String, required: false, trim: true })
  accountNumber?: string;

  @Prop({ type: String, required: false, trim: true })
  accountHolderName?: string;

  @Prop({ type: String, required: false, trim: true })
  routingNumber?: string;

  @Prop({ type: [Types.ObjectId], ref: "Product", default: [] })
  products: Types.ObjectId[];

  @Prop({ type: Number, default: 0 })
  creditLimit: number;

  @Prop({ type: Number, default: 0 })
  paymentTermsDays: number;

  @Prop({
    type: String,
    enum: Object.values(ACCOUNT_STATUS),
    default: ACCOUNT_STATUS.ACTIVE,
  })
  status: string;

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;
}

export const SupplierSchema = SchemaFactory.createForClass(Supplier);

SupplierSchema.index({ name: 1 });
SupplierSchema.index({ email: 1 });
SupplierSchema.index({ phone: 1 });
SupplierSchema.index({ status: 1 });
