# React Component Architecture Standards

## Overview

This project uses **React 19.1.1** with **modern functional components and hooks exclusively**. Class-based components are not used and should not be introduced into the codebase.

## Project Status

- **React Version:** 19.1.1
- **Component Pattern:** Functional Components Only
- **State Management:** React Hooks (useState, useEffect, useContext, etc.)
- **Build Tool:** Vite 7.1.7
- **Current Components:** All existing components (`App.jsx`, `main.jsx`) follow functional patterns

## Why Functional Components?

React 19.1.1 represents the modern era of React development where:
- **Hooks provide all necessary functionality** previously requiring classes
- **Better performance** with optimized rendering and concurrent features
- **Simpler code** with less boilerplate and easier-to-understand logic
- **Better composition** through custom hooks vs HOCs and render props
- **React team's recommendation** as the standard approach for all new code

## Component Development Guidelines

### Basic Functional Component Pattern

```jsx
import { useState, useEffect } from 'react'

function MyComponent({ title, initialValue }) {
  const [count, setCount] = useState(initialValue || 0)
  const [data, setData] = useState(null)

  useEffect(() => {
    // Side effects here (data fetching, subscriptions, etc.)
    fetchData().then(setData)

    // Cleanup function (optional)
    return () => {
      // Cleanup logic
    }
  }, []) // Dependencies array

  const handleClick = () => {
    setCount(prev => prev + 1)
  }

  return (
    <div>
      <h1>{title}</h1>
      <p>Count: {count}</p>
      <button onClick={handleClick}>Increment</button>
    </div>
  )
}

export default MyComponent
```

### Common React Hooks

#### 1. useState - State Management

```jsx
import { useState } from 'react'

function Counter() {
  // Simple state
  const [count, setCount] = useState(0)

  // Object state
  const [user, setUser] = useState({ name: '', email: '' })

  // Array state
  const [items, setItems] = useState([])

  // Functional updates (recommended for derived state)
  const increment = () => setCount(prev => prev + 1)

  // Updating object state (immutable pattern)
  const updateUser = (field, value) => {
    setUser(prev => ({ ...prev, [field]: value }))
  }

  return <div>Count: {count}</div>
}
```

#### 2. useEffect - Side Effects

```jsx
import { useState, useEffect } from 'react'

function DataFetcher({ userId }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    // Effect runs when userId changes
    let cancelled = false

    setLoading(true)
    fetch(`/api/users/${userId}`)
      .then(res => res.json())
      .then(data => {
        if (!cancelled) {
          setData(data)
          setLoading(false)
        }
      })
      .catch(err => {
        if (!cancelled) {
          setError(err)
          setLoading(false)
        }
      })

    // Cleanup function prevents state updates on unmounted components
    return () => {
      cancelled = true
    }
  }, [userId]) // Re-run when userId changes

  if (loading) return <div>Loading...</div>
  if (error) return <div>Error: {error.message}</div>
  return <div>{JSON.stringify(data)}</div>
}
```

#### 3. useContext - Global State

```jsx
import { createContext, useContext, useState } from 'react'

// Create context
const ThemeContext = createContext()

// Provider component
function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('light')

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light')
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

// Consumer component
function ThemedButton() {
  const { theme, toggleTheme } = useContext(ThemeContext)

  return (
    <button
      onClick={toggleTheme}
      className={theme === 'light' ? 'btn-light' : 'btn-dark'}
    >
      Toggle Theme
    </button>
  )
}
```

#### 4. useRef - DOM References and Mutable Values

```jsx
import { useRef, useEffect } from 'react'

function FocusInput() {
  const inputRef = useRef(null)
  const renderCount = useRef(0)

  useEffect(() => {
    // Focus input on mount
    inputRef.current?.focus()

    // Track renders without causing re-renders
    renderCount.current += 1
  })

  return (
    <div>
      <input ref={inputRef} type="text" />
      <p>Rendered {renderCount.current} times</p>
    </div>
  )
}
```

#### 5. useMemo and useCallback - Performance Optimization

```jsx
import { useState, useMemo, useCallback } from 'react'

function ExpensiveComponent({ items, onItemClick }) {
  const [filter, setFilter] = useState('')

  // Memoize expensive calculations
  const filteredItems = useMemo(() => {
    console.log('Filtering items...')
    return items.filter(item =>
      item.name.toLowerCase().includes(filter.toLowerCase())
    )
  }, [items, filter]) // Only recalculate when dependencies change

  // Memoize callback functions
  const handleClick = useCallback((itemId) => {
    onItemClick(itemId)
  }, [onItemClick])

  return (
    <div>
      <input
        value={filter}
        onChange={e => setFilter(e.target.value)}
      />
      {filteredItems.map(item => (
        <button key={item.id} onClick={() => handleClick(item.id)}>
          {item.name}
        </button>
      ))}
    </div>
  )
}
```

### Custom Hooks - When and How

#### When to Create Custom Hooks

Create a custom hook when you:
- **Reuse stateful logic** across multiple components
- **Extract complex logic** to improve component readability
- **Compose multiple hooks** to create higher-level abstractions
- **Manage related pieces of state** together

**Don't create custom hooks** for:
- Simple, one-time state management
- Logic that doesn't involve hooks
- Pure utility functions (use regular functions instead)

#### Custom Hook Examples

##### 1. Form Input Management

```jsx
import { useState } from 'react'

// Custom hook for form input handling
function useInput(initialValue = '') {
  const [value, setValue] = useState(initialValue)

  const handleChange = (e) => {
    setValue(e.target.value)
  }

  const reset = () => {
    setValue(initialValue)
  }

  return {
    value,
    onChange: handleChange,
    reset
  }
}

// Usage
function LoginForm() {
  const email = useInput('')
  const password = useInput('')

  const handleSubmit = (e) => {
    e.preventDefault()
    console.log(email.value, password.value)
    email.reset()
    password.reset()
  }

  return (
    <form onSubmit={handleSubmit}>
      <input type="email" {...email} placeholder="Email" />
      <input type="password" {...password} placeholder="Password" />
      <button type="submit">Login</button>
    </form>
  )
}
```

##### 2. Data Fetching Hook

```jsx
import { useState, useEffect } from 'react'

function useFetch(url) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false

    setLoading(true)
    setError(null)

    fetch(url)
      .then(res => {
        if (!res.ok) throw new Error('Network response was not ok')
        return res.json()
      })
      .then(data => {
        if (!cancelled) {
          setData(data)
          setLoading(false)
        }
      })
      .catch(err => {
        if (!cancelled) {
          setError(err)
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [url])

  return { data, loading, error }
}

// Usage
function UserProfile({ userId }) {
  const { data, loading, error } = useFetch(`/api/users/${userId}`)

  if (loading) return <div>Loading...</div>
  if (error) return <div>Error: {error.message}</div>
  return <div>{data.name}</div>
}
```

##### 3. Local Storage Hook

```jsx
import { useState, useEffect } from 'react'

function useLocalStorage(key, initialValue) {
  // Get initial value from localStorage or use default
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key)
      return item ? JSON.parse(item) : initialValue
    } catch (error) {
      console.error(error)
      return initialValue
    }
  })

  // Update localStorage when value changes
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue))
    } catch (error) {
      console.error(error)
    }
  }, [key, storedValue])

  return [storedValue, setStoredValue]
}

// Usage
function Settings() {
  const [theme, setTheme] = useLocalStorage('theme', 'light')

  return (
    <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
      Current theme: {theme}
    </button>
  )
}
```

##### 4. Window Size Hook

```jsx
import { useState, useEffect } from 'react'

function useWindowSize() {
  const [size, setSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight
  })

  useEffect(() => {
    const handleResize = () => {
      setSize({
        width: window.innerWidth,
        height: window.innerHeight
      })
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return size
}

// Usage
function ResponsiveComponent() {
  const { width } = useWindowSize()

  return (
    <div>
      {width < 768 ? <MobileView /> : <DesktopView />}
    </div>
  )
}
```

## Migration Reference: Class Components to Functional

This section provides migration examples for reference. **Note: This project has no class components**, but these patterns help understand functional equivalents.

### Basic Component Migration

#### Class Component (DON'T USE)
```jsx
import React, { Component } from 'react'

class Counter extends Component {
  constructor(props) {
    super(props)
    this.state = {
      count: 0
    }
    this.increment = this.increment.bind(this)
  }

  increment() {
    this.setState({ count: this.state.count + 1 })
  }

  render() {
    return (
      <div>
        <p>Count: {this.state.count}</p>
        <button onClick={this.increment}>Increment</button>
      </div>
    )
  }
}
```

#### Functional Component (USE THIS)
```jsx
import { useState } from 'react'

function Counter() {
  const [count, setCount] = useState(0)

  const increment = () => {
    setCount(count + 1)
  }

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={increment}>Increment</button>
    </div>
  )
}
```

### Lifecycle Methods Migration

#### Class Component Lifecycle (DON'T USE)
```jsx
class DataLoader extends Component {
  constructor(props) {
    super(props)
    this.state = { data: null }
  }

  componentDidMount() {
    this.fetchData()
  }

  componentDidUpdate(prevProps) {
    if (prevProps.id !== this.props.id) {
      this.fetchData()
    }
  }

  componentWillUnmount() {
    this.cancelRequest()
  }

  fetchData() {
    // Fetch logic
  }

  cancelRequest() {
    // Cleanup logic
  }

  render() {
    return <div>{this.state.data}</div>
  }
}
```

#### Functional Component with useEffect (USE THIS)
```jsx
import { useState, useEffect } from 'react'

function DataLoader({ id }) {
  const [data, setData] = useState(null)

  useEffect(() => {
    let cancelled = false

    // componentDidMount + componentDidUpdate combined
    fetch(`/api/data/${id}`)
      .then(res => res.json())
      .then(data => {
        if (!cancelled) setData(data)
      })

    // componentWillUnmount
    return () => {
      cancelled = true
    }
  }, [id]) // Only re-run when id changes

  return <div>{data}</div>
}
```

### Context API Migration

#### Class Component with Context (DON'T USE)
```jsx
import React, { Component } from 'react'
import { ThemeContext } from './ThemeContext'

class ThemedButton extends Component {
  static contextType = ThemeContext

  render() {
    const theme = this.context
    return <button className={theme}>Click me</button>
  }
}
```

#### Functional Component with useContext (USE THIS)
```jsx
import { useContext } from 'react'
import { ThemeContext } from './ThemeContext'

function ThemedButton() {
  const theme = useContext(ThemeContext)
  return <button className={theme}>Click me</button>
}
```

### Refs Migration

#### Class Component Refs (DON'T USE)
```jsx
class TextInput extends Component {
  constructor(props) {
    super(props)
    this.inputRef = React.createRef()
  }

  componentDidMount() {
    this.inputRef.current.focus()
  }

  render() {
    return <input ref={this.inputRef} />
  }
}
```

#### Functional Component Refs (USE THIS)
```jsx
import { useRef, useEffect } from 'react'

function TextInput() {
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  return <input ref={inputRef} />
}
```

### Error Boundaries

**Note:** Error boundaries are the **only** use case where class components are still needed in React 19, as there is no hook equivalent yet. For error boundaries specifically, a class component is acceptable:

```jsx
import React, { Component } from 'react'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return <h1>Something went wrong: {this.state.error.message}</h1>
    }
    return this.props.children
  }
}

// Usage
function App() {
  return (
    <ErrorBoundary>
      <YourComponent />
    </ErrorBoundary>
  )
}
```

## Best Practices

### 1. Component Organization

```jsx
// Imports
import { useState, useEffect } from 'react'
import PropTypes from 'prop-types'

// Custom hooks (if any)
import { useFetch } from './hooks/useFetch'

// Component definition
function MyComponent({ title, onSubmit }) {
  // Hooks (always at the top, same order)
  const [state, setState] = useState(null)
  const { data, loading } = useFetch('/api/data')

  // Event handlers
  const handleClick = () => {
    // handler logic
  }

  // Effects
  useEffect(() => {
    // effect logic
  }, [])

  // Early returns (loading, error states)
  if (loading) return <div>Loading...</div>

  // Main render
  return (
    <div>
      <h1>{title}</h1>
      <button onClick={handleClick}>Click</button>
    </div>
  )
}

// PropTypes (optional but recommended)
MyComponent.propTypes = {
  title: PropTypes.string.isRequired,
  onSubmit: PropTypes.func
}

// Export
export default MyComponent
```

### 2. Hooks Rules

**Always follow these rules:**

- ✅ Call hooks at the **top level** only (not inside loops, conditions, or nested functions)
- ✅ Call hooks from **React function components** or **custom hooks** only
- ✅ Use ESLint plugin `eslint-plugin-react-hooks` to enforce rules
- ✅ Name custom hooks with `use` prefix (e.g., `useFetch`, `useAuth`)

```jsx
// ❌ WRONG - Conditional hook
function BadComponent({ shouldFetch }) {
  if (shouldFetch) {
    const [data, setData] = useState(null) // WRONG!
  }
}

// ✅ CORRECT - Conditional logic inside hook
function GoodComponent({ shouldFetch }) {
  const [data, setData] = useState(null)

  useEffect(() => {
    if (shouldFetch) {
      fetchData().then(setData)
    }
  }, [shouldFetch])
}
```

### 3. State Management Patterns

```jsx
// ✅ Use functional updates for derived state
setCount(prev => prev + 1)

// ✅ Use object spreading for immutable updates
setUser(prev => ({ ...prev, name: 'John' }))

// ✅ Use multiple useState calls for unrelated state
const [name, setName] = useState('')
const [age, setAge] = useState(0)

// ✅ Use single useState for related state
const [form, setForm] = useState({ name: '', email: '', age: 0 })
```

### 4. Performance Optimization

```jsx
import { memo, useMemo, useCallback } from 'react'

// Memoize expensive components
const ExpensiveComponent = memo(function ExpensiveComponent({ data }) {
  return <div>{/* expensive rendering */}</div>
})

// Memoize expensive calculations
function Component({ items }) {
  const sortedItems = useMemo(() => {
    return [...items].sort((a, b) => a.value - b.value)
  }, [items])

  // Memoize callbacks passed to children
  const handleClick = useCallback((id) => {
    console.log('Clicked:', id)
  }, [])

  return <ExpensiveComponent data={sortedItems} onClick={handleClick} />
}
```

### 5. TypeScript Support (Optional)

```tsx
import { useState, useEffect } from 'react'

interface User {
  id: number
  name: string
  email: string
}

interface UserProfileProps {
  userId: number
  onUpdate?: (user: User) => void
}

function UserProfile({ userId, onUpdate }: UserProfileProps) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState<boolean>(true)

  useEffect(() => {
    fetchUser(userId).then(data => {
      setUser(data)
      setLoading(false)
      onUpdate?.(data)
    })
  }, [userId, onUpdate])

  if (loading) return <div>Loading...</div>
  if (!user) return <div>User not found</div>

  return (
    <div>
      <h1>{user.name}</h1>
      <p>{user.email}</p>
    </div>
  )
}

export default UserProfile
```

## Testing Functional Components

```jsx
import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import Counter from './Counter'

describe('Counter', () => {
  it('renders initial count', () => {
    render(<Counter initialCount={0} />)
    expect(screen.getByText('Count: 0')).toBeInTheDocument()
  })

  it('increments count on button click', () => {
    render(<Counter initialCount={0} />)
    const button = screen.getByText('Increment')
    fireEvent.click(button)
    expect(screen.getByText('Count: 1')).toBeInTheDocument()
  })
})
```

## Project Dependencies

**Current Setup (as of React 19.1.1):**

- **react:** ^19.1.1 - Core React library with latest hooks and features
- **react-dom:** ^19.1.1 - React rendering for web
- **lucide-react:** ^0.545.0 - Icon library (functional component compatible)
- **recharts:** ^3.2.1 - Charts library (functional component compatible)
- **@vitejs/plugin-react:** ^5.0.4 - Vite plugin for React with Fast Refresh
- **eslint-plugin-react-hooks:** ^5.2.0 - Enforces hooks rules

All dependencies support and work best with functional components.

## Resources

- [React Hooks Documentation](https://react.dev/reference/react)
- [React 19 Release Notes](https://react.dev/blog/2024/04/25/react-19)
- [Hooks FAQ](https://react.dev/reference/react/hooks)
- [Rules of Hooks](https://react.dev/warnings/invalid-hook-call-warning)

## Summary

- ✅ Use functional components for all new development
- ✅ Use hooks (useState, useEffect, useContext, etc.) for state and side effects
- ✅ Create custom hooks for reusable stateful logic
- ✅ Follow hooks rules and use ESLint to enforce them
- ✅ Use memo, useMemo, and useCallback for performance optimization when needed
- ❌ Do not introduce class components (except for Error Boundaries)
- ❌ Do not use legacy patterns (HOCs, render props) when hooks can solve it

This project is fully modern and aligned with React 19.1.1 best practices. Keep it that way!
