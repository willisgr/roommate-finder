
import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Users, Lock, UserRound } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

function Login() {
    const { currentUser, login } = useAuth()

    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    if (currentUser) {
        return <Navigate to="/" replace />
    }

    async function handleSubmit(e) {
        e.preventDefault()

        setError('')
        setLoading(true)

        try {
            await login(username, password)
        } catch (err) {
            setError(err.message || 'Unable to log in. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-[#F4F6F8] flex items-center justify-center px-4">

            <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-gray-200 p-8">

                <div className="text-center mb-8">

                    <div className="w-16 h-16 rounded-2xl bg-[#E5F4F1] flex items-center justify-center mx-auto mb-4">
                        <Users size={32} className="text-[#168F82]" />
                    </div>

                    <h1 className="text-3xl font-bold text-[#172B45]">
                        Roommate<span className="text-[#168F82]">Finder</span>
                    </h1>

                    <p className="text-gray-500 mt-2">
                        Find your perfect roommate
                    </p>

                </div>

                <div className="mb-6">
                    <h2 className="text-xl font-semibold text-[#172B45]">
                        Welcome Back!
                    </h2>

                    <p className="text-sm text-gray-500 mt-1">
                        Log in to access your account.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">

                    <div>
                        <label className="block text-sm font-medium text-[#172B45] mb-2">
                            Username
                        </label>

                        <div className="relative">
                            <UserRound
                                size={18}
                                className="absolute left-3 top-3 text-gray-400"
                            />

                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="Enter your username"
                                required
                                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-[#168F82] focus:border-transparent"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-[#172B45] mb-2">
                            Password
                        </label>

                        <div className="relative">
                            <Lock
                                size={18}
                                className="absolute left-3 top-3 text-gray-400"
                            />

                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter your password"
                                required
                                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-[#168F82] focus:border-transparent"
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg p-3">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-[#168F82] hover:bg-[#11766C] disabled:opacity-60 text-white font-semibold py-3 rounded-lg transition"
                    >
                        {loading ? 'Logging in...' : 'Log In'}
                    </button>

                </form>

                <p className="text-center text-xs text-gray-400 mt-8">
                    Roommate Finder
                </p>

            </div>

        </div>
    )
}

export default Login
