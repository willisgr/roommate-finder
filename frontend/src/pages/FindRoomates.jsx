
import { useEffect, useState } from 'react'
import {
    MapPin,
    GraduationCap,
    Users,
    PawPrint,
    Sparkles,
    RefreshCw,
} from 'lucide-react'

const CURRENT_USER_ID = 1

function FindRoommates() {
    const [matches, setMatches] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    async function loadMatches() {
        setLoading(true)
        setError('')

        try {
            // Retrieve all profiles and this user's compatibility results.
            const [profilesResponse, matchesResponse] = await Promise.all([
                fetch('/profile'),
                fetch(`/profile/${CURRENT_USER_ID}/get-all-matches`),
            ])

            if (!profilesResponse.ok) {
                throw new Error('Could not retrieve profiles from the server.')
            }

            if (!matchesResponse.ok) {
                throw new Error('Could not retrieve matching results.')
            }

            const profiles = await profilesResponse.json()
            const matchResults = await matchesResponse.json()

            // Connect each matching result to its corresponding profile.
            const combinedMatches = matchResults
                .map((match) => {
                    const profile = profiles.find(
                        (p) => p.userId === match.candidateUserId
                    )

                    if (!profile) return null

                    return {
                        ...profile,
                        matchPercent: match.matchPercent,
                    }
                })
                .filter(Boolean)
                .sort((a, b) => b.matchPercent - a.matchPercent)

            setMatches(combinedMatches)
        } catch (err) {
            console.error('Error loading roommates:', err)
            setError(err.message || 'Something went wrong while loading matches.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadMatches()
    }, [])

    return (
        <div className="min-h-screen p-6 md:p-8">
            {/* Page heading */}
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-[#172B45]">
                        Find Roommates
                    </h1>
                    <p className="mt-2 text-gray-500">
                        Discover people who could be a great fit for your living situation.
                    </p>
                </div>

                <button
                    onClick={loadMatches}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 rounded-lg bg-[#172B45] px-5 py-3 font-medium text-white transition hover:bg-[#243E5E] disabled:opacity-60"
                >
                    <RefreshCw size={17} />
                    Refresh Matches
                </button>
            </div>

            {/* Match count */}
            <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DDF3EF] text-[#168F82]">
                    <Users size={22} />
                </div>

                <div>
                    <p className="font-semibold text-[#172B45]">
                        {loading ? 'Finding roommates...' : `${matches.length} Potential Matches`}
                    </p>
                    <p className="text-sm text-gray-500">
                        Ranked by compatibility
                    </p>
                </div>
            </div>

            {/* Loading state */}
            {loading && (
                <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
                    <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-[#168F82]" />
                    <p className="text-gray-500">Finding your potential roommates...</p>
                </div>
            )}

            {/* Error state */}
            {!loading && error && (
                <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
                    <p className="font-semibold text-red-600">Unable to load matches</p>
                    <p className="mt-2 text-sm text-gray-500">{error}</p>
                    <button
                        onClick={loadMatches}
                        className="mt-5 rounded-lg bg-[#172B45] px-5 py-2 text-white hover:bg-[#243E5E]"
                    >
                        Try Again
                    </button>
                </div>
            )}

            {/* Empty state */}
            {!loading && !error && matches.length === 0 && (
                <div className="rounded-xl border border-gray-200 bg-white px-6 py-16 text-center">
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#E5F3F1] text-[#168F82]">
                        <Users size={27} />
                    </div>

                    <h2 className="text-xl font-semibold text-[#172B45]">
                        No matches found yet
                    </h2>

                    <p className="mx-auto mt-2 max-w-md text-gray-500">
                        We couldn't find any compatible roommate profiles. Try adding
                        more profiles in your database or checking your profile preferences.
                    </p>
                </div>
            )}

            {/* Roommate cards */}
            {!loading && !error && matches.length > 0 && (
                <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                    {matches.map((profile) => (
                        <div
                            key={profile.userId}
                            className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                        >
                            <div className="flex items-start justify-between border-b border-gray-100 p-5">
                                <div className="flex items-center gap-4">
                                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#E5F3F1] text-xl font-bold text-[#168F82]">
                                        {profile.firstName?.charAt(0) || '?'}
                                    </div>

                                    <div>
                                        <h2 className="text-lg font-bold text-[#172B45]">
                                            {profile.firstName} {profile.lastName}
                                        </h2>

                                        <p className="mt-1 text-sm text-gray-500">
                                            {profile.userAge ? `${profile.userAge} years old` : 'Age not provided'}
                                        </p>
                                    </div>
                                </div>

                                <div className="rounded-xl bg-[#E5F3F1] px-3 py-2 text-center">
                                    <p className="text-2xl font-bold text-[#168F82]">
                                        {profile.matchPercent}%
                                    </p>
                                    <p className="text-xs font-medium text-[#168F82]">
                                        Match
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-3 p-5">
                                <div className="flex items-center gap-3 text-sm text-gray-600">
                                    <MapPin size={17} className="shrink-0 text-[#168F82]" />
                                    <span>{profile.city || 'Location not provided'}</span>
                                </div>

                                {profile.isStudent && (
                                    <div className="flex items-center gap-3 text-sm text-gray-600">
                                        <GraduationCap size={17} className="shrink-0 text-[#168F82]" />
                                        <span>
                      {profile.school || 'Student'}
                                            {profile.collegeMajor ? ` • ${profile.collegeMajor}` : ''}
                    </span>
                                    </div>
                                )}

                                <div className="flex flex-wrap gap-2 pt-2">
                                    {profile.sharedGroceries && (
                                        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600">
                      Shared Groceries
                    </span>
                                    )}

                                    {profile.isPetFriendly && (
                                        <span className="flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600">
                      <PawPrint size={13} />
                      Pet Friendly
                    </span>
                                    )}

                                    {profile.delegatedChores && (
                                        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600">
                      Shared Chores
                    </span>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center gap-2 border-t border-gray-100 bg-gray-50 px-5 py-3 text-sm text-gray-500">
                                <Sparkles size={15} className="text-[#168F82]" />
                                <span>Compatibility calculated from living preferences</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

export default FindRoommates