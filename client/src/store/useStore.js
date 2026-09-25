import { create } from 'zustand'
import api from '../api/axios'

const useStore = create((set) => ({
  // Auth
  user: JSON.parse(localStorage.getItem('user')) || null,
  token: localStorage.getItem('token') || null,

  login: async (email, password) => {
    const res = await api.post('/auth/login', { email, password })
    localStorage.setItem('token', res.data.token)
    localStorage.setItem('user', JSON.stringify(res.data.user))
    set({ user: res.data.user, token: res.data.token })
  },

  register: async (name, email, password) => {
    const res = await api.post('/auth/register', { name, email, password })
    localStorage.setItem('token', res.data.token)
    localStorage.setItem('user', JSON.stringify(res.data.user))
    set({ user: res.data.user, token: res.data.token })
  },

  logout: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    set({ user: null, token: null, courses: [], assignments: [] })
  },

  // Courses
  courses: [],
  fetchCourses: async () => {
    const res = await api.get('/courses')
    set({ courses: res.data })
  },
  addCourse: async (course) => {
    const res = await api.post('/courses', course)
    set((state) => ({ courses: [...state.courses, res.data] }))
  },
  deleteCourse: async (id) => {
    await api.delete(`/courses/${id}`)
    set((state) => ({ courses: state.courses.filter((c) => c._id !== id) }))
  },

  // Assignments
  assignments: [],
  fetchAssignments: async () => {
    const res = await api.get('/assignments')
    set({ assignments: res.data })
  },
  addAssignment: async (assignment) => {
    const res = await api.post('/assignments', assignment)
    set((state) => ({ assignments: [...state.assignments, res.data] }))
  },
  deleteAssignment: async (id) => {
    await api.delete(`/assignments/${id}`)
    set((state) => ({ assignments: state.assignments.filter((a) => a._id !== id) }))
  },
  toggleComplete: async (id, completed) => {
    const res = await api.put(`/assignments/${id}`, { completed })
    set((state) => ({
      assignments: state.assignments.map((a) => a._id === id ? res.data : a)
    }))
  },
}))

export default useStore