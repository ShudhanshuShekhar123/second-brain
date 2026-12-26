import mongoose, { Document, Schema, Types } from 'mongoose';
import type { SourceType } from './Source.js';

export interface IChunk extends Document {
  userId: string;
  sourceId: Types.ObjectId;
  content: string;
  sourceType: SourceType;
  sender: string | null;
  url: string | null;
  eventDate: Date;
  embedding: number[];
  createdAt: Date;
  updatedAt: Date;
}

const ChunkSchema = new Schema<IChunk>(
  {
    userId: { type: String, required: true, index: true, default: 'default-user' },
    sourceId: {
      type: Schema.Types.ObjectId,
      ref: 'Source',
      required: true,
      index: true,
    },
    content: { type: String, required: true },
    sourceType: {
      type: String,
      enum: ['note', 'url', 'chat', 'pdf'],
      required: true,
    },
    sender: { type: String, default: null },
    url: { type: String, default: null },
    eventDate: { type: Date, required: true, default: Date.now },
    embedding: { type: [Number], required: true },
  },
  { timestamps: true }
);

export const Chunk = mongoose.model<IChunk>('Chunk', ChunkSchema);
