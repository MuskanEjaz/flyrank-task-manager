import { useEffect, useMemo, useState } from 'react'

const STORAGE_KEY = 'flyrank-task-manager-tasks'

function buildDateOffset(days) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function createDefaultTasks() {
  return [
    {
      id: 1,
      title: 'Finalize internship project brief',
      category: 'Work',
      priority: 'High',
      dueDate: buildDateOffset(2),
      completed: false,
    },
    {
      id: 2,
      title: 'Review UI design notes',
      category: 'Planning',
      priority: 'Medium',
      dueDate: buildDateOffset(4),
      completed: false,
    },
    {
      id: 3,
      title: 'Prepare weekly study summary',
      category: 'Study',
      priority: 'Low',
      dueDate: buildDateOffset(6),
      completed: true,
    },
  ]
}

function App() {
  const [tasks, setTasks] = useState(() => {
    if (typeof window === 'undefined') {
      return createDefaultTasks()
    }

    const savedTasks = window.localStorage.getItem(STORAGE_KEY)

    if (!savedTasks) {
      return createDefaultTasks()
    }

    try {
      const parsedTasks = JSON.parse(savedTasks)
      return Array.isArray(parsedTasks) && parsedTasks.length > 0
        ? parsedTasks
        : createDefaultTasks()
    } catch {
      return createDefaultTasks()
    }
  })

  const [formData, setFormData] = useState({
    title: '',
    category: 'Work',
    priority: 'Medium',
    dueDate: '',
  })
  const [filter, setFilter] = useState('all')
  const [validationMessage, setValidationMessage] = useState('')

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
    }
  }, [tasks])

  const counts = useMemo(() => {
    const total = tasks.length
    const active = tasks.filter((task) => !task.completed).length
    const completed = total - active

    return { total, active, completed }
  }, [tasks])

  const visibleTasks = useMemo(() => {
    if (filter === 'active') {
      return tasks.filter((task) => !task.completed)
    }

    if (filter === 'completed') {
      return tasks.filter((task) => task.completed)
    }

    return tasks
  }, [filter, tasks])

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((current) => ({ ...current, [name]: value }))

    if (validationMessage) {
      setValidationMessage('')
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const title = formData.title.trim()

    if (!title) {
      setValidationMessage('Please enter a task title before adding a task.')
      return
    }

    if (!formData.dueDate) {
      setValidationMessage('Please select a due date for your task.')
      return
    }

    const newTask = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      title,
      category: formData.category,
      priority: formData.priority,
      dueDate: formData.dueDate,
      completed: false,
    }

    setTasks((current) => [newTask, ...current])
    setFormData({ title: '', category: 'Work', priority: 'Medium', dueDate: '' })
    setValidationMessage('')
  }

  const toggleTask = (id) => {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task,
      ),
    )
  }

  const deleteTask = (id) => {
    setTasks((current) => current.filter((task) => task.id !== id))
  }

  const formatDate = (dateValue) => {
    const date = new Date(`${dateValue}T00:00:00`)
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  return (
    <div className="app-shell">
      <header className="hero-panel">
        <div>
          <p className="eyebrow">Task management board</p>
          <h1>Stay organized and ship your work with confidence.</h1>
          <p className="hero-copy">
            Track priorities, keep deadlines visible, and focus on what matters most.
          </p>
        </div>

        <div className="stats-grid" aria-label="Task overview">
          <article className="stat-card">
            <span className="stat-label">Total</span>
            <strong>{counts.total}</strong>
          </article>
          <article className="stat-card">
            <span className="stat-label">Active</span>
            <strong>{counts.active}</strong>
          </article>
          <article className="stat-card">
            <span className="stat-label">Completed</span>
            <strong>{counts.completed}</strong>
          </article>
        </div>
      </header>

      <main className="dashboard-grid">
        <section className="panel form-panel">
          <div className="panel-heading">
            <h2>Add a task</h2>
            <p>Capture the details for your next goal.</p>
          </div>

          <form className="task-form" onSubmit={handleSubmit}>
            <label className="field">
              <span>Task title</span>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Write a clear task title"
              />
            </label>

            <div className="field-row">
              <label className="field">
                <span>Category</span>
                <select name="category" value={formData.category} onChange={handleChange}>
                  <option value="Work">Work</option>
                  <option value="Planning">Planning</option>
                  <option value="Study">Study</option>
                  <option value="Personal">Personal</option>
                </select>
              </label>

              <label className="field">
                <span>Priority</span>
                <select name="priority" value={formData.priority} onChange={handleChange}>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </label>
            </div>

            <label className="field">
              <span>Due date</span>
              <input
                type="date"
                name="dueDate"
                value={formData.dueDate}
                onChange={handleChange}
              />
            </label>

            <button className="primary-btn" type="submit">
              Add task
            </button>

            {validationMessage ? (
              <p className="validation-message" role="alert">
                {validationMessage}
              </p>
            ) : null}
          </form>
        </section>

        <section className="panel task-panel">
          <div className="panel-heading panel-heading-row">
            <div>
              <h2>Upcoming tasks</h2>
              <p>Filter your workload with ease.</p>
            </div>

            <div className="filter-group" role="tablist" aria-label="Task filters">
              <button
                type="button"
                className={filter === 'all' ? 'filter-btn active' : 'filter-btn'}
                onClick={() => setFilter('all')}
              >
                All
              </button>
              <button
                type="button"
                className={filter === 'active' ? 'filter-btn active' : 'filter-btn'}
                onClick={() => setFilter('active')}
              >
                Active
              </button>
              <button
                type="button"
                className={filter === 'completed' ? 'filter-btn active' : 'filter-btn'}
                onClick={() => setFilter('completed')}
              >
                Completed
              </button>
            </div>
          </div>

          <div className="task-list">
            {visibleTasks.length === 0 ? (
              <div className="empty-state">
                <h3>No tasks in this view</h3>
                <p>Try switching filters or add a fresh task to get started.</p>
              </div>
            ) : (
              visibleTasks.map((task) => (
                <article key={task.id} className={task.completed ? 'task-card completed' : 'task-card'}>
                  <div className="task-card-top">
                    <span className="pill category-pill">{task.category}</span>
                    <span className={`pill priority-pill ${task.priority.toLowerCase()}`}>
                      {task.priority}
                    </span>
                  </div>

                  <div className="task-card-body">
                    <h3>{task.title}</h3>
                    <p>Due {formatDate(task.dueDate)}</p>
                  </div>

                  <div className="task-card-actions">
                    <button type="button" className="secondary-btn" onClick={() => toggleTask(task.id)}>
                      {task.completed ? 'Undo' : 'Complete'}
                    </button>
                    <button
                      type="button"
                      className="delete-btn"
                      onClick={() => deleteTask(task.id)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
