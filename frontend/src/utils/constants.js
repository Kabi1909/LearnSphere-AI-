export const ROLES = {
  ADMIN: 'admin',
  INSTRUCTOR: 'instructor',
  STUDENT: 'student',
};

export const COURSE_CATEGORIES = [
  'Web Development',
  'Artificial Intelligence',
  'Frontend Engineering',
  'Data Science',
  'Cloud & DevOps',
  'Cybersecurity',
  'Mobile Development',
  'UI/UX Design',
];

export const COURSE_LEVELS = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

export const ROLE_HOME_ROUTES = {
  admin: '/admin/dashboard',
  instructor: '/instructor/dashboard',
  student: '/student/dashboard',
};
