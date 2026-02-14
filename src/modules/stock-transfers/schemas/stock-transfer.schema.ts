import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";
import { STOCK_TRANSFER_STATUS } from "../../../common/constants/app.constants";

export type StockTransferDocument = StockTransfer & Document;

@Schema({
  timestamps: true,
  collection: "stock_transfers",
  toJSON: {
    virtuals: true,
    transform: (_, ret) => {
      delete ret.__v;
      return ret;
    },
  },
})
export class StockTransfer {
  @Prop({ type: String, required: true, unique: true, trim: true })
  transferNumber: string;

  @Prop({ type: Types.ObjectId, ref: "Warehouse", required: true })
  fromWarehouse: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: "Warehouse", required: true })
  toWarehouse: Types.ObjectId;

  @Prop({
    type: [
      {
        product: { type: Types.ObjectId, ref: "Product" },
        quantity: Number,
      },
    ],
    default: [],
  })
  items: Array<{
    product: Types.ObjectId;
    quantity: number;
  }>;

  @Prop({
    type: String,
    enum: Object.values(STOCK_TRANSFER_STATUS),
    default: STOCK_TRANSFER_STATUS.INITIATED,
  })
  status: string;

  @Prop({ type: Date, required: false })
  shipDate?: Date;

  @Prop({ type: Date, required: false })
  receivedDate?: Date;

  @Prop({ type: String, required: false, trim: true })
  notes?: string;

  @Prop({ type: Types.ObjectId, ref: "User", required: false })
  initiatedBy?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: "User", required: false })
  receivedBy?: Types.ObjectId;

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;
}

export const StockTransferSchema = SchemaFactory.createForClass(StockTransfer);

StockTransferSchema.index({ transferNumber: 1 });
StockTransferSchema.index({ fromWarehouse: 1 });
StockTransferSchema.index({ toWarehouse: 1 });
StockTransferSchema.index({ status: 1 });
StockTransferSchema.index({ createdAt: -1 });
