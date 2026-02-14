import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";
import { PAYMENT_STATUS } from "../../../common/constants/app.constants";

export type PaymentDocument = Payment & Document;

@Schema({
  timestamps: true,
  collection: "payments",
  toJSON: {
    virtuals: true,
    transform: (_, ret) => {
      delete ret.__v;
      return ret;
    },
  },
})
export class Payment {
  @Prop({ type: String, required: true, unique: true, trim: true })
  transactionId: string;

  @Prop({
    type: String,
    enum: ["invoice", "purchase_order", "credit_note"],
    required: true,
  })
  referenceType: string;

  @Prop({ type: Types.ObjectId, required: true })
  referenceId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: "Customer", required: false })
  customer?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: "Supplier", required: false })
  supplier?: Types.ObjectId;

  @Prop({ type: Number, required: true })
  amount: number;

  @Prop({
    type: String,
    enum: ["cash", "check", "online", "bank_transfer", "credit_card", "other"],
    required: true,
  })
  paymentMethod: string;

  @Prop({
    type: String,
    enum: Object.values(PAYMENT_STATUS),
    default: PAYMENT_STATUS.COMPLETED,
  })
  status: string;

  @Prop({ type: Date, required: false, default: () => new Date() })
  paidDate?: Date;

  @Prop({ type: String, required: false, trim: true })
  referenceNumber?: string;

  @Prop({ type: String, required: false, trim: true })
  notes?: string;

  @Prop({ type: Types.ObjectId, ref: "User", required: false })
  recordedBy?: Types.ObjectId;

  @Prop({ type: Object, required: false })
  metadata?: Record<string, unknown>;

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);

PaymentSchema.index({ transactionId: 1 });
PaymentSchema.index({ referenceId: 1 });
PaymentSchema.index({ customer: 1 });
PaymentSchema.index({ supplier: 1 });
PaymentSchema.index({ status: 1 });
PaymentSchema.index({ createdAt: -1 });
