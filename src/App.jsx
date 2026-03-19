import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAppStore } from './store/appStore.js'
import Sidebar from './components/layout/Sidebar.jsx'
import StatusBar from './components/layout/StatusBar.jsx'
import Dashboard from './components/dashboard/Dashboard.jsx'
import TaskList from './components/planner/TaskList.jsx'
import ReflectionForm from './components/reflection/ReflectionForm.jsx'
import ChatInterface from './components/chat/ChatInterface.jsx'
import ProjectsView from './components/dashboard/ProjectsView.jsx'

export default function App() {
  const loadAll = useAppStore(s => s.loadAll)

  useEffect(() => {
    loadAll()
  }, [loadAll])

  return (
    <BrowserRouter>
      <div className="app-layout">
        <Sidebar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/tasks" element={<TaskList />} />
            <Route path="/projects" element={<ProjectsView />} />
            <Route path="/reflection" element={<ReflectionForm />} />
            <Route path="/chat" element={<ChatInterface />} />
          </Routes>
        </main>
        <StatusBar />
      </div>
    </BrowserRouter>
  )
}
