import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [tasks, setTasks] = useState([])
  const [taskInput, setTaskInput] = useState('')
  const [timeInput, setTimeInput] = useState('')
  const [notificationPermission, setNotificationPermission] = useState('default')

  // Load tasks from localStorage on mount
  useEffect(() => {
    const savedTasks = localStorage.getItem('tasks')
    if (savedTasks) {
      setTasks(JSON.parse(savedTasks))
    }
    
    // Check notification permission
    if ('Notification' in window) {
      setNotificationPermission(Notification.permission)
    }
  }, [])

  // Save tasks to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks))
    scheduleMorningReminder()
  }, [tasks])

  // Request notification permission
  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission()
      setNotificationPermission(permission)
    }
  }

  // Add new task
  const addTask = () => {
    if (taskInput.trim() && timeInput) {
      const newTask = {
        id: Date.now(),
        text: taskInput,
        time: timeInput,
        completed: false,
        createdAt: new Date().toISOString()
      }
      setTasks([...tasks, newTask])
      setTaskInput('')
      setTimeInput('')
      
      // Schedule notification for this task
      scheduleNotification(newTask)
    }
  }

  // Schedule notification
  const scheduleNotification = (task) => {
    if (notificationPermission !== 'granted') return

    const [hours, minutes] = task.time.split(':')
    const taskTime = new Date()
    taskTime.setHours(parseInt(hours), parseInt(minutes), 0)

    const now = new Date()
    let delay = taskTime - now

    // If time has passed today, schedule for tomorrow
    if (delay < 0) {
      delay += 24 * 60 * 60 * 1000
    }

    setTimeout(() => {
      new Notification('Task Reminder!', {
        body: `Time to: ${task.text}`,
        icon: '/pwa-192x192.png',
        tag: task.id.toString()
      })
    }, delay)
  }

  // Schedule morning reminder at 7 AM
  const scheduleMorningReminder = () => {
    if (notificationPermission !== 'granted') return

    const now = new Date()
    const morningTime = new Date()
    morningTime.setHours(7, 0, 0)

    let delay = morningTime - now
    if (delay < 0) {
      delay += 24 * 60 * 60 * 1000
    }

    setTimeout(() => {
      const incompleteTasks = tasks.filter(t => !t.completed)
      if (incompleteTasks.length > 0) {
        new Notification('Good Morning!', {
          body: `You have ${incompleteTasks.length} tasks today. Let's stay disciplined!`,
          icon: '/pwa-192x192.png'
        })
      }
    }, delay)
  }

  // Toggle task completion
  const toggleTask = (id) => {
    setTasks(tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    ))
  }

  // Delete task
  const deleteTask = (id) => {
    setTasks(tasks.filter(task => task.id !== id))
  }

  // Calculate progress
  const completedCount = tasks.filter(t => t.completed).length
  const progress = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0

  return (
    <div className="App">
      <header>
        <h1>🎯 Task Discipline Assistant</h1>
        <p>Stay focused on your webdev, web3, AI & devops course + remote work</p>
      </header>

      {notificationPermission !== 'granted' && (
        <div className="notification-prompt">
          <button onClick={requestNotificationPermission} className="btn-primary">
            🔔 Enable Notifications
          </button>
        </div>
      )}

      <div className="progress-section">
        <h3>Today's Progress: {progress}%</h3>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }}></div>
        </div>
        <p>{completedCount} of {tasks.length} tasks completed</p>
      </div>

      <div className="add-task-section">
        <h2>Add Morning Task</h2>
        <input
          type="text"
          placeholder="e.g., Complete Web3 module 2"
          value={taskInput}
          onChange={(e) => setTaskInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && addTask()}
        />
        <input
          type="time"
          value={timeInput}
          onChange={(e) => setTimeInput(e.target.value)}
        />
        <button onClick={addTask} className="btn-primary">Add Task</button>
      </div>

      <div className="tasks-section">
        <h2>Today's Tasks</h2>
        {tasks.length === 0 ? (
          <p className="empty-state">No tasks yet. Add your morning tasks above!</p>
        ) : (
          <ul className="task-list">
            {tasks.map(task => (
              <li key={task.id} className={task.completed ? 'completed' : ''}>
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => toggleTask(task.id)}
                />
                <div className="task-content">
                  <span className="task-text">{task.text}</span>
                  <span className="task-time">⏰ {task.time}</span>
                </div>
                <button onClick={() => deleteTask(task.id)} className="btn-delete">🗑️</button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default App
