import { useState } from 'react'
import { Search } from 'lucide-react'
import { Button } from './ui/button'
import { Input } from './ui/input'

interface SearchBarProps {
  onSearch: (city: string) => void
  loading: boolean
}

export function SearchBar({ onSearch, loading }: SearchBarProps) {
  const [city, setCity] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (city.trim()) {
      onSearch(city.trim())
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2 w-full max-w-lg mx-auto px-2">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <Input
          type="text"
          placeholder="Enter city name..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="pl-10 h-11 sm:h-10"
        />
      </div>
      <Button 
        type="submit" 
        disabled={loading || !city.trim()}
        className="h-11 sm:h-10 sm:px-6"
      >
        {loading ? (
          <>
            <span className="sm:hidden">Searching...</span>
            <span className="hidden sm:inline">Searching...</span>
          </>
        ) : (
          <>
            <span className="sm:hidden">Search</span>
            <span className="hidden sm:inline">Search</span>
          </>
        )}
      </Button>
    </form>
  )
}