import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";
import { LOG_ACTION } from "../../../common/constants/app.constants";

export type AuditLogDocument = AuditLog & Document;

@Schema({
  timestamps: true,
  collection: "audit_logs",
  toJSON: {
    virtuals: true,
    transform: (_, ret) => {
      delete ret.__v;
      return ret;
    },
  },
})
export class AuditLog {
  @Prop({ type: String, enum: Object.values(LOG_ACTION), required: true })
  action: string;

  @Prop({ type: String, required: true, trim: true })
  entity: string;

  @Prop({ type: Types.ObjectId, required: false })
  entityId?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: "User", required: true })
  userId: Types.ObjectId;

  @Prop({ type: String, required: false, trim: true })
  userEmail?: string;

  @Prop({ type: Object, required: false })
  oldValues?: Record<string, any>;

  @Prop({ type: Object, required: false })
  newValues?: Record<string, any>;

  @Prop({ type: String, required: false, trim: true })
  ipAddress?: string;

  @Prop({ type: String, required: false, trim: true })
  userAgent?: string;

  @Prop({ type: String, required: false, trim: true })
  details?: string;

  @Prop({ type: Date, required: false })
  timestamp?: Date;

  @Prop({ type: String, required: false, trim: true })
  userName?: string;

  @Prop({ type: Object, required: false })
  changes?: Record<string, unknown>;

  @Prop({ type: Types.ObjectId, required: false })
  resourceId?: Types.ObjectId;
}

export const AuditLogSchema = SchemaFactory.createForClass(AuditLog);

AuditLogSchema.index({ action: 1 });
AuditLogSchema.index({ entity: 1 });
AuditLogSchema.index({ userId: 1 });
AuditLogSchema.index({ createdAt: -1 });
