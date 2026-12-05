
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'

import Sidebar from './components/Sidebar'
import Header from './components/Header'

import Dashboard from './pages/Dashboard'
import FindRoommates from './pages/FindRoomates'
import Profile from './pages/Profile'
import Friends from './pages/Friends'
import Messages from './pages/Messages'
import Login from './pages/Login'

import { AuthProvider, useAuth } from './context/AuthContext'

function ProtectedLayout() {
    const { currentUser } = useAuth()

    if (!currentUser) {
        return <Navigate to="/login" replace />
    }

    return (
        <div className="flex min-h-screen bg-[#F4F6F8]">

            <Sidebar />

            <div className="flex-1 min-w-0">
                <Header />

                <main>
                    <Outlet />
                </main>
            </div>

        </div>
    )
}

function AppRoutes() {
    return (
        <Routes>

            <Route path="/login" element={<Login />} />

            <Route element={<ProtectedLayout />}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/roommates" element={<FindRoommates />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/friends" element={<Friends />} />
                <Route path="/messages" element={<Messages />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />

        </Routes>
    )
}

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <AppRoutes />
            </AuthProvider>
        </BrowserRouter>
    )
}

export default App
