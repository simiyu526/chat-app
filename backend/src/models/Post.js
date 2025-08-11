import mongoose from 'mongoose';

const { Schema } = mongoose;

const commentSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const postSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    imageUrl: { type: String, required: true },
    caption: { type: String, default: '' },
    tags: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    hashtags: [{ type: String, index: true }],
    likes: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    reactions: { type: Map, of: [{ type: Schema.Types.ObjectId, ref: 'User' }] },
    comments: [commentSchema]
  },
  { timestamps: true }
);

export default mongoose.model('Post', postSchema);