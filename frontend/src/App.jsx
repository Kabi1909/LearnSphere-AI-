import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { GuestRoute } from './components/guards/GuestRoute';
import { ProtectedRoute } from './components/guards/ProtectedRoute';
import { RoleRoute } from './components/guards/RoleRoute';
import { ConditionalLayout } from './components/layout/ConditionalLayout';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { ToastProvider } from './context/ToastContext';

import AdminDashboard from './pages/admin/AdminDashboard';
import CourseModerationPage from './pages/admin/CourseModerationPage';
import UserManagementPage from './pages/admin/UserManagementPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import CourseEditorPage from './pages/instructor/CourseEditorPage';
import CourseStudentsPage from './pages/instructor/CourseStudentsPage';
import InstructorDashboard from './pages/instructor/InstructorDashboard';
import LessonBuilderPage from './pages/instructor/LessonBuilderPage';
import MyCoursesPage from './pages/instructor/MyCoursesPage';
import QuizBuilderPage from './pages/instructor/QuizBuilderPage';
import CourseCatalogPage from './pages/public/CourseCatalogPage';
import CourseDetailPage from './pages/public/CourseDetailPage';
import LandingPage from './pages/public/LandingPage';
import NotFoundPage from './pages/shared/NotFoundPage';
import NotificationsPage from './pages/shared/NotificationsPage';
import ProfilePage from './pages/shared/ProfilePage';
import AIAssistantPage from './pages/student/AIAssistantPage';
import CoursePlayerPage from './pages/student/CoursePlayerPage';
import MyLearningPage from './pages/student/MyLearningPage';
import QuizAttemptPage from './pages/student/QuizAttemptPage';
import QuizResultPage from './pages/student/QuizResultPage';
import StudentDashboard from './pages/student/StudentDashboard';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <NotificationProvider>
            <Routes>
              {/* Public Landing */}
              <Route path="/" element={<LandingPage />} />

              {/* Guest-only Auth */}
              <Route element={<GuestRoute />}>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
              </Route>

              {/* Public or Logged-In Course Browsing */}
              <Route element={<ConditionalLayout />}>
                <Route path="/courses" element={<CourseCatalogPage />} />
                <Route path="/courses/:courseId" element={<CourseDetailPage />} />
              </Route>

              {/* Authenticated Routes */}
              <Route element={<ProtectedRoute />}>
                <Route element={<DashboardLayout />}>
                  {/* Shared */}
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/notifications" element={<NotificationsPage />} />
                  <Route path="/ai-assistant" element={<AIAssistantPage />} />

                  {/* Admin */}
                  <Route element={<RoleRoute allowedRoles={['admin']} />}>
                    <Route path="/admin/dashboard" element={<AdminDashboard />} />
                    <Route path="/admin/users" element={<UserManagementPage />} />
                    <Route path="/admin/courses" element={<CourseModerationPage />} />
                  </Route>

                  {/* Instructor + Admin */}
                  <Route element={<RoleRoute allowedRoles={['instructor', 'admin']} />}>
                    <Route path="/instructor/dashboard" element={<InstructorDashboard />} />
                    <Route path="/instructor/courses" element={<MyCoursesPage />} />
                    <Route path="/instructor/courses/new" element={<CourseEditorPage />} />
                    <Route path="/instructor/courses/:courseId/edit" element={<CourseEditorPage />} />
                    <Route path="/instructor/courses/:courseId/lessons" element={<LessonBuilderPage />} />
                    <Route path="/instructor/courses/:courseId/quizzes" element={<QuizBuilderPage />} />
                    <Route path="/instructor/courses/:courseId/students" element={<CourseStudentsPage />} />
                  </Route>

                  {/* Student */}
                  <Route element={<RoleRoute allowedRoles={['student']} />}>
                    <Route path="/student/dashboard" element={<StudentDashboard />} />
                    <Route path="/student/learning" element={<MyLearningPage />} />
                    <Route path="/learn/:courseId" element={<CoursePlayerPage />} />
                    <Route path="/quizzes/:quizId" element={<QuizAttemptPage />} />
                    <Route path="/quizzes/:quizId/result" element={<QuizResultPage />} />
                  </Route>
                </Route>
              </Route>

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </NotificationProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
