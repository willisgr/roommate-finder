
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
    Users,
    UserPlus,
    UserCheck,
    UserRound,
    Check,
    X,
    Search,
    Clock,
    RefreshCw,
    Send,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

function Friends() {
    const { currentUser } = useAuth()
    const currentUserId = currentUser?.userId
    const [friendships, setFriendships] = useState([])
    const [users, setUsers] = useState([])
    const [profiles, setProfiles] = useState([])
    const [search, setSearch] = useState('')

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [actionLoading, setActionLoading] = useState(null)
    const [success, setSuccess] = useState('')
    const sendingFriendRequests = useRef(new Set())

    const loadFriendsData = useCallback(async () => {
        setLoading(true)
        setError('')

        try {
            const [friendshipsResponse, usersResponse, profilesResponse] =
                await Promise.all([
                    fetch(`/friendships/${currentUserId}`),
                    fetch('/users'),
                    fetch('/profile'),
                ])

            if (
                !friendshipsResponse.ok ||
                !usersResponse.ok ||
                !profilesResponse.ok
            ) {
                throw new Error('Unable to load friends data. Please try again.')
            }

            const [friendshipsData, usersData, profilesData] = await Promise.all([
                friendshipsResponse.json(),
                usersResponse.json(),
                profilesResponse.json(),
            ])

            setFriendships(friendshipsData)
            setUsers(usersData)
            setProfiles(profilesData)
        } catch (err) {
            setError(err.message || 'Something went wrong.')
        } finally {
            setLoading(false)
        }
    }, [currentUserId])

    useEffect(() => {
        loadFriendsData()
    }, [loadFriendsData])

    const getUser = (userId) =>
        users.find((user) => user.userId === userId)

    const getProfile = (userId) =>
        profiles.find((profile) => profile.userId === userId)

    const getDisplayName = (userId) => {
        const profile = getProfile(userId)
        const user = getUser(userId)

        if (profile?.firstName || profile?.lastName) {
            return `${profile.firstName || ''} ${profile.lastName || ''}`.trim()
        }

        return user?.username || 'Unknown User'
    }

    const getUserDetails = (userId) => {
        const profile = getProfile(userId)

        if (!profile) return 'Roommate Finder member'

        return [
            profile.city,
            profile.school,
        ].filter(Boolean).join(' • ') || 'Roommate Finder member'
    }

    const acceptedFriends = useMemo(
        () =>
            friendships.filter(
                (friendship) =>
                    friendship.status?.toUpperCase() === 'ACCEPTED'
            ),
        [friendships]
    )

    const incomingRequests = useMemo(
        () =>
            friendships.filter(
                (friendship) =>
                    friendship.status?.toUpperCase() === 'PENDING' &&
                    friendship.friendId === currentUserId
            ),
        [currentUserId, friendships]
    )

    const outgoingRequests = useMemo(
        () => {
            const requestsByFriend = new Map()
            friendships
                .filter(
                    (friendship) =>
                        friendship.status?.toUpperCase() === 'PENDING' &&
                        friendship.userId === currentUserId
                )
                .forEach((friendship) => {
                    if (!requestsByFriend.has(friendship.friendId)) {
                        requestsByFriend.set(friendship.friendId, friendship)
                    }
                })

            return Array.from(requestsByFriend.values())
        },
        [currentUserId, friendships]
    )

    const relatedUserIds = friendships.map((friendship) =>
        friendship.userId === currentUserId
            ? friendship.friendId
            : friendship.userId
    )

    const availableUsers = users.filter(
        (user) =>
            user.userId !== currentUserId &&
            !relatedUserIds.includes(user.userId)
    )

    const filteredUsers = availableUsers.filter((user) => {
        const name = getDisplayName(user.userId).toLowerCase()
        const username = user.username?.toLowerCase() || ''
        const query = search.toLowerCase()

        return name.includes(query) || username.includes(query)
    })

    const handleFriendRequest = async (friendId) => {
        if (sendingFriendRequests.current.size > 0) return

        sendingFriendRequests.current.add(friendId)
        setActionLoading(friendId)
        setError('')
        setSuccess('')

        try {
            const response = await fetch('/friendships', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    userId: currentUserId,
                    friendId,
                    status: 'PENDING',
                }),
            })

            if (!response.ok) {
                throw new Error(
                    'Could not send friend request. This user may already have a request.'
                )
            }

            setSuccess('Friend request sent successfully!')
            await loadFriendsData()
        } catch (err) {
            setError(err.message)
        } finally {
            sendingFriendRequests.current.delete(friendId)
            setActionLoading(null)
        }
    }

    const handleAcceptRequest = async (friendship) => {
        setActionLoading(friendship.id)
        setError('')
        setSuccess('')

        try {
            const response = await fetch('/friendships', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    ...friendship,
                    status: 'ACCEPTED',
                }),
            })

            if (!response.ok) {
                throw new Error('Could not accept friend request.')
            }

            setSuccess('Friend request accepted!')
            await loadFriendsData()
        } catch (err) {
            setError(err.message)
        } finally {
            setActionLoading(null)
        }
    }

    const handleDeleteRequest = async (friendship) => {
        setActionLoading(friendship.id)
        setError('')
        setSuccess('')

        try {
            const response = await fetch(`/friendships/${friendship.id}`, {
                method: 'DELETE',
            })

            if (!response.ok) {
                throw new Error('Could not remove friend request.')
            }

            setSuccess('Friend request removed.')
            await loadFriendsData()
        } catch (err) {
            setError(err.message)
        } finally {
            setActionLoading(null)
        }
    }

    const UserCard = ({ userId, children }) => (
        <div className="flex items-center justify-between gap-4 rounded-xl border border-[#E9EDF0] bg-white p-4">
            <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#E5F4F1] text-[#168F82]">
                    <UserRound size={21} />
                </div>

                <div className="min-w-0">
                    <h3 className="truncate font-semibold text-[#172B45]">
                        {getDisplayName(userId)}
                    </h3>
                    <p className="truncate text-sm text-gray-500">
                        {getUserDetails(userId)}
                    </p>
                </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
                {children}
            </div>
        </div>
    )

    const EmptyState = ({ message }) => (
        <div className="rounded-xl border border-dashed border-[#D8DEE4] bg-[#FAFBFC] p-6 text-center text-sm text-gray-500">
            {message}
        </div>
    )

    if (loading) {
        return (
            <div className="p-8 text-[#172B45]">
                <p className="text-gray-500">Loading friends...</p>
            </div>
        )
    }

    return (
        <div className="space-y-8 p-8 text-[#172B45]">

            {/* Page Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold">Friends</h1>
                    <p className="mt-1 text-gray-500">
                        Connect with people and manage your friend requests.
                    </p>
                </div>

                <button
                    onClick={loadFriendsData}
                    className="flex items-center gap-2 rounded-lg border border-[#D8DEE4] bg-white px-4 py-2 text-sm font-medium hover:bg-gray-50"
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            {/* Notifications */}
            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {success && (
                <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                    {success}
                </div>
            )}

            {/* Statistics */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-[#E9EDF0] bg-white p-5 shadow-sm">
                    <div className="mb-3 flex items-center justify-between">
                        <p className="text-sm text-gray-500">My Friends</p>
                        <Users className="text-[#168F82]" size={21} />
                    </div>
                    <p className="text-3xl font-bold">{acceptedFriends.length}</p>
                </div>

                <div className="rounded-xl border border-[#E9EDF0] bg-white p-5 shadow-sm">
                    <div className="mb-3 flex items-center justify-between">
                        <p className="text-sm text-gray-500">Incoming Requests</p>
                        <UserPlus className="text-[#168F82]" size={21} />
                    </div>
                    <p className="text-3xl font-bold">{incomingRequests.length}</p>
                </div>

                <div className="rounded-xl border border-[#E9EDF0] bg-white p-5 shadow-sm">
                    <div className="mb-3 flex items-center justify-between">
                        <p className="text-sm text-gray-500">Sent Requests</p>
                        <Send className="text-[#168F82]" size={21} />
                    </div>
                    <p className="text-3xl font-bold">{outgoingRequests.length}</p>
                </div>
            </div>

            {/* Incoming Requests */}
            <section className="space-y-4">
                <div className="flex items-center gap-2">
                    <Clock className="text-[#168F82]" size={20} />
                    <h2 className="text-xl font-bold">Incoming Requests</h2>
                    <span className="rounded-full bg-[#E5F4F1] px-2.5 py-1 text-xs font-semibold text-[#168F82]">
            {incomingRequests.length}
          </span>
                </div>

                {incomingRequests.length === 0 ? (
                    <EmptyState message="You don't have any pending friend requests." />
                ) : (
                    <div className="space-y-3">
                        {incomingRequests.map((friendship) => (
                            <UserCard
                                key={friendship.id}
                                userId={friendship.userId}
                            >
                                <button
                                    onClick={() => handleAcceptRequest(friendship)}
                                    disabled={actionLoading === friendship.id}
                                    className="flex items-center gap-1 rounded-lg bg-[#168F82] px-3 py-2 text-sm font-medium text-white hover:bg-[#11766C] disabled:opacity-50"
                                >
                                    <Check size={16} />
                                    Accept
                                </button>

                                <button
                                    onClick={() => handleDeleteRequest(friendship)}
                                    disabled={actionLoading === friendship.id}
                                    className="rounded-lg border border-[#D8DEE4] p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                                    title="Decline request"
                                >
                                    <X size={17} />
                                </button>
                            </UserCard>
                        ))}
                    </div>
                )}
            </section>

            {/* My Friends */}
            <section className="space-y-4">
                <div className="flex items-center gap-2">
                    <UserCheck className="text-[#168F82]" size={20} />
                    <h2 className="text-xl font-bold">My Friends</h2>
                </div>

                {acceptedFriends.length === 0 ? (
                    <EmptyState message="You haven't added any friends yet. Find people below to get started!" />
                ) : (
                    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                        {acceptedFriends.map((friendship) => {
                            const friendId =
                                friendship.userId === currentUserId
                                    ? friendship.friendId
                                    : friendship.userId

                            return (
                                <UserCard
                                    key={friendship.id}
                                    userId={friendId}
                                >
                  <span className="flex items-center gap-1 rounded-full bg-[#E5F4F1] px-3 py-1.5 text-xs font-semibold text-[#168F82]">
                    <Check size={14} />
                    Friends
                  </span>
                                </UserCard>
                            )
                        })}
                    </div>
                )}
            </section>

            {/* Sent Requests */}
            <section className="space-y-4">
                <div className="flex items-center gap-2">
                    <Send className="text-[#168F82]" size={20} />
                    <h2 className="text-xl font-bold">Sent Requests</h2>
                </div>

                {outgoingRequests.length === 0 ? (
                    <EmptyState message="You haven't sent any pending friend requests." />
                ) : (
                    <div className="space-y-3">
                        {outgoingRequests.map((friendship) => (
                            <UserCard
                                key={friendship.id}
                                userId={friendship.friendId}
                            >
                <span className="flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-600">
                  <Clock size={13} />
                  Pending
                </span>

                                <button
                                    onClick={() => handleDeleteRequest(friendship)}
                                    disabled={actionLoading === friendship.id}
                                    className="rounded-lg border border-[#D8DEE4] p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                                    title="Cancel request"
                                >
                                    <X size={17} />
                                </button>
                            </UserCard>
                        ))}
                    </div>
                )}
            </section>

            {/* Find People */}
            <section className="space-y-4">
                <div>
                    <h2 className="text-xl font-bold">Find People</h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Search for other Roommate Finder members and send friend requests.
                    </p>
                </div>

                <div className="relative">
                    <Search
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        size={19}
                    />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by name or username..."
                        className="w-full rounded-xl border border-[#D8DEE4] bg-white py-3 pl-10 pr-4 outline-none transition focus:border-[#168F82] focus:ring-2 focus:ring-[#168F82]/10"
                    />
                </div>

                {filteredUsers.length === 0 ? (
                    <EmptyState
                        message={
                            search
                                ? 'No available users match your search.'
                                : 'There are no other users available to add right now.'
                        }
                    />
                ) : (
                    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                        {filteredUsers.map((user) => (
                            <UserCard
                                key={user.userId}
                                userId={user.userId}
                            >
                                <button
                                    onClick={() => handleFriendRequest(user.userId)}
                                    disabled={actionLoading !== null}
                                    className="flex items-center gap-2 rounded-lg bg-[#168F82] px-3 py-2 text-sm font-medium text-white transition hover:bg-[#11766C] disabled:opacity-50"
                                >
                                    <UserPlus size={16} />
                                    {actionLoading === user.userId
                                        ? 'Sending...'
                                        : 'Add Friend'}
                                </button>
                            </UserCard>
                        ))}
                    </div>
                )}
            </section>

        </div>
    )
}

export default Friends
