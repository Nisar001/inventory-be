import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";

export type InventoryDocument = Inventory & Document;

@Schema({
  timestamps: true,
  collection: "inventory",
  toJSON: {
    virtuals: true,
    transform: (_, ret) => {
      delete ret.__v;
      return ret;
    },
  },
})
export class Inventory {
  @Prop({ type: Types.ObjectId, ref: "Product", required: true })
  product: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: "Warehouse", required: true })
  warehouse: Types.ObjectId;

  @Prop({ type: Number, required: true, default: 0 })
  quantity: number;

  @Prop({ type: Number, required: true, default: 0 })
  reservedQuantity: number;

  @Prop({ type: Number, required: false, default: 0 })
  damagedQuantity: number;

  @Prop({ type: Date, required: false })
  lastStockCheck?: Date;

  @Prop({ type: Date, required: false })
  expiryDate?: Date;

  @Prop({ type: String, required: false })
  batchNumber?: string;

  @Prop({
    type: [
      {
        date: Date,
        quantity: Number,
        type: String,
        reference: String,
      },
    ],
    default: [],
  })
  stockMovements: Array<{
    date: Date;
    quantity: number;
    type: string;
    reference: string;
  }>;

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;
}

export const InventorySchema = SchemaFactory.createForClass(Inventory);

InventorySchema.index({ product: 1, warehouse: 1 }, { unique: true });
InventorySchema.index({ warehouse: 1 });
InventorySchema.index({ quantity: 1 });
InventorySchema.index({ expiryDate: 1 });
