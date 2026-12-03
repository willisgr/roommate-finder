
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    Users,
    MessageCircle,
    UserCheck,
    Search,
    RefreshCw,
} from 'lucide-react'

const CURRENT_USER_ID = 1

function Dashboard() {
    const navigate = useNavigate()

    const [stats, setStats] = useState({
        matches: 0,
        friends: 0,
        messages: 0,
    })

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    async function loadDashboard() {
        setLoading(true)
        setError('')

        try {
            const [
                matchesResponse,
                friendsResponse,
                incomingResponse,
                outgoingResponse,
            ] = await Promise.all([
                fetch(`/profile/${CURRENT_USER_ID}/get-all-matches`),
                fetch(`/friendships/${CURRENT_USER_ID}`),
                fetch(`/messages/incoming/${CURRENT_USER_ID}`),
                fetch(`/messages/outgoing/${CURRENT_USER_ID}`),
            ])

            if (
                !matchesResponse.ok ||
                !friendsResponse.ok ||
                !incomingResponse.ok ||
                !outgoingResponse.ok
            ) {
                throw new Error('Unable to retrieve dashboard statistics.')
            }

            const [matches, friendships, incoming, outgoing] =
                await Promise.all([
                    matchesResponse.json(),
                    friendsResponse.json(),
                    incomingResponse.json(),
                    outgoingResponse.json(),
                ])

            const acceptedFriends = friendships.filter(
                (friendship) =>
                    friendship.status?.toUpperCase() === 'ACCEPTED'
            )

            setStats({
                matches: matches.length,
                friends: acceptedFriends.length,
                messages: incoming.length + outgoing.length,
            })
        } catch (err) {
            console.error('Dashboard error:', err)
            setError(err.message || 'Something went wrong.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadDashboard()
    }, [])

    const statCards = [
        {
            title: 'Potential Matches',
            value: stats.matches,
            description: 'Compatible roommates',
            icon: Users,
        },
        {
            title: 'Friends',
            value: stats.friends,
            description: 'Accepted friendships',
            icon: UserCheck,
        },
        {
            title: 'Messages',
            value: stats.messages,
            description: 'Sent and received',
            icon: MessageCircle,
        },
    ]

    return (
        <div className="min-h-screen p-6 md:p-8">

            {/* Welcome heading */}
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-3xl font-bold text-[#172B45]">
                        Dashboard
                    </h1>

                    <p className="mt-2 text-gray-500">
                        Welcome to Roommate Finder. Let's find your perfect match!
                    </p>
                </div>

                <button
                    onClick={loadDashboard}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-[#172B45] transition hover:bg-gray-50 disabled:opacity-50"
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {statCards.map((stat) => {
                    const Icon = stat.icon

                    return (
                        <div
                            key={stat.title}
                            className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">
                                        {stat.title}
                                    </p>

                                    <h2 className="mt-2 text-3xl font-bold text-[#172B45]">
                                        {loading ? '...' : error ? '—' : stat.value}
                                    </h2>

                                    <p className="mt-2 text-xs text-gray-400">
                                        {stat.description}
                                    </p>
                                </div>

                                <div className="rounded-lg bg-[#E5F4F1] p-3">
                                    <Icon className="text-[#168F82]" size={25} />
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* Error message */}
            {error && (
                <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                    <button
                        onClick={loadDashboard}
                        className="ml-2 font-semibold underline"
                    >
                        Try again
                    </button>
                </div>
            )}

            {/* Find roommates section */}
            <div className="mt-8 rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
                <div className="mb-4 flex items-center gap-3">
                    <div className="rounded-lg bg-[#E5F4F1] p-2.5">
                        <Search className="text-[#168F82]" size={23} />
                    </div>

                    <h2 className="text-xl font-semibold text-[#172B45]">
                        Find Your Roommate
                    </h2>
                </div>

                <p className="mb-6 max-w-2xl text-gray-500">
                    Discover potential roommates based on your lifestyle,
                    preferences, and compatibility. Explore profiles and find
                    someone who fits your living situation.
                </p>

                <button
                    onClick={() => navigate('/roommates')}
                    className="rounded-lg bg-[#168F82] px-6 py-3 font-medium text-white transition hover:bg-[#11776D]"
                >
                    Explore Matches
                </button>
            </div>

        </div>
    )
}

export default Dashboard
