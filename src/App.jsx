/*
Todo App — Single-file React component (App.jsx)
Features:
- Add / Edit / Delete tasks
- Mark complete / incomplete
- Filter (All / Active / Completed)
- Persist in localStorage
- Responsive, accessible UI using Tailwind utility classes

How to use:
1) Create a new Vite React project (or Next.js). Example with Vite:
   npm create vite@latest todo-app -- --template react
   cd todo-app
   npm install
2) Replace src/App.jsx with the contents below. Ensure Tailwind is installed (optional) or keep the CSS minimal.
3) Run locally: npm run dev
4) Deploy: push to GitHub and import to Vercel or Netlify. Vercel will give you a URL like https://your-project-name.vercel.app

If you want, I can generate a GitHub-ready repo structure here in the canvas — ask me to export as files.
*/

import React, { useEffect, useState, useRef } from 'react';
import './App.css';

export default function App() {
  const [todos, setTodos] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('todos_v1')) || [];
    } catch (e) {
      return [];
    }
  });
  const [text, setText] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState('all');
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [viewMode, setViewMode] = useState('grid');
  const [showCompleted, setShowCompleted] = useState(true);
  const inputRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('todos_v1', JSON.stringify(todos));
  }, [todos]);

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function addTodo(e) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    if (editingId) {
      setTodos(todos.map(t => (t.id === editingId ? { ...t, text: trimmed } : t)));
      setEditingId(null);
      setText('');
      return;
    }
    const newTodo = { 
      id: Date.now().toString(), 
      text: trimmed, 
      done: false, 
      createdAt: Date.now(),
      priority: 'medium',
      category: 'personal',
      tags: []
    };
    setTodos([newTodo, ...todos]);
    setText('');
  }

  function toggleDone(id) {
    setTodos(todos.map(t => (t.id === id ? { ...t, done: !t.done } : t)));
  }

  function removeTodo(id) {
    setTodos(todos.filter(t => t.id !== id));
  }

  function startEdit(todo) {
    setEditingId(todo.id);
    setText(todo.text);
    inputRef.current?.focus();
  }

  function clearCompleted() {
    setTodos(todos.filter(t => !t.done));
  }

  function toggleDarkMode() {
    setDarkMode(!darkMode);
  }

  const filtered = todos.filter(t => {
    if (filter === 'active') return !t.done;
    if (filter === 'completed') return !t.done;
    if (filter === 'completed') return t.done;
    if (searchQuery) {
      return t.text.toLowerCase().includes(searchQuery.toLowerCase());
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'createdAt') return b.createdAt - a.createdAt;
    if (sortBy === 'priority') return getPriorityWeight(b.priority) - getPriorityWeight(a.priority);
    if (sortBy === 'alphabetical') return a.text.localeCompare(b.text);
    return 0;
  });

  function getPriorityWeight(priority) {
    return { high: 3, medium: 2, low: 1 }[priority] || 2;
  }

  const remaining = todos.filter(t => !t.done).length;
  const completed = todos.filter(t => t.done).length;
  const total = todos.length;

  return (
    <div className={`min-h-screen ${darkMode ? 'dark' : ''}`}>
      <div className={`min-h-screen ${darkMode ? 'bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900' : 'bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50'}`}>
        
        {/* Premium Header */}
        <header className={`premium-header ${darkMode ? 'premium-header-dark' : ''}`}>
          <div className="header-container">
            <div className="header-brand">
              <div className="brand-logo">
                <div className="logo-icon">⚡</div>
                <div className="logo-text">
                  <h1 className="brand-title">TaskFlow Pro</h1>
                  <p className="brand-subtitle">Enterprise Task Management</p>
                </div>
              </div>
            </div>
            
            <div className="header-controls">
              <div className="search-container">
                <input
                  type="text"
                  placeholder="Search tasks..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="search-input"
                />
                <span className="search-icon">🔍</span>
              </div>
              
              <div className="view-controls">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                  title="Grid View"
                >
                  ⊞
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                  title="List View"
                >
                  ☰
                </button>
              </div>
              
              <button 
                onClick={toggleDarkMode}
                className="theme-toggle"
                aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {darkMode ? '☀️' : '🌙'}
              </button>
            </div>
          </div>
        </header>

        {/* Dashboard Stats */}
        <div className="dashboard-stats">
          <div className="stats-container">
            <div className="stat-card">
              <div className="stat-icon">📊</div>
              <div className="stat-content">
                <h3 className="stat-number">{total}</h3>
                <p className="stat-label">Total Tasks</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">🔄</div>
              <div className="stat-content">
                <h3 className="stat-number">{remaining}</h3>
                <p className="stat-label">Active</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">✅</div>
              <div className="stat-content">
                <h3 className="stat-number">{completed}</h3>
                <p className="stat-label">Completed</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">📈</div>
              <div className="stat-content">
                <h3 className="stat-number">{total > 0 ? Math.round((completed / total) * 100) : 0}%</h3>
                <p className="stat-label">Progress</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <main className="main-content">
          <div className={`premium-container ${darkMode ? 'premium-container-dark' : ''}`}>
            
            {/* Task Input Section */}
            <div className="task-input-section">
              <h2 className="section-title">Create New Task</h2>
              <form onSubmit={addTodo} className="task-form">
                <div className="input-group">
                  <input
                    ref={inputRef}
                    value={text}
                    onChange={e => setText(e.target.value)}
                    placeholder="What needs to be done?"
                    className="task-input"
                    aria-label="Task input"
                  />
                  <button type="submit" className="create-btn">
                    <span className="btn-icon">+</span>
                    <span className="btn-text">Create Task</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Controls Section */}
            <div className="controls-section">
              <div className="filters-group">
                <div className="filter-buttons">
                  <button
                    onClick={() => setFilter('all')}
                    className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                  >
                    <span className="filter-icon">📋</span>
                    All Tasks
                  </button>
                  <button
                    onClick={() => setFilter('active')}
                    className={`filter-btn ${filter === 'active' ? 'active' : ''}`}
                  >
                    <span className="filter-icon">🔄</span>
                    Active
                  </button>
                  <button
                    onClick={() => setFilter('completed')}
                    className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
                  >
                    <span className="filter-icon">✅</span>
                    Completed
                  </button>
                </div>
                
                <div className="sort-controls">
                  <select 
                    value={sortBy} 
                    onChange={(e) => setSortBy(e.target.value)}
                    className="sort-select"
                  >
                    <option value="createdAt">Sort by Date</option>
                    <option value="priority">Sort by Priority</option>
                    <option value="alphabetical">Sort Alphabetically</option>
                  </select>
                </div>
              </div>
              
              <div className="view-options">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={showCompleted}
                    onChange={(e) => setShowCompleted(e.target.checked)}
                    className="checkbox-input"
                  />
                  <span className="checkbox-text">Show completed tasks</span>
                </label>
              </div>
            </div>

            {/* Tasks Display */}
            <div className="tasks-section">
              {sorted.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">🎯</div>
                  <h3 className="empty-title">No tasks found</h3>
                  <p className="empty-description">
                    {searchQuery ? 'Try adjusting your search terms' : 'Create your first task to get started'}
                  </p>
                </div>
              ) : (
                <div className={`tasks-grid ${viewMode === 'list' ? 'tasks-list' : ''}`}>
                  {sorted.map(todo => (
                    <div 
                      key={todo.id} 
                      className={`task-card ${todo.done ? 'completed' : ''} ${darkMode ? 'task-card-dark' : ''}`}
                    >
                      <div className="task-header">
                        <div className="task-priority">
                          <span className={`priority-badge priority-${todo.priority || 'medium'}`}>
                            {todo.priority || 'medium'}
                          </span>
                        </div>
                        <div className="task-actions">
                          <button 
                            onClick={() => startEdit(todo)} 
                            className="action-btn edit-btn"
                            title="Edit task"
                          >
                            ✏️
                          </button>
                          <button 
                            onClick={() => removeTodo(todo.id)} 
                            className="action-btn delete-btn"
                            title="Delete task"
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                      
                      <div className="task-content">
                        <div className="task-checkbox">
                          <input
                            type="checkbox"
                            checked={todo.done}
                            onChange={() => toggleDone(todo.id)}
                            className="checkbox"
                            aria-label={`Mark ${todo.text} as done`}
                          />
                        </div>
                        <div className="task-details">
                          <h3 className={`task-title ${todo.done ? 'completed' : ''}`}>
                            {todo.text}
                          </h3>
                          <div className="task-meta">
                            <span className="task-date">
                              📅 {new Date(todo.createdAt).toLocaleDateString()}
                            </span>
                            <span className="task-time">
                              🕐 {new Date(todo.createdAt).toLocaleTimeString()}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      {todo.done && (
                        <div className="completion-badge">
                          <span className="completion-icon">🎉</span>
                          Completed
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Action Bar */}
            <div className="action-bar">
              <button onClick={clearCompleted} className="clear-btn">
                <span className="btn-icon">🧹</span>
                Clear Completed
              </button>
              <div className="status-info">
                <span className="status-text">
                  💾 Data stored locally • {remaining} tasks remaining
                </span>
              </div>
            </div>
          </div>
        </main>

        {/* Premium Footer */}
        <footer className={`premium-footer ${darkMode ? 'premium-footer-dark' : ''}`}>
          <div className="footer-container">
            <div className="footer-main">
              <div className="footer-brand">
                <h3 className="footer-title">⚡ TaskFlow Pro</h3>
                <p className="footer-description">
                  Professional task management solution built with modern web technologies.
                  Designed for productivity and collaboration.
                </p>
              </div>
              
              <div className="footer-links">
                <div className="footer-section">
                  <h4 className="footer-subtitle">Features</h4>
                  <ul>
                    <li><a href="#smart-sorting">Smart Sorting</a></li>
                    <li><a href="#search-filter">Search & Filter</a></li>
                    <li><a href="#dark-mode">Dark Mode</a></li>
                    <li><a href="#responsive">Responsive Design</a></li>
                  </ul>
                </div>
                
                <div className="footer-section">
                  <h4 className="footer-subtitle">Technology</h4>
                  <ul>
                    <li><a href="#react">React 19</a></li>
                    <li><a href="#vite">Vite</a></li>
                    <li><a href="#css3">CSS3 Animations</a></li>
                    <li><a href="#localstorage">Local Storage</a></li>
                  </ul>
                </div>
                
                <div className="footer-section">
                  <h4 className="footer-subtitle">Developer</h4>
                  <ul>
                    <li><a href="#portfolio">Portfolio</a></li>
                    <li><a href="#github">GitHub</a></li>
                    <li><a href="#linkedin">LinkedIn</a></li>
                    <li><a href="#contact">Contact</a></li>
                  </ul>
                </div>
              </div>
            </div>
            
            <div className="footer-bottom">
              <div className="footer-bottom-content">
                <p className="footer-copyright">
                  © 2024 TaskFlow Pro. Built with ❤️ and ☕ by a passionate developer.
                </p>
                <div className="footer-tech">
                  <span className="tech-badge">React</span>
                  <span className="tech-badge">Vite</span>
                  <span className="tech-badge">CSS3</span>
                  <span className="tech-badge">JavaScript</span>
                </div>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
