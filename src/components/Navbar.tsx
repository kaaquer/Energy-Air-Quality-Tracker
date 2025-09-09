import { Wind, Home, Bookmark } from 'lucide-react'
import { Button } from './ui/button'

interface NavbarProps {
  currentView: 'home' | 'favorites'
  onViewChange: (view: 'home' | 'favorites') => void
}

export function Navbar({ currentView, onViewChange }: NavbarProps) {
  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-14 sm:h-16">
          <div className="flex items-center gap-2 min-w-0">
            <Wind className="h-5 w-5 sm:h-6 sm:w-6 text-blue-500 flex-shrink-0" />
            <h1 className="text-lg sm:text-xl font-bold text-gray-900 truncate">
              <span className="hidden sm:inline">Air Quality Tracker</span>
              <span className="sm:hidden">Air Quality</span>
            </h1>
          </div>
          
          <div className="flex gap-1 sm:gap-2">
            <Button
              variant={currentView === 'home' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onViewChange('home')}
              className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3"
            >
              <Home className="h-4 w-4" />
              <span className="hidden xs:inline">Home</span>
            </Button>
            <Button
              variant={currentView === 'favorites' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onViewChange('favorites')}
              className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3"
            >
              <Bookmark className="h-4 w-4" />
              <span className="hidden xs:inline">Favorites</span>
            </Button>
          </div>
        </div>
      </div>
    </nav>
  )
}