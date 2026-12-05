
import { useEffect, useState } from 'react'
import {
    UserRound,
    MapPin,
    GraduationCap,
    Save,
    LoaderCircle,
} from 'lucide-react'

const CURRENT_USER_ID = 1

const initialProfile = {
    userId: CURRENT_USER_ID,
    firstName: '',
    lastName: '',
    userAge: '',
    gender: 'M',
    matchGender: false,
    city: '',
    isStudent: true,
    school: '',
    collegeMajor: '',
    sharedGroceries: false,
    isPetFriendly: false,
    delegatedChores: false,
    cleanlinessPreference: 3,
    socialPreference: 3,
    guestPreference: 2,
}

function Profile() {
    const [profile, setProfile] = useState(initialProfile)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    useEffect(() => {
        async function loadProfile() {
            try {
                const response = await fetch(`/profile/${CURRENT_USER_ID}`)

                if (!response.ok) {
                    throw new Error(
                        response.status === 404
                            ? 'You do not have a profile yet. Please create one first.'
                            : 'Unable to load your profile.'
                    )
                }

                const data = await response.json()

                setProfile({
                    ...initialProfile,
                    ...data,
                    userAge: data.userAge ?? '',
                    cleanlinessPreference: data.cleanlinessPreference ?? 3,
                    socialPreference: data.socialPreference ?? 3,
                    guestPreference: data.guestPreference ?? 2,
                })
            } catch (err) {
                setError(err.message)
            } finally {
                setLoading(false)
            }
        }

        loadProfile()
    }, [])

    function handleChange(event) {
        const { name, value, type, checked } = event.target

        setProfile((previous) => ({
            ...previous,
            [name]:
                type === 'checkbox'
                    ? checked
                    : ['userAge', 'cleanlinessPreference', 'socialPreference', 'guestPreference'].includes(name)
                        ? value === '' ? '' : Number(value)
                        : value,
        }))

        setSuccess('')
    }

    async function handleSubmit(event) {
        event.preventDefault()
        setSaving(true)
        setError('')
        setSuccess('')

        try {
            const updatedProfile = {
                ...profile,
                userId: CURRENT_USER_ID,
                userAge: profile.userAge === '' ? null : profile.userAge,
                cleanlinessPreference: Number(profile.cleanlinessPreference),
                socialPreference: Number(profile.socialPreference),
                guestPreference: Number(profile.guestPreference),
            }

            const response = await fetch('/profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(updatedProfile),
            })

            if (!response.ok) {
                const message = await response.text()
                throw new Error(message || 'Unable to save your profile.')
            }

            setSuccess('Your profile has been saved successfully!')
        } catch (err) {
            setError(err.message)
        } finally {
            setSaving(false)
        }
    }

    const inputClass =
        'mt-2 w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-[#172B45] outline-none transition focus:border-[#168F82] focus:ring-2 focus:ring-[#168F82]/15'

    const labelClass = 'text-sm font-semibold text-[#172B45]'

    const sectionClass =
        'rounded-xl border border-gray-200 bg-white p-6 shadow-sm md:p-8'

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center gap-3 text-gray-500">
                <LoaderCircle className="animate-spin text-[#168F82]" size={22} />
                Loading your profile...
            </div>
        )
    }

    return (
        <div className="min-h-screen p-6 md:p-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-[#172B45]">
                    My Profile
                </h1>
                <p className="mt-2 text-gray-500">
                    Manage your personal information and roommate preferences.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Personal information */}
                <section className={sectionClass}>
                    <div className="mb-6 flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E5F3F1] text-[#168F82]">
                            <UserRound size={22} />
                        </div>
                        <div>
                            <h2 className="text-xl font-semibold text-[#172B45]">
                                Personal Information
                            </h2>
                            <p className="text-sm text-gray-500">
                                Basic information about you.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        <div>
                            <label className={labelClass}>First Name</label>
                            <input
                                className={inputClass}
                                name="firstName"
                                value={profile.firstName}
                                onChange={handleChange}
                                placeholder="Enter your first name"
                                required
                            />
                        </div>

                        <div>
                            <label className={labelClass}>Last Name</label>
                            <input
                                className={inputClass}
                                name="lastName"
                                value={profile.lastName}
                                onChange={handleChange}
                                placeholder="Enter your last name"
                                required
                            />
                        </div>

                        <div>
                            <label className={labelClass}>Age</label>
                            <input
                                className={inputClass}
                                type="number"
                                name="userAge"
                                min="18"
                                max="100"
                                value={profile.userAge}
                                onChange={handleChange}
                                placeholder="Enter your age"
                                required
                            />
                        </div>

                        <div>
                            <label className={labelClass}>Gender</label>
                            <select
                                className={inputClass}
                                name="gender"
                                value={profile.gender}
                                onChange={handleChange}
                            >
                                <option value="M">Male</option>
                                <option value="F">Female</option>
                                <option value="N">Non-binary</option>
                                <option value="O">Other</option>
                            </select>
                        </div>

                        <div>
                            <label className={labelClass}>City</label>
                            <div className="relative">
                                <MapPin
                                    size={17}
                                    className="absolute left-3 top-1/2 mt-1 -translate-y-1/2 text-gray-400"
                                />
                                <input
                                    className={`${inputClass} pl-10`}
                                    name="city"
                                    value={profile.city}
                                    onChange={handleChange}
                                    placeholder="Enter your city"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className={labelClass}>Student Status</label>
                            <select
                                className={inputClass}
                                name="isStudent"
                                value={String(profile.isStudent)}
                                onChange={(event) =>
                                    setProfile((previous) => ({
                                        ...previous,
                                        isStudent: event.target.value === 'true',
                                    }))
                                }
                            >
                                <option value="true">Student</option>
                                <option value="false">Not a student</option>
                            </select>
                        </div>

                        {profile.isStudent && (
                            <>
                                <div>
                                    <label className={labelClass}>School / University</label>
                                    <input
                                        className={inputClass}
                                        name="school"
                                        value={profile.school}
                                        onChange={handleChange}
                                        placeholder="Enter your school"
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>College Major</label>
                                    <input
                                        className={inputClass}
                                        name="collegeMajor"
                                        value={profile.collegeMajor}
                                        onChange={handleChange}
                                        placeholder="Enter your major"
                                    />
                                </div>
                            </>
                        )}
                    </div>
                </section>

                {/* Roommate preferences */}
                <section className={sectionClass}>
                    <div className="mb-6 flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E5F3F1] text-[#168F82]">
                            <GraduationCap size={22} />
                        </div>
                        <div>
                            <h2 className="text-xl font-semibold text-[#172B45]">
                                Roommate Preferences
                            </h2>
                            <p className="text-sm text-gray-500">
                                Tell us what matters to you in a roommate.
                            </p>
                        </div>
                    </div>

                    <div className="space-y-5">
                        <label className="flex cursor-pointer items-start gap-3">
                            <input
                                type="checkbox"
                                name="matchGender"
                                checked={Boolean(profile.matchGender)}
                                onChange={handleChange}
                                className="mt-1 h-4 w-4 accent-[#168F82]"
                            />
                            <div>
                                <p className="font-semibold text-[#172B45]">
                                    Only match with people of my gender
                                </p>
                                <p className="text-sm text-gray-500">
                                    Limit potential roommates based on your gender preference.
                                </p>
                            </div>
                        </label>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                            {[
                                {
                                    name: 'sharedGroceries',
                                    title: 'Shared Groceries',
                                    description: 'Would you like to share grocery expenses?',
                                },
                                {
                                    name: 'isPetFriendly',
                                    title: 'Pet Friendly',
                                    description: 'Are you comfortable living with pets?',
                                },
                                {
                                    name: 'delegatedChores',
                                    title: 'Shared Chores',
                                    description: 'Do you prefer dividing household chores?',
                                },
                            ].map((item) => (
                                <label
                                    key={item.name}
                                    className="flex cursor-pointer items-start gap-3 rounded-lg border border-gray-200 p-4 transition hover:border-[#168F82]"
                                >
                                    <input
                                        type="checkbox"
                                        name={item.name}
                                        checked={Boolean(profile[item.name])}
                                        onChange={handleChange}
                                        className="mt-1 h-4 w-4 accent-[#168F82]"
                                    />
                                    <div>
                                        <p className="font-semibold text-[#172B45]">
                                            {item.title}
                                        </p>
                                        <p className="mt-1 text-sm text-gray-500">
                                            {item.description}
                                        </p>
                                    </div>
                                </label>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Lifestyle preferences */}
                <section className={sectionClass}>
                    <div className="mb-6">
                        <h2 className="text-xl font-semibold text-[#172B45]">
                            Lifestyle Preferences
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            These preferences help calculate your roommate compatibility.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        <div>
                            <label className={labelClass}>
                                Cleanliness Preference (1–5)
                            </label>
                            <select
                                className={inputClass}
                                name="cleanlinessPreference"
                                value={profile.cleanlinessPreference}
                                onChange={handleChange}
                            >
                                <option value="1">1 - Very relaxed</option>
                                <option value="2">2 - Somewhat relaxed</option>
                                <option value="3">3 - Moderate</option>
                                <option value="4">4 - Very clean</option>
                                <option value="5">5 - Extremely clean</option>
                            </select>
                        </div>

                        <div>
                            <label className={labelClass}>
                                Social Preference (1–5)
                            </label>
                            <select
                                className={inputClass}
                                name="socialPreference"
                                value={profile.socialPreference}
                                onChange={handleChange}
                            >
                                <option value="1">1 - Very introverted</option>
                                <option value="2">2 - Somewhat introverted</option>
                                <option value="3">3 - Balanced</option>
                                <option value="4">4 - Very social</option>
                                <option value="5">5 - Extremely social</option>
                            </select>
                        </div>

                        <div className="md:col-span-2">
                            <label className={labelClass}>
                                Guest Preference (1–3)
                            </label>
                            <select
                                className={inputClass}
                                name="guestPreference"
                                value={profile.guestPreference}
                                onChange={handleChange}
                            >
                                <option value="1">1 - Prefer no guests</option>
                                <option value="2">2 - Guests with advance notice</option>
                                <option value="3">3 - Guests are welcome anytime</option>
                            </select>
                        </div>
                    </div>
                </section>

                {/* Feedback */}
                {error && (
                    <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                        {success}
                    </div>
                )}

                {/* Save button */}
                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={saving}
                        className="flex items-center gap-2 rounded-lg bg-[#168F82] px-6 py-3 font-semibold text-white transition hover:bg-[#11776D] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {saving ? (
                            <LoaderCircle size={18} className="animate-spin" />
                        ) : (
                            <Save size={18} />
                        )}
                        {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </form>
        </div>
    )
}

export default Profile
