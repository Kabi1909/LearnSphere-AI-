import mongoose from 'mongoose';

const materialSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
    fileType: { type: String, default: 'application/pdf' },
    fileSize: { type: Number, default: 0 },
  },
  { _id: true }
);

const lessonSchema = new mongoose.Schema(
  {
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    moduleTitle: {
      type: String,
      trim: true,
      default: 'General',
      maxlength: 120,
    },
    title: {
      type: String,
      required: [true, 'Lesson title is required'],
      trim: true,
      maxlength: [180, 'Lesson title cannot exceed 180 characters'],
    },
    order: {
      type: Number,
      required: true,
      min: 1,
    },
    contentType: {
      type: String,
      enum: ['article', 'video', 'pdf', 'mixed'],
      default: 'article',
    },
    content: {
      type: String,
      default: '',
    },
    video: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
      durationMinutes: { type: Number, default: 0, min: 0 },
    },
    materials: {
      type: [materialSchema],
      default: [],
    },
    isPreview: {
      type: Boolean,
      default: false,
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

lessonSchema.index({ courseId: 1, order: 1 });

const Lesson = mongoose.model('Lesson', lessonSchema);
export default Lesson;
