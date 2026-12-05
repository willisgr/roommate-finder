
import { useEffect, useMemo, useState } from 'react'
import {
    MessageCircle,
    Send,
    Search,
    RefreshCw,
    SquarePen,
    ArrowLeft,
    Users
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'

function Messages() {
    const { currentUser } = useAuth()
    const CURRENT_USER_ID = currentUser.userId

    const [incoming, setIncoming] = useState([])
    const [outgoing, setOutgoing] = useState([])
    const [users, setUsers] = useState([])
    const [profiles, setProfiles] = useState([])

    const [selectedUserId, setSelectedUserId] = useState(null)
    const [newMessageMode, setNewMessageMode] = useState(false)

    const [messageText, setMessageText] = useState('')
    const [search, setSearch] = useState('')

    const [loading, setLoading] = useState(true)
    const [sending, setSending] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    async function loadMessages(showLoading = true) {
        if (showLoading) {
            setLoading(true)
        }

        setError('')

        try {
            const [
                incomingResponse,
                outgoingResponse,
                usersResponse,
                profilesResponse
            ] = await Promise.all([
                fetch(`/messages/incoming/${CURRENT_USER_ID}`),
                fetch(`/messages/outgoing/${CURRENT_USER_ID}`),
                fetch('/users'),
                fetch('/profile')
            ])

            if (
                !incomingResponse.ok ||
                !outgoingResponse.ok ||
                !usersResponse.ok ||
                !profilesResponse.ok
            ) {
                throw new Error('Unable to load messages.')
            }

            const [
                incomingData,
                outgoingData,
                usersData,
                profilesData
            ] = await Promise.all([
                incomingResponse.json(),
                outgoingResponse.json(),
                usersResponse.json(),
                profilesResponse.json()
            ])

            setIncoming(incomingData)
            setOutgoing(outgoingData)
            setUsers(usersData)
            setProfiles(profilesData)

        } catch (err) {
            setError(err.message || 'Something went wrong loading messages.')
        } finally {
            if (showLoading) {
                setLoading(false)
            }
        }
    }

    useEffect(() => {
        loadMessages()
    }, [CURRENT_USER_ID])

    const allMessages = useMemo(() => {
        return [...incoming, ...outgoing].sort(
            (a, b) => new Date(a.timeSent) - new Date(b.timeSent)
        )
    }, [incoming, outgoing])

    function getUser(userId) {
        return users.find(
            user => String(user.userId) === String(userId)
        )
    }

    function getProfile(userId) {
        return profiles.find(
            profile => String(profile.userId) === String(userId)
        )
    }

    function getDisplayName(userId) {
        const profile = getProfile(userId)

        if (profile?.firstName || profile?.lastName) {
            return `${profile.firstName || ''} ${profile.lastName || ''}`.trim()
        }

        return getUser(userId)?.username || 'Unknown User'
    }

    function getInitials(userId) {
        const name = getDisplayName(userId)

        return name
            .split(' ')
            .map(part => part[0])
            .join('')
            .substring(0, 2)
            .toUpperCase()
    }

    function formatTime(date) {
        if (!date) return ''

        const messageDate = new Date(date)

        if (isNaN(messageDate.getTime())) return ''

        const today = new Date()

        if (messageDate.toDateString() === today.toDateString()) {
            return messageDate.toLocaleTimeString([], {
                hour: 'numeric',
                minute: '2-digit'
            })
        }

        return messageDate.toLocaleDateString([], {
            month: 'short',
            day: 'numeric'
        })
    }

    // Group messages by the other person in each conversation.
    const conversations = useMemo(() => {
        const grouped = {}

        allMessages.forEach(message => {
            const otherUserId =
                String(message.senderId) === String(CURRENT_USER_ID)
                    ? message.recipientId
                    : message.senderId

            const key = String(otherUserId)

            if (!grouped[key]) {
                grouped[key] = {
                    userId: otherUserId,
                    messages: []
                }
            }

            grouped[key].messages.push(message)
        })

        return Object.values(grouped)
            .map(conversation => ({
                ...conversation,
                latestMessage:
                    conversation.messages[conversation.messages.length - 1]
            }))
            .sort(
                (a, b) =>
                    new Date(b.latestMessage.timeSent) -
                    new Date(a.latestMessage.timeSent)
            )
    }, [allMessages, CURRENT_USER_ID])

    const selectedMessages = allMessages.filter(message => {
        return (
            (String(message.senderId) === String(CURRENT_USER_ID) &&
                String(message.recipientId) === String(selectedUserId)) ||
            (String(message.senderId) === String(selectedUserId) &&
                String(message.recipientId) === String(CURRENT_USER_ID))
        )
    })

    const filteredConversations = conversations.filter(conversation => {
        return getDisplayName(conversation.userId)
            .toLowerCase()
            .includes(search.toLowerCase())
    })

    const filteredUsers = users.filter(user => {
        if (String(user.userId) === String(CURRENT_USER_ID)) {
            return false
        }

        const name = getDisplayName(user.userId).toLowerCase()
        const username = user.username?.toLowerCase() || ''

        return (
            name.includes(search.toLowerCase()) ||
            username.includes(search.toLowerCase())
        )
    })

    function handleSelectUser(userId) {
        setSelectedUserId(userId)
        setNewMessageMode(false)
        setSearch('')
        setMessageText('')
        setError('')
        setSuccess('')
    }

    function handleNewMessage() {
        setSelectedUserId(null)
        setNewMessageMode(true)
        setSearch('')
        setMessageText('')
        setError('')
        setSuccess('')
    }

    async function handleSendMessage(e) {
        e.preventDefault()

        if (!messageText.trim() || !selectedUserId) {
            return
        }

        setSending(true)
        setError('')
        setSuccess('')

        try {
            const response = await fetch('/messages', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    senderId: CURRENT_USER_ID,
                    recipientId: Number(selectedUserId),
                    messageContent: messageText.trim()
                })
            })

            if (!response.ok) {
                throw new Error('Unable to send message.')
            }

            setMessageText('')
            setNewMessageMode(false)

            await loadMessages(false)

            setSuccess('Message sent successfully!')

        } catch (err) {
            setError(err.message || 'Something went wrong.')
        } finally {
            setSending(false)
        }
    }

    if (loading) {
        return (
            <div className="p-8 text-gray-500">
                Loading messages...
            </div>
        )
    }

    return (
        <div className="p-8">

            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-[#172B45]">
                        Messages
                    </h1>

                    <p className="text-gray-500 text-sm mt-1">
                        Chat with your friends and potential roommates.
                    </p>
                </div>

                <button
                    onClick={() => loadMessages()}
                    className="flex items-center gap-2 text-sm text-[#168F82] hover:text-[#11766C]"
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-3 mb-4 text-sm">
                    {error}
                </div>
            )}

            <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden flex h-[650px]">

                {/* Conversation sidebar */}

                <div className={`w-full md:w-80 border-r border-gray-200 flex flex-col ${
                    selectedUserId ? 'hidden md:flex' : 'flex'
                }`}>

                    <div className="p-5 border-b border-gray-100">

                        <div className="flex items-center justify-between mb-4">

                            <h2 className="font-semibold text-[#172B45]">
                                {newMessageMode ? 'New Message' : 'Conversations'}
                            </h2>

                            <button
                                onClick={handleNewMessage}
                                className="p-2 rounded-lg text-[#168F82] hover:bg-[#E5F4F1]"
                                title="New Message"
                            >
                                <SquarePen size={19} />
                            </button>

                        </div>

                        <div className="relative">
                            <Search
                                size={17}
                                className="absolute left-3 top-3 text-gray-400"
                            />

                            <input
                                type="text"
                                placeholder={
                                    newMessageMode
                                        ? 'Find a user...'
                                        : 'Search conversations...'
                                }
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="w-full pl-10 pr-3 py-2.5 bg-gray-100 rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#168F82]"
                            />
                        </div>

                    </div>

                    <div className="flex-1 overflow-y-auto">

                        {newMessageMode ? (

                            filteredUsers.length === 0 ? (
                                <div className="p-6 text-center text-gray-400 text-sm">
                                    No users found.
                                </div>
                            ) : (
                                filteredUsers.map(user => (
                                    <button
                                        key={user.userId}
                                        onClick={() => handleSelectUser(user.userId)}
                                        className="w-full flex items-center gap-3 p-4 hover:bg-gray-50 border-b border-gray-100 text-left"
                                    >
                                        <div className="w-11 h-11 rounded-full bg-[#E5F4F1] text-[#168F82] flex items-center justify-center font-semibold">
                                            {getInitials(user.userId)}
                                        </div>

                                        <div>
                                            <p className="font-semibold text-sm text-[#172B45]">
                                                {getDisplayName(user.userId)}
                                            </p>

                                            <p className="text-xs text-gray-400">
                                                @{user.username}
                                            </p>
                                        </div>
                                    </button>
                                ))
                            )

                        ) : (

                            filteredConversations.length === 0 ? (
                                <div className="p-6 text-center">
                                    <MessageCircle
                                        size={30}
                                        className="mx-auto text-gray-300 mb-3"
                                    />

                                    <p className="text-sm text-gray-500">
                                        No conversations yet.
                                    </p>

                                    <button
                                        onClick={handleNewMessage}
                                        className="text-sm text-[#168F82] font-medium mt-2 hover:underline"
                                    >
                                        Start a conversation
                                    </button>
                                </div>
                            ) : (
                                filteredConversations.map(conversation => (
                                    <button
                                        key={conversation.userId}
                                        onClick={() => handleSelectUser(conversation.userId)}
                                        className={`w-full flex items-center gap-3 p-4 border-b border-gray-100 text-left hover:bg-gray-50 ${
                                            String(selectedUserId) === String(conversation.userId)
                                                ? 'bg-[#E5F4F1]'
                                                : ''
                                        }`}
                                    >
                                        <div className="w-11 h-11 rounded-full bg-[#E5F4F1] text-[#168F82] flex items-center justify-center font-semibold shrink-0">
                                            {getInitials(conversation.userId)}
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <p className="font-semibold text-sm text-[#172B45]">
                                                {getDisplayName(conversation.userId)}
                                            </p>

                                            <p className="text-xs text-gray-500 truncate">
                                                {conversation.latestMessage.messageContent}
                                            </p>
                                        </div>

                                        <span className="text-xs text-gray-400 shrink-0">
                                            {formatTime(conversation.latestMessage.timeSent)}
                                        </span>
                                    </button>
                                ))
                            )
                        )}

                    </div>

                </div>

                {/* Message conversation area */}

                <div className={`flex-1 flex flex-col min-w-0 ${
                    selectedUserId ? 'flex' : 'hidden md:flex'
                }`}>

                    {selectedUserId ? (

                        <>
                            <div className="p-5 border-b border-gray-200 flex items-center gap-3">

                                <button
                                    onClick={() => {
                                        setSelectedUserId(null)
                                        setNewMessageMode(false)
                                    }}
                                    className="md:hidden text-gray-500"
                                >
                                    <ArrowLeft size={20} />
                                </button>

                                <div className="w-11 h-11 rounded-full bg-[#E5F4F1] text-[#168F82] flex items-center justify-center font-semibold">
                                    {getInitials(selectedUserId)}
                                </div>

                                <div>
                                    <h3 className="font-semibold text-[#172B45]">
                                        {getDisplayName(selectedUserId)}
                                    </h3>

                                    <p className="text-xs text-gray-400">
                                        Roommate Finder user
                                    </p>
                                </div>

                            </div>

                            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#F9FAFB]">

                                {selectedMessages.length === 0 ? (
                                    <div className="h-full flex flex-col items-center justify-center text-center">
                                        <MessageCircle
                                            size={42}
                                            className="text-gray-300 mb-3"
                                        />

                                        <h3 className="font-semibold text-[#172B45]">
                                            Start the conversation!
                                        </h3>

                                        <p className="text-sm text-gray-400 mt-1">
                                            Send your first message to {getDisplayName(selectedUserId)}.
                                        </p>
                                    </div>
                                ) : (
                                    selectedMessages.map(message => {
                                        const isMine =
                                            String(message.senderId) === String(CURRENT_USER_ID)

                                        return (
                                            <div
                                                key={message.id}
                                                className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                                            >
                                                <div className={`max-w-[75%] rounded-2xl px-4 py-3 ${
                                                    isMine
                                                        ? 'bg-[#168F82] text-white rounded-br-sm'
                                                        : 'bg-white border border-gray-200 text-[#172B45] rounded-bl-sm'
                                                }`}>
                                                    <p className="text-sm whitespace-pre-wrap break-words">
                                                        {message.messageContent}
                                                    </p>

                                                    <p className={`text-xs mt-2 ${
                                                        isMine
                                                            ? 'text-white/70'
                                                            : 'text-gray-400'
                                                    }`}>
                                                        {formatTime(message.timeSent)}
                                                    </p>
                                                </div>
                                            </div>
                                        )
                                    })
                                )}

                            </div>

                            {success && (
                                <p className="text-sm text-green-600 px-5 pt-3">
                                    {success}
                                </p>
                            )}

                            <form
                                onSubmit={handleSendMessage}
                                className="p-4 border-t border-gray-200 flex items-center gap-3"
                            >
                                <input
                                    type="text"
                                    value={messageText}
                                    onChange={e => {
                                        setMessageText(e.target.value)
                                        setSuccess('')
                                    }}
                                    placeholder="Write a message..."
                                    className="flex-1 px-4 py-3 bg-gray-100 rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#168F82]"
                                />

                                <button
                                    type="submit"
                                    disabled={!messageText.trim() || sending}
                                    className="bg-[#168F82] hover:bg-[#11766C] disabled:opacity-50 text-white p-3 rounded-lg transition"
                                >
                                    <Send size={19} />
                                </button>
                            </form>

                        </>

                    ) : (

                        <div className="flex-1 flex flex-col items-center justify-center text-center p-8">

                            <div className="w-20 h-20 rounded-full bg-[#E5F4F1] flex items-center justify-center mb-4">
                                <Users size={36} className="text-[#168F82]" />
                            </div>

                            <h3 className="text-lg font-semibold text-[#172B45]">
                                Your Messages
                            </h3>

                            <p className="text-sm text-gray-400 mt-2 max-w-sm">
                                Select a conversation or start a new one to connect with other users.
                            </p>

                            <button
                                onClick={handleNewMessage}
                                className="mt-5 bg-[#168F82] hover:bg-[#11766C] text-white px-5 py-2.5 rounded-lg text-sm font-medium"
                            >
                                New Message
                            </button>

                        </div>

                    )}

                </div>

            </div>

        </div>
    )
}

export default Messages
