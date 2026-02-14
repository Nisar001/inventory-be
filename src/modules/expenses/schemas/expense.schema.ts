import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";

export type ExpenseDocument = Expense & Document;

@Schema({
  timestamps: true,
  collection: "expenses",
  toJSON: {
    virtuals: true,
    transform: (_, ret) => {
      delete ret.__v;
      return ret;
    },
  },
})
export class Expense {
  @Prop({ type: String, required: true, unique: true, trim: true })
  expenseNumber: string;

  @Prop({ type: String, required: true, trim: true })
  category: string;

  @Prop({ type: String, required: false, trim: true })
  description?: string;

  @Prop({ type: Number, required: true })
  amount: number;

  @Prop({
    type: String,
    enum: ["paid", "pending", "cancelled"],
    default: "paid",
  })
  status: string;

  @Prop({ type: Date, required: false })
  expenseDate?: Date;

  @Prop({ type: String, required: false, trim: true })
  vendor?: string;

  @Prop({ type: String, required: false, trim: true })
  invoiceNumber?: string;

  @Prop({ type: String, required: false, trim: true })
  notes?: string;

  @Prop({ type: Types.ObjectId, ref: "User", required: false })
  recordedBy?: Types.ObjectId;

  @Prop({ type: String, required: false, trim: true })
  receiptUrl?: string;

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;
}

export const ExpenseSchema = SchemaFactory.createForClass(Expense);

ExpenseSchema.index({ expenseNumber: 1 });
ExpenseSchema.index({ category: 1 });
ExpenseSchema.index({ status: 1 });
ExpenseSchema.index({ expenseDate: -1 });
