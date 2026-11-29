import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import AIChatSession from '../models/AIChatSession.model.js';
import Course from '../models/Course.model.js';
import Enrollment from '../models/Enrollment.model.js';
import LearningActivity from '../models/LearningActivity.model.js';
import Lesson from '../models/Lesson.model.js';
import Notification from '../models/Notification.model.js';
import Quiz from '../models/Quiz.model.js';
import QuizAttempt from '../models/QuizAttempt.model.js';
import User from '../models/User.model.js';

const daysAgo = (days) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - days);
  return d;
};

const runSeed = async () => {
  await connectDB();

  const shouldReset = process.argv.includes('--reset');
  const existingAdmin = await User.findOne({ email: 'admin@learnsphere.edu' });

  if (existingAdmin && !shouldReset) {
    console.log('Seed data already exists. Pass --reset to re-seed from scratch.');
    await mongoose.connection.close();
    return;
  }

  if (shouldReset) {
    await Promise.all([
      User.deleteMany({}),
      Course.deleteMany({}),
      Lesson.deleteMany({}),
      Enrollment.deleteMany({}),
      Quiz.deleteMany({}),
      QuizAttempt.deleteMany({}),
      AIChatSession.deleteMany({}),
      Notification.deleteMany({}),
      LearningActivity.deleteMany({}),
    ]);
    console.log('Cleared existing database collections.');
  }

  const [adminHash, instructorHash, studentHash] = await Promise.all([
    bcrypt.hash('Admin@123', 12),
    bcrypt.hash('Instructor@123', 12),
    bcrypt.hash('Student@123', 12),
  ]);

  const [admin, instructor, maya, student, liam] = await User.create([
    {
      name: 'Elena Vance',
      email: 'admin@learnsphere.edu',
      passwordHash: adminHash,
      role: 'admin',
      bio: 'Platform Administrator overseeing LearnSphere AI operations.',
      isActive: true,
    },
    {
      name: 'Dr. Marcus Chen',
      email: 'instructor@learnsphere.edu',
      passwordHash: instructorHash,
      role: 'instructor',
      bio: 'Principal Full-Stack & AI Systems Architect with 12+ years building production MERN platforms.',
      isActive: true,
    },
    {
      name: 'Maya Patel',
      email: 'maya@learnsphere.ai',
      passwordHash: instructorHash,
      role: 'instructor',
      bio: 'Frontend Design Systems Lead & React Performance Specialist.',
      isActive: true,
    },
    {
      name: 'Alex Rivera',
      email: 'student@learnsphere.edu',
      passwordHash: studentHash,
      role: 'student',
      bio: 'Software engineering learner exploring MERN stack and Generative AI.',
      isActive: true,
    },
    {
      name: 'Liam OConnor',
      email: 'liam@learnsphere.ai',
      passwordHash: studentHash,
      role: 'student',
      bio: 'Computer science student passionate about web apps.',
      isActive: true,
    },
  ]);

  const [mernCourse, geminiCourse, reactCourse, draftCourse] = await Course.create([
    {
      title: 'Full-Stack MERN Mastery',
      description:
        'Master production-grade MongoDB, Express.js, React, and Node.js architecture. Build secure REST APIs, JWT authentication with refresh rotation, RBAC authorization, and scalable frontend dashboards.',
      category: 'Web Development',
      level: 'intermediate',
      tags: ['MERN', 'MongoDB', 'Express', 'React', 'Node.js', 'JWT'],
      instructorId: instructor._id,
      status: 'published',
      enrollmentCount: 2,
      lessonCount: 4,
      estimatedDurationMinutes: 85,
    },
    {
      title: 'Applied Generative AI with Google Gemini',
      description:
        'Design backend-orchestrated AI assistants, structured JSON quiz generators, prompt engineering guardrails, and context grounding pipelines using the Google Gemini SDK.',
      category: 'Artificial Intelligence',
      level: 'advanced',
      tags: ['Gemini API', 'Generative AI', 'Structured Output', 'Node.js'],
      instructorId: instructor._id,
      status: 'published',
      enrollmentCount: 2,
      lessonCount: 3,
      estimatedDurationMinutes: 65,
    },
    {
      title: 'Modern React & Tailwind UI Architecture',
      description:
        'Craft clean, responsive, accessible interfaces with React Router, custom hooks, Axios interceptors, Tailwind CSS design systems, and data visualization with Recharts.',
      category: 'Frontend Engineering',
      level: 'beginner',
      tags: ['React', 'Tailwind CSS', 'Recharts', 'Vite'],
      instructorId: maya._id,
      status: 'published',
      enrollmentCount: 1,
      lessonCount: 3,
      estimatedDurationMinutes: 55,
    },
    {
      title: 'Cloud Deployment & DevOps for MERN Apps (Draft)',
      description:
        'Upcoming curriculum covering Docker containers, CI/CD pipelines, environment management, and MongoDB Atlas production tuning.',
      category: 'DevOps',
      level: 'intermediate',
      tags: ['Docker', 'CI/CD', 'MongoDB Atlas'],
      instructorId: instructor._id,
      status: 'draft',
      enrollmentCount: 0,
      lessonCount: 1,
      estimatedDurationMinutes: 20,
    },
  ]);

  const mernLessons = await Lesson.create([
    {
      courseId: mernCourse._id,
      moduleTitle: 'Module 1: Backend Architecture',
      title: 'Designing Layered Express APIs & Mongoose Models',
      order: 1,
      contentType: 'article',
      isPreview: true,
      video: { durationMinutes: 20 },
      content: `### Why Layer Your Backend?\n\nSeparating routes, Zod validation, controllers, services, and Mongoose models ensures every piece has one clear responsibility.\n\n- **Routes:** Define URL paths, authentication, and RBAC guards.\n- **Controllers:** Parse HTTP inputs and return standardized JSON envelopes.\n- **Services:** Execute business rules, transactions, and external API calls.\n- **Models:** Enforce schema validation and database indexes.\n\nAlways normalize unbounded collections like Lessons and QuizAttempts into their own MongoDB collections rather than embedding infinite arrays inside Course documents.`,
    },
    {
      courseId: mernCourse._id,
      moduleTitle: 'Module 1: Backend Architecture',
      title: 'Dual-Token JWT Authentication & RBAC Security',
      order: 2,
      contentType: 'article',
      isPreview: false,
      video: { durationMinutes: 25 },
      content: `### Secure Authentication Pattern\n\nStoring long-lived JWTs in \`localStorage\` exposes them to XSS scripts. Instead, LearnSphere uses:\n\n1. **Short-lived Access Token (15m)** kept in React memory and sent via \`Authorization: Bearer <token>\`.\n2. **Long-lived Refresh Token (7d)** stored in an \`HttpOnly\`, \`SameSite=Lax\` cookie, with its SHA-256 hash persisted in MongoDB.\n3. **Token Rotation:** Every \`/auth/refresh\` call rotates the refresh hash to detect token reuse.\n\nCombine route-level \`authorize('instructor', 'admin')\` checks with service-level ownership verification to prevent IDOR attacks.`,
    },
    {
      courseId: mernCourse._id,
      moduleTitle: 'Module 2: Assessment & Progress',
      title: 'Server-Side Auto-Grading & Progress Tracking',
      order: 3,
      contentType: 'article',
      isPreview: false,
      video: { durationMinutes: 20 },
      content: `### Never Trust Client-Side Grading\n\nWhen delivering quizzes to students, always strip \`correctOptionIndex\` and \`explanation\` from GET payloads.\n\nWhen the student submits their selections to \`POST /quizzes/:id/submit\`, the backend:\n- Verifies enrollment and remaining attempts.\n- Scores each answer against stored ground truth.\n- Persists a \`QuizAttempt\` audit record.\n- Returns detailed explanations immediately after submission.`,
    },
    {
      courseId: mernCourse._id,
      moduleTitle: 'Module 2: Assessment & Progress',
      title: 'MongoDB Aggregation Pipelines for Learning Analytics',
      order: 4,
      contentType: 'article',
      isPreview: false,
      video: { durationMinutes: 20 },
      content: `### Powering Dashboards with Aggregations\n\nUse an append-only \`LearningActivity\` collection with compound indexes on \`{ createdAt: -1, eventType: 1 }\` to power Recharts daily trends efficiently using \`$match\` and \`$group\` with \`$dateToString\`.`,
    },
  ]);

  const geminiLessons = await Lesson.create([
    {
      courseId: geminiCourse._id,
      moduleTitle: 'Module 1: Gemini Foundations',
      title: 'Backend-Proxied Gemini Integration & Prompt Guardrails',
      order: 1,
      contentType: 'article',
      isPreview: true,
      video: { durationMinutes: 20 },
      content: `### Keeping API Keys Safe\n\nNever call the Gemini API directly from React. Always proxy requests through Express so:\n- Your \`GEMINI_API_KEY\` stays private on the server.\n- You can apply per-user rate limiting.\n- You can inject verified course and lesson context on the backend.`,
    },
    {
      courseId: geminiCourse._id,
      moduleTitle: 'Module 1: Gemini Foundations',
      title: 'Context-Grounded AI Tutoring Sessions',
      order: 2,
      contentType: 'article',
      isPreview: false,
      video: { durationMinutes: 25 },
      content: `### Grounding the Tutor\n\nLoad the active course overview and lesson text (trimmed safely to a token budget), attach a sliding window of recent messages from \`AIChatSession\`, and use \`systemInstruction\` to keep responses focused, accurate, and pedagogical.`,
    },
    {
      courseId: geminiCourse._id,
      moduleTitle: 'Module 2: Structured Generation',
      title: 'Generating Validated Quizzes with JSON Schemas',
      order: 3,
      contentType: 'article',
      isPreview: false,
      video: { durationMinutes: 20 },
      content: `### Enforcing Output Structure\n\nBy configuring \`responseMimeType: "application/json"\` and a \`responseSchema\` in Gemini, then validating the parsed JSON with Zod on the backend, instructors receive ready-to-review draft quizzes with zero malformed payloads.`,
    },
  ]);

  await Lesson.create([
    {
      courseId: reactCourse._id,
      moduleTitle: 'Module 1: UI Foundations',
      title: 'Vite, Tailwind CSS & Component Composition',
      order: 1,
      contentType: 'article',
      isPreview: true,
      video: { durationMinutes: 15 },
      content: `### Modular Frontend Architecture\n\nOrganize reusable primitives (\`Button\`, \`Card\`, \`Modal\`, \`Badge\`) separately from role-specific pages and feature widgets like \`AITutorDrawer\`.`,
    },
    {
      courseId: reactCourse._id,
      moduleTitle: 'Module 1: UI Foundations',
      title: 'Axios Interceptors & Silent JWT Refresh',
      order: 2,
      contentType: 'article',
      isPreview: false,
      video: { durationMinutes: 20 },
      content: `### Handling 401 Responses Gracefully\n\nQueue concurrent failed 401 requests behind a single \`/auth/refresh\` promise so multiple parallel dashboard calls don't trigger duplicate token rotations.`,
    },
    {
      courseId: reactCourse._id,
      moduleTitle: 'Module 2: Data Visualization',
      title: 'Building Responsive Dashboards with Recharts',
      order: 3,
      contentType: 'article',
      isPreview: false,
      video: { durationMinutes: 20 },
      content: `### Clear Learning Telemetry\n\nWrap Recharts \`AreaChart\`, \`BarChart\`, and \`PieChart\` inside \`ResponsiveContainer\` with clean tooltips and consistent color tokens.`,
    },
  ]);

  await Lesson.create([
    {
      courseId: draftCourse._id,
      moduleTitle: 'Module 1: Containers',
      title: 'Dockerizing Node.js & React Apps',
      order: 1,
      contentType: 'article',
      isPreview: false,
      video: { durationMinutes: 20 },
      content: 'Draft lesson content for containerizing MERN apps.',
    },
  ]);

  const [mernQuiz] = await Quiz.create([
    {
      courseId: mernCourse._id,
      lessonId: mernLessons[1]._id,
      createdBy: instructor._id,
      title: 'MERN Architecture & Security Checkpoint',
      description: 'Test your understanding of layered Express APIs, JWT refresh flows, and RBAC.',
      difficulty: 'medium',
      timeLimitMinutes: 10,
      passingScorePercent: 60,
      maxAttempts: 3,
      isPublished: true,
      generatedByAI: false,
      questions: [
        {
          questionText:
            'Where should the long-lived JWT refresh token be stored to minimize XSS exposure?',
          questionType: 'mcq',
          options: [
            'In an HttpOnly cookie with SameSite protection',
            'Inside window.localStorage in plain text',
            'Inside a React component URL query string',
            'In a public Redux persisted cookie readable by JS',
          ],
          correctOptionIndex: 0,
          explanation:
            'HttpOnly cookies cannot be read by client-side JavaScript, protecting refresh tokens from XSS scripts.',
          points: 2,
        },
        {
          questionText:
            'True or False: Correct quiz answers should be omitted from GET responses sent to students before submission.',
          questionType: 'true_false',
          options: ['True', 'False'],
          correctOptionIndex: 0,
          explanation:
            'True. Stripping correctOptionIndex and explanations prior to submission ensures assessment integrity.',
          points: 1,
        },
        {
          questionText:
            'Why should Lessons and QuizAttempts be stored in their own MongoDB collections rather than embedded indefinitely in Course documents?',
          questionType: 'mcq',
          options: [
            'To prevent exceeding MongoDB’s 16 MB document limit and allow targeted indexing',
            'Because Mongoose does not support arrays of subdocuments',
            'Because MongoDB cannot query nested fields',
            'To disable foreign key references completely',
          ],
          correctOptionIndex: 0,
          explanation:
            'Separating unbounded collections avoids document bloat and makes sorting, pagination, and analytics queries fast.',
          points: 2,
        },
        {
          questionText:
            'Which layer is responsible for verifying that an instructor actually owns the course they are attempting to modify?',
          questionType: 'mcq',
          options: [
            'The backend service/middleware ownership check alongside RBAC',
            'Only the React frontend sidebar visibility',
            'The browser’s CORS policy',
            'The Vite bundler configuration',
          ],
          correctOptionIndex: 0,
          explanation:
            'Defense in depth requires enforcing both role permissions and resource ownership on the server.',
          points: 1,
        },
      ],
    },
    {
      courseId: geminiCourse._id,
      lessonId: geminiLessons[2]._id,
      createdBy: instructor._id,
      title: 'Gemini API & Structured Outputs Assessment',
      description: 'Verify your grasp of backend AI proxying, grounding, and JSON schemas.',
      difficulty: 'medium',
      timeLimitMinutes: 10,
      passingScorePercent: 60,
      maxAttempts: 3,
      isPublished: true,
      generatedByAI: true,
      questions: [
        {
          questionText:
            'Why must the Google Gemini API key be used exclusively inside the Express backend?',
          questionType: 'mcq',
          options: [
            'To prevent exposing the secret key in browser bundles and enable rate limiting',
            'Because React cannot make HTTPS requests',
            'Because JSON cannot be parsed in the browser',
            'To bypass CORS completely',
          ],
          correctOptionIndex: 0,
          explanation:
            'Any secret shipped in frontend JavaScript can be extracted by users. Backend proxying secures credentials and enforces quotas.',
          points: 1,
        },
        {
          questionText:
            'True or False: AI-generated quizzes should be validated with a schema like Zod and saved as drafts before publishing.',
          questionType: 'true_false',
          options: ['True', 'False'],
          correctOptionIndex: 0,
          explanation:
            'True. Server-side validation guarantees structural correctness while the draft state allows human review.',
          points: 1,
        },
      ],
    },
  ]);

  await Enrollment.create([
    {
      studentId: student._id,
      courseId: mernCourse._id,
      status: 'active',
      completedLessons: [mernLessons[0]._id, mernLessons[1]._id],
      lastAccessedLessonId: mernLessons[2]._id,
      progressPercent: 50,
      enrolledAt: daysAgo(6),
    },
    {
      studentId: student._id,
      courseId: geminiCourse._id,
      status: 'active',
      completedLessons: [geminiLessons[0]._id],
      lastAccessedLessonId: geminiLessons[1]._id,
      progressPercent: 33,
      enrolledAt: daysAgo(4),
    },
    {
      studentId: liam._id,
      courseId: mernCourse._id,
      status: 'completed',
      completedLessons: mernLessons.map((l) => l._id),
      lastAccessedLessonId: mernLessons[3]._id,
      progressPercent: 100,
      enrolledAt: daysAgo(10),
      completedAt: daysAgo(2),
    },
    {
      studentId: liam._id,
      courseId: geminiCourse._id,
      status: 'active',
      completedLessons: [],
      lastAccessedLessonId: geminiLessons[0]._id,
      progressPercent: 0,
      enrolledAt: daysAgo(3),
    },
    {
      studentId: liam._id,
      courseId: reactCourse._id,
      status: 'active',
      completedLessons: [],
      enrolledAt: daysAgo(1),
    },
  ]);

  await QuizAttempt.create([
    {
      quizId: mernQuiz._id,
      courseId: mernCourse._id,
      studentId: student._id,
      attemptNumber: 1,
      answers: mernQuiz.questions.map((q) => ({
        questionId: q._id,
        selectedOptionIndex: 0,
        isCorrect: true,
        pointsAwarded: q.points,
      })),
      score: 6,
      totalPoints: 6,
      percentage: 100,
      passed: true,
      startedAt: daysAgo(3),
      submittedAt: daysAgo(3),
      timeTakenSeconds: 145,
    },
    {
      quizId: mernQuiz._id,
      courseId: mernCourse._id,
      studentId: liam._id,
      attemptNumber: 1,
      answers: mernQuiz.questions.map((q, idx) => ({
        questionId: q._id,
        selectedOptionIndex: idx === 2 ? 1 : 0,
        isCorrect: idx !== 2,
        pointsAwarded: idx === 2 ? 0 : q.points,
      })),
      score: 4,
      totalPoints: 6,
      percentage: 67,
      passed: true,
      startedAt: daysAgo(2),
      submittedAt: daysAgo(2),
      timeTakenSeconds: 210,
    },
  ]);

  await AIChatSession.create({
    userId: student._id,
    courseId: mernCourse._id,
    lessonId: mernLessons[1]._id,
    title: 'Understanding JWT Refresh Rotation',
    messages: [
      {
        role: 'user',
        content: 'Why do we store a SHA-256 hash of the refresh token in MongoDB?',
        createdAt: daysAgo(3),
      },
      {
        role: 'model',
        content:
          'Storing a one-way SHA-256 hash of the refresh token ensures that even if database records were ever inspected, raw tokens cannot be used directly. On each refresh, we also rotate the token so old tokens are immediately invalidated.',
        createdAt: daysAgo(3),
      },
    ],
  });

  await LearningActivity.create([
    { userId: liam._id, courseId: mernCourse._id, eventType: 'course_enrolled', createdAt: daysAgo(10) },
    { userId: liam._id, courseId: mernCourse._id, lessonId: mernLessons[0]._id, eventType: 'lesson_completed', createdAt: daysAgo(9) },
    { userId: liam._id, courseId: mernCourse._id, lessonId: mernLessons[1]._id, eventType: 'lesson_completed', createdAt: daysAgo(8) },
    { userId: student._id, courseId: mernCourse._id, eventType: 'course_enrolled', createdAt: daysAgo(6) },
    { userId: student._id, courseId: mernCourse._id, lessonId: mernLessons[0]._id, eventType: 'lesson_completed', createdAt: daysAgo(5) },
    { userId: student._id, courseId: geminiCourse._id, eventType: 'course_enrolled', createdAt: daysAgo(4) },
    { userId: student._id, courseId: mernCourse._id, lessonId: mernLessons[1]._id, eventType: 'lesson_completed', createdAt: daysAgo(4) },
    { userId: student._id, courseId: mernCourse._id, eventType: 'quiz_submitted', createdAt: daysAgo(3) },
    { userId: student._id, courseId: mernCourse._id, lessonId: mernLessons[1]._id, eventType: 'ai_chat_message', createdAt: daysAgo(3) },
    { userId: liam._id, courseId: mernCourse._id, eventType: 'quiz_submitted', createdAt: daysAgo(2) },
    { userId: student._id, courseId: geminiCourse._id, lessonId: geminiLessons[0]._id, eventType: 'lesson_completed', createdAt: daysAgo(1) },
    { userId: liam._id, courseId: reactCourse._id, eventType: 'course_enrolled', createdAt: daysAgo(1) },
  ]);

  await Notification.create([
    {
      recipientId: student._id,
      type: 'quiz_graded',
      title: 'Quiz Graded: MERN Architecture & Security Checkpoint',
      message: 'You scored 100% (6/6 pts) — Passed!',
      link: `/quizzes/${mernQuiz._id}/result`,
      isRead: false,
    },
    {
      recipientId: student._id,
      type: 'enrollment',
      title: 'Welcome to Full-Stack MERN Mastery',
      message: 'Continue Lesson 3 whenever you are ready.',
      link: `/learn/${mernCourse._id}`,
      isRead: true,
      readAt: daysAgo(4),
    },
    {
      recipientId: instructor._id,
      type: 'enrollment',
      title: 'New student enrolled',
      message: 'Alex Rivera enrolled in "Applied Generative AI with Google Gemini".',
      link: `/instructor/courses/${geminiCourse._id}/students`,
      isRead: false,
    },
    {
      recipientId: admin._id,
      type: 'system',
      title: 'LearnSphere AI Initialized',
      message: 'Demo platform data seeded with courses, quizzes, and analytics.',
      link: '/admin/dashboard',
      isRead: false,
    },
  ]);

  console.log('Database seeded successfully!');
  console.log('Demo Accounts:');
  console.log('  Admin:      admin@learnsphere.edu      / Admin@123');
  console.log('  Instructor: instructor@learnsphere.edu / Instructor@123');
  console.log('  Student:    student@learnsphere.edu    / Student@123');

  await mongoose.connection.close();
};

runSeed().catch(async (err) => {
  console.error('Seeding failed:', err);
  await mongoose.connection.close().catch(() => {});
  process.exit(1);
});
