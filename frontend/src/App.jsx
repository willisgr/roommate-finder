
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Sidebar from './components/Sidebar'
import Header from './components/Header'

import Dashboard from './pages/Dashboard'
import FindRoommates from './pages/FindRoomates'
import Profile from './pages/Profile'
import Friends from './pages/Friends'
import Messages from './pages/Messages'

function App() {
    return (
        <BrowserRouter>
            <div className="flex min-h-screen bg-[#F4F6F8]">

                <Sidebar />

                <div className="flex-1 min-w-0">
                    <Header />

                    <main>
                        <Routes>
                            <Route path="/" element={<Dashboard />} />
                            <Route path="/roommates" element={<FindRoommates />} />
                            <Route path="/profile" element={<Profile />} />
                            <Route path="/friends" element={<Friends />} />
                            <Route path="/messages" element={<Messages />} />
                        </Routes>
                    </main>

                </div>
            </div>
        </BrowserRouter>
    )
}

export default App



