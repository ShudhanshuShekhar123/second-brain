import mongoose, { Document, Schema } from 'mongoose';

export type SourceType = 'note' | 'url' | 'chat' | 'pdf';

export interface ISource extends Document {
  userId: string;
  type: SourceType;
  title: string;
  url: string | null;
  sender: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const SourceSchema = new Schema<ISource>(
  {
    userId: { type: String, required: true, index: true, default: 'default-user' },
    type: { type: String, enum: ['note', 'url', 'chat', 'pdf'], required: true },
    title: { type: String, required: true },
    url: { type: String, default: null },
    sender: { type: String, default: null },
  },
  { timestamps: true }
);

export const Source = mongoose.model<ISource>('Source', SourceSchema);
