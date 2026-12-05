export const ROLES = {
  student: {
    label: 'Student',
    description: 'Explore jobs and manage your placement journey.',
    email: 'student@rai.edu',
    password: 'Password@123',
  },

  recruiter: {
    label: 'Recruiter',
    description: 'Post jobs and discover talented candidates.',
    email: 'recruiter@acme.com',
    password: 'Password@123',
  },

  officer: {
    label: 'Placement Officer',
    description: 'Manage placements, students and recruiters.',
    email: 'officer@rai.edu',
    password: 'Password@123',
  },
};

export const ROLE_KEYS = Object.keys(ROLES);

export const ROLE_LABEL = {
  student: 'Student',
  recruiter: 'Recruiter',
  officer: 'Placement Officer',
};

export const ROLE_HOME = {
  student: '/student',
  recruiter: '/recruiter',
  officer: '/officer',
};