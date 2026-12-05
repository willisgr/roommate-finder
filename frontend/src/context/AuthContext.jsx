
import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [currentUser, setCurrentUser] = useState(() => {
        const savedUser = localStorage.getItem('currentUser')

        try {
            return savedUser ? JSON.parse(savedUser) : null
        } catch {
            localStorage.removeItem('currentUser')
            return null
        }
    })

    async function login(username, password) {
        const response = await fetch('/users/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        })

        if (!response.ok) {
            throw new Error('Invalid username or password.')
        }

        const user = await response.json()

        setCurrentUser(user)
        localStorage.setItem('currentUser', JSON.stringify(user))

        return user
    }

    function logout() {
        setCurrentUser(null)
        localStorage.removeItem('currentUser')
    }

    return (
        <AuthContext.Provider value={{ currentUser, login, logout }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    return useContext(AuthContext)
}
