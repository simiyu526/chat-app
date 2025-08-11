import mongoose from 'mongoose';

const { Schema } = mongoose;

const pollOptionSchema = new Schema({
  option: { type: String, required: true },
  votes: [{ type: Schema.Types.ObjectId, ref: 'User' }]
});

const storySchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    mediaUrl: { type: String, required: true },
    type: { type: String, enum: ['photo', 'video'], default: 'photo' },
    poll: {
      question: { type: String },
      options: [pollOptionSchema]
    },
    viewers: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    expiresAt: { type: Date, required: true, index: { expires: 0 } }
  },
  { timestamps: true }
);

export default mongoose.model('Story', storySchema);