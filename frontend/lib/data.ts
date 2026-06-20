export interface Column {
  id: string
  name: string
}

export interface Card {
  id: string
  columnId: string
  title: string
  details: string
  dueDate?: string // ISO date "YYYY-MM-DD"
}

export const initialColumns: Column[] = [
  { id: 'col-1', name: 'To Do' },
  { id: 'col-2', name: 'In Progress' },
  { id: 'col-3', name: 'In Review' },
  { id: 'col-4', name: 'Done' },
  { id: 'col-5', name: 'Blocked' },
]

export const initialCards: Card[] = [
  {
    id: 'card-1',
    columnId: 'col-1',
    title: 'Design new homepage',
    details: 'Create wireframes and mockups for the updated homepage layout.',
    dueDate: '2026-06-25',
  },
  {
    id: 'card-2',
    columnId: 'col-1',
    title: 'Set up CI/CD pipeline',
    details: 'Configure GitHub Actions for automated testing and deployment.',
    dueDate: '2026-06-30',
  },
  {
    id: 'card-3',
    columnId: 'col-2',
    title: 'Implement user auth',
    details: 'Add OAuth2 login with Google and GitHub providers.',
    dueDate: '2026-06-15',
  },
  {
    id: 'card-4',
    columnId: 'col-2',
    title: 'Refactor API layer',
    details: 'Extract service logic from controllers into a dedicated service layer.',
  },
  {
    id: 'card-5',
    columnId: 'col-3',
    title: 'Write unit tests',
    details: 'Add test coverage for the payment processing module.',
    dueDate: '2026-06-20',
  },
  {
    id: 'card-6',
    columnId: 'col-4',
    title: 'Update dependencies',
    details: 'Bump all packages to latest stable versions and resolve conflicts.',
  },
  {
    id: 'card-7',
    columnId: 'col-5',
    title: 'Fix WebSocket timeout',
    details:
      'Connections drop after 30s of inactivity — needs keepalive or reconnect logic.',
    dueDate: '2026-06-18',
  },
  {
    id: 'card-8',
    columnId: 'col-3',
    title: 'Mobile responsive layout',
    details: 'Ensure the dashboard works correctly on tablets and phones.',
    dueDate: '2026-06-22',
  },
]
