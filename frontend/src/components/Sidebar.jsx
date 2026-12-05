
import {
    House,
    Users,
    UserRound,
    MessageCircle,
    Settings,
    LogOut,
    Search
} from 'lucide-react'

import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Sidebar() {
    const { logout } = useAuth()
    const navigate = useNavigate()

    const menuItems = [
        { name: 'Dashboard', icon: House, path: '/' },
        { name: 'Find Roommates', icon: Search, path: '/roommates' },
        { name: 'My Profile', icon: UserRound, path: '/profile' },
        { name: 'Friends', icon: Users, path: '/friends' },
        { name: 'Messages', icon: MessageCircle, path: '/messages' },
    ]

    function handleLogout() {
        logout()
        navigate('/login')
    }

    return (
        <aside className="w-64 min-h-screen bg-[#172B45] text-white flex flex-col">

            <div className="p-6 border-b border-white/10">
                <h1 className="text-2xl font-bold">
                    Roommate<span className="text-[#35B5A5]">Finder</span>
                </h1>

                <p className="text-gray-400 text-xs mt-1">
                    Find your perfect roommate
                </p>
            </div>

            <nav className="flex-1 p-4 space-y-2">
                {menuItems.map((item) => {
                    const Icon = item.icon

                    return (
                        <NavLink
                            key={item.name}
                            to={item.path}
                            end={item.path === '/'}
                            className={({ isActive }) =>
                                `w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition ${
                                    isActive
                                        ? 'bg-[#168F82] text-white'
                                        : 'text-gray-300 hover:bg-white/10 hover:text-white'
                                }`
                            }
                        >
                            <Icon size={19} />
                            {item.name}
                        </NavLink>
                    )
                })}
            </nav>

            <div className="p-4 border-t border-white/10">

                <button className="w-full flex items-center gap-3 px-4 py-3 text-gray-300 hover:text-white">
                    <Settings size={19} />
                    Settings
                </button>

                <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 text-gray-300 hover:text-white hover:bg-white/10 rounded-lg transition"
                >
                    <LogOut size={19} />
                    Log Out
                </button>

            </div>

        </aside>
    )
}

export default Sidebar
