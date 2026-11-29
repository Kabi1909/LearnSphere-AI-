import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema(
  {
    questionText: {
      type: String,
      required: [true, 'Question text is required'],
      trim: true,
    },
    questionType: {
      type: String,
      enum: ['mcq', 'true_false'],
      default: 'mcq',
    },
    options: {
      type: [String],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length >= 2 && arr.length <= 6,
        message: 'A question must have between 2 and 6 options',
      },
    },
    correctOptionIndex: {
      type: Number,
      required: true,
      min: 0,
    },
    explanation: {
      type: String,
      default: '',
      trim: true,
    },
    points: {
      type: Number,
      default: 1,
      min: 1,
    },
  },
  { _id: true }
);

const quizSchema = new mongoose.Schema(
  {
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
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Quiz title is required'],
      trim: true,
      maxlength: [160, 'Quiz title cannot exceed 160 characters'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'medium',
    },
    timeLimitMinutes: {
      type: Number,
      default: 15,
      min: 0,
    },
    passingScorePercent: {
      type: Number,
      default: 60,
      min: 0,
      max: 100,
    },
    maxAttempts: {
      type: Number,
      default: 3,
      min: 0,
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
    generatedByAI: {
      type: Boolean,
      default: false,
    },
    questions: {
      type: [questionSchema],
      default: [],
    },
    totalPoints: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

quizSchema.index({ courseId: 1, isPublished: 1 });
quizSchema.index({ lessonId: 1 });

quizSchema.pre('save', function computeTotalPoints(next) {
  this.totalPoints = (this.questions || []).reduce(
    (sum, q) => sum + (Number(q.points) || 1),
    0
  );
  next();
});

quizSchema.methods.toStudentSafeObject = function toStudentSafeObject() {
  const obj = this.toObject({ virtuals: false });
  delete obj.__v;
  obj.questions = (obj.questions || []).map((q) => ({
    _id: q._id,
    questionText: q.questionText,
    questionType: q.questionType,
    options: q.options,
    points: q.points,
  }));
  return obj;
};

const Quiz = mongoose.model('Quiz', quizSchema);
export default Quiz;
