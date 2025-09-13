export type UserRole = 'student' | 'lecturer' | 'admin'

export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  role: UserRole
  createdAt: string
  updatedAt: string
}

export interface Course {
  id: string
  title: string
  code: string
  description: string
  lecturerId: string
  lecturer?: User
  students?: User[]
  createdAt: string
  updatedAt: string
}

export interface Assignment {
  id: string
  title: string
  description: string
  courseId: string
  course?: Course
  dueDate: string
  maxGrade: number
  createdAt: string
  updatedAt: string
}

export interface Grade {
  id: string
  studentId: string
  student?: User
  assignmentId: string
  assignment?: Assignment
  grade: number
  feedback?: string
  createdAt: string
  updatedAt: string
}

export interface LoginForm {
  email: string
  password: string
}

export interface RegisterForm {
  email: string
  password: string
  firstName: string
  lastName: string
  role: UserRole
}