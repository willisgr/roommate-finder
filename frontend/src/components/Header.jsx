
import { Search, Bell, UserRound } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

function Header() {
    const { currentUser } = useAuth()

    return (
        <header className="h-20 bg-white border-b border-gray-200 flex items-center justify-between px-8">

            <div className="relative w-80">
                <Search
                    size={18}
                    className="absolute left-3 top-3 text-gray-400"
                />

                <input
                    type="text"
                    placeholder="Search..."
                    className="w-full pl-10 pr-4 py-2.5 bg-gray-100 rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#168F82]"
                />
            </div>

            <div className="flex items-center gap-6">

                <button className="text-gray-500 hover:text-[#168F82]">
                    <Bell size={21} />
                </button>

                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#E9EDF0] flex items-center justify-center">
                        <UserRound className="text-[#172B45]" />
                    </div>

                    <div>
                        <p className="text-sm font-semibold text-[#172B45]">
                            Welcome, {currentUser?.username}!
                        </p>

                        <p className="text-xs text-gray-500">
                            My Account
                        </p>
                    </div>
                </div>

            </div>

        </header>
    )
}

export default Header
