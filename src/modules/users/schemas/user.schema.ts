import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";
import { ACCOUNT_STATUS } from "../../../common/constants/app.constants";

export type UserDocument = User & Document;

@Schema({
  timestamps: true,
  collection: "users",
  toJSON: {
    virtuals: true,
    transform: (_, ret: Record<string, unknown>) => {
      delete ret["password"];
      delete ret["__v"];
      return ret;
    },
  },
})
export class User {
  @Prop({ type: String, required: true, trim: true })
  firstName: string;

  @Prop({ type: String, required: true, trim: true })
  lastName: string;

  @Prop({
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  })
  email: string;

  @Prop({ type: String, required: true })
  password: string;

  @Prop({ type: String, required: false, trim: true })
  phone?: string;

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

  @Prop({ type: Types.ObjectId, ref: "Role", required: true })
  role: Types.ObjectId;

  @Prop({
    type: String,
    enum: Object.values(ACCOUNT_STATUS),
    default: ACCOUNT_STATUS.ACTIVE,
  })
  status: string;

  @Prop({ type: Boolean, default: false })
  isEmailVerified: boolean;

  @Prop({ type: Date, required: false })
  emailVerifiedAt?: Date;

  @Prop({ type: Date, required: false })
  lastLoginAt?: Date;

  @Prop({ type: Number, default: 0 })
  loginAttempts: number;

  @Prop({ type: Date, required: false })
  lockedUntil?: Date;

  @Prop({ type: String, required: false })
  avatar?: string;

  @Prop({ type: String, required: false })
  refreshToken?: string;

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean;

  @Prop({ type: Date, required: false })
  deletedAt?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.index({ email: 1 });
UserSchema.index({ role: 1 });
UserSchema.index({ status: 1 });
UserSchema.index({ createdAt: -1 });
