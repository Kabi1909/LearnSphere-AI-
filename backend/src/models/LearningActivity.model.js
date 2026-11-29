import mongoose from 'mongoose';

const learningActivitySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    lessonId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lesson',
      default: null,
    },
    eventType: {
      type: String,
      enum: ['lesson_completed', 'quiz_submitted', 'course_enrolled', 'ai_chat_message'],
      required: true,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

learningActivitySchema.index({ createdAt: -1, eventType: 1 });
learningActivitySchema.index({ userId: 1, createdAt: -1 });
learningActivitySchema.index({ courseId: 1, createdAt: -1 });

const LearningActivity = mongoose.model('LearningActivity', learningActivitySchema);
export default LearningActivity;
