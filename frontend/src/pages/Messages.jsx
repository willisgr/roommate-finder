
import { useEffect, useMemo, useState } from 'react'
import {
    MessageCircle,
    Send,
    Search,
    UserRound,
    RefreshCw,
    ArrowLeft,
} from 'lucide-react'

const CURRENT_USER_ID = 1

function Messages() {
    const [incoming, setIncoming] = useState([])
    const [outgoing, setOutgoing] = useState([])
    const [users, setUsers] = useState([])
    const [profiles, setProfiles] = useState([])

    const [selectedUserId, setSelectedUserId] = useState(null)
    const [messageText, setMessageText] = useState('')
    const [search, setSearch] = useState('')

    const [loading, setLoading] = useState(true)
    const [sending, setSending] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const loadMessages = async () => {
        setLoading(true)
        setError('')

        try {
            const [
                incomingResponse,
                outgoingResponse,
                usersResponse,
                profilesResponse,
            ] = await Promise.all([
                fetch(`/messages/incoming/${CURRENT_USER_ID}`),
                fetch(`/messages/outgoing/${CURRENT_USER_ID}`),
                fetch('/users'),
                fetch('/profile'),
            ])

            if (
                !incomingResponse.ok ||
                !outgoingResponse.ok ||
                !usersResponse.ok ||
                !profilesResponse.ok
            ) {
                throw new Error('Unable to load messages. Please try again.')
            }

            const [incomingData, outgoingData, usersData, profilesData] =
                await Promise.all([
                    incomingResponse.json(),
                    outgoingResponse.json(),
                    usersResponse.json(),
                    profilesResponse.json(),
                ])

            setIncoming(incomingData)
            setOutgoing(outgoingData)
            setUsers(usersData)
            setProfiles(profilesData)
        } catch (err) {
            setError(err.message || 'Something went wrong.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadMessages()
    }, [])

    const allMessages = useMemo(() => {
        return [...incoming, ...outgoing].sort(
            (a, b) => new Date(a.timeSent) - new Date(b.timeSent)
        )
    }, [incoming, outgoing])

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

    const getInitials = (userId) => {
        const name = getDisplayName(userId)
        return name
            .split(' ')
            .map((part) => part[0])
            .join('')
            .slice(0, 2)
            .toUpperCase()
    }

    // Identify everyone who has exchanged messages with the current user.
    const conversations = useMemo(() => {
        const conversationUserIds = [
            ...new Set(
                allMessages.map((message) =>
                    message.senderId === CURRENT_USER_ID
                        ? message.recipientId
                        : message.senderId
                )
            ),
        ]

        return conversationUserIds
            .map((userId) => {
                const messages = allMessages.filter(
                    (message) =>
                        message.senderId === userId ||
                        message.recipientId === userId
                )

                return {
                    userId,
                    messages,
                    lastMessage: messages[messages.length - 1],
                }
            })
            .sort(
                (a, b) =>
                    new Date(b.lastMessage.timeSent) -
                    new Date(a.lastMessage.timeSent)
            )
    }, [allMessages])

    const selectedConversation = conversations.find(
        (conversation) => conversation.userId === selectedUserId
    )

    const selectedMessages = selectedConversation?.messages || []

    const filteredConversations = conversations.filter((conversation) =>
        getDisplayName(conversation.userId)
            .toLowerCase()
            .includes(search.toLowerCase())
    )

    const formatTime = (timestamp) => {
        if (!timestamp) return ''

        return new Date(timestamp).toLocaleTimeString([], {
            hour: 'numeric',
            minute: '2-digit',
        })
    }

    const formatDate = (timestamp) => {
        if (!timestamp) return ''

        const date = new Date(timestamp)

        if (date.toDateString() === new Date().toDateString()) {
            return 'Today'
        }

        return date.toLocaleDateString([], {
            month: 'short',
            day: 'numeric',
        })
    }

    const handleSendMessage = async (e) => {
        e.preventDefault()

        if (!messageText.trim() || !selectedUserId) return

        setSending(true)
        setError('')
        setSuccess('')

        try {
            const response = await fetch('/messages', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    senderId: CURRENT_USER_ID,
                    recipientId: selectedUserId,
                    messageContent: messageText.trim(),
                }),
            })

            if (!response.ok) {
                throw new Error('Unable to send message. Please try again.')
            }

            setMessageText('')
            await loadMessages()
            setSuccess('Message sent!')
        } catch (err) {
            setError(err.message)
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
        <div className="space-y-6 p-8 text-[#172B45]">

            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold">Messages</h1>
                    <p className="mt-1 text-gray-500">
                        Stay connected with your friends and potential roommates.
                    </p>
                </div>

                <button
                    onClick={loadMessages}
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

            {/* Messaging Layout */}
            <div className="grid h-[650px] grid-cols-1 overflow-hidden rounded-2xl border border-[#E9EDF0] bg-white shadow-sm md:grid-cols-[300px_1fr]">

                {/* Conversation Sidebar */}
                <div className={`flex flex-col border-r border-[#E9EDF0] ${selectedUserId ? 'hidden md:flex' : 'flex'}`}>
                    <div className="border-b border-[#E9EDF0] p-5">
                        <div className="mb-4 flex items-center gap-2">
                            <MessageCircle className="text-[#168F82]" size={21} />
                            <h2 className="text-lg font-bold">Conversations</h2>
                        </div>

                        <div className="relative">
                            <Search
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                size={17}
                            />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search conversations..."
                                className="w-full rounded-lg border border-[#D8DEE4] py-2 pl-9 pr-3 text-sm outline-none focus:border-[#168F82]"
                            />
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto">
                        {filteredConversations.length === 0 ? (
                            <div className="p-6 text-center">
                                <MessageCircle
                                    className="mx-auto mb-3 text-gray-300"
                                    size={32}
                                />
                                <p className="text-sm font-medium text-gray-600">
                                    No conversations yet
                                </p>
                                <p className="mt-1 text-xs text-gray-400">
                                    Send a message to someone to get started.
                                </p>
                            </div>
                        ) : (
                            filteredConversations.map((conversation) => {
                                const userId = conversation.userId
                                const lastMessage = conversation.lastMessage
                                const isSelected = selectedUserId === userId

                                return (
                                    <button
                                        key={userId}
                                        onClick={() => {
                                            setSelectedUserId(userId)
                                            setSuccess('')
                                        }}
                                        className={`flex w-full items-center gap-3 border-b border-[#F0F2F4] p-4 text-left transition hover:bg-[#F4F8F8] ${
                                            isSelected ? 'bg-[#EAF5F3]' : ''
                                        }`}
                                    >
                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#E5F4F1] text-sm font-bold text-[#168F82]">
                                            {getInitials(userId)}
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center justify-between gap-2">
                                                <p className="truncate text-sm font-semibold">
                                                    {getDisplayName(userId)}
                                                </p>
                                                <span className="shrink-0 text-xs text-gray-400">
                          {formatDate(lastMessage.timeSent)}
                        </span>
                                            </div>

                                            <p className="mt-1 truncate text-xs text-gray-500">
                                                {lastMessage.senderId === CURRENT_USER_ID
                                                    ? 'You: '
                                                    : ''}
                                                {lastMessage.messageContent}
                                            </p>
                                        </div>
                                    </button>
                                )
                            })
                        )}
                    </div>
                </div>

                {/* Active Conversation */}
                <div className={`min-w-0 flex-col ${selectedUserId ? 'flex' : 'hidden md:flex'}`}>

                    {selectedUserId && selectedConversation ? (
                        <>
                            {/* Conversation Header */}
                            <div className="flex items-center gap-3 border-b border-[#E9EDF0] p-4">
                                <button
                                    onClick={() => setSelectedUserId(null)}
                                    className="rounded-lg p-2 hover:bg-gray-100 md:hidden"
                                    title="Back to conversations"
                                >
                                    <ArrowLeft size={19} />
                                </button>

                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E5F4F1] font-semibold text-[#168F82]">
                                    {getInitials(selectedUserId)}
                                </div>

                                <div>
                                    <h2 className="font-bold">
                                        {getDisplayName(selectedUserId)}
                                    </h2>
                                    <p className="text-xs text-gray-500">
                                        Roommate Finder member
                                    </p>
                                </div>
                            </div>

                            {/* Message History */}
                            <div className="flex-1 space-y-4 overflow-y-auto bg-[#F8FAFB] p-5">
                                {selectedMessages.map((message) => {
                                    const isMine = message.senderId === CURRENT_USER_ID

                                    return (
                                        <div
                                            key={message.id}
                                            className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                                        >
                                            <div
                                                className={`max-w-[80%] rounded-2xl px-4 py-3 shadow-sm ${
                                                    isMine
                                                        ? 'rounded-br-sm bg-[#168F82] text-white'
                                                        : 'rounded-bl-sm border border-[#E9EDF0] bg-white text-[#172B45]'
                                                }`}
                                            >
                                                <p className="break-words text-sm leading-relaxed">
                                                    {message.messageContent}
                                                </p>

                                                <p
                                                    className={`mt-1 text-right text-[10px] ${
                                                        isMine ? 'text-white/75' : 'text-gray-400'
                                                    }`}
                                                >
                                                    {formatTime(message.timeSent)}
                                                </p>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>

                            {/* Message Input */}
                            <form
                                onSubmit={handleSendMessage}
                                className="flex items-center gap-3 border-t border-[#E9EDF0] bg-white p-4"
                            >
                                <input
                                    value={messageText}
                                    onChange={(e) => setMessageText(e.target.value)}
                                    placeholder="Type a message..."
                                    className="min-w-0 flex-1 rounded-full border border-[#D8DEE4] bg-[#F8FAFB] px-5 py-3 text-sm outline-none transition focus:border-[#168F82] focus:bg-white"
                                />

                                <button
                                    type="submit"
                                    disabled={!messageText.trim() || sending}
                                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#168F82] text-white transition hover:bg-[#11766C] disabled:cursor-not-allowed disabled:opacity-50"
                                    title="Send message"
                                >
                                    <Send size={18} />
                                </button>
                            </form>
                        </>
                    ) : (
                        <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
                            <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-[#E5F4F1] text-[#168F82]">
                                <MessageCircle size={36} />
                            </div>

                            <h2 className="text-xl font-bold">
                                Your Messages
                            </h2>

                            <p className="mt-2 max-w-sm text-sm text-gray-500">
                                Select a conversation to view your messages, or find someone
                                to start a new conversation.
                            </p>
                        </div>
                    )}
                </div>
            </div>

            <p className="text-xs text-gray-400">
                Messages are loaded from your Roommate Finder account.
            </p>
        </div>
    )
}

export default Messages

