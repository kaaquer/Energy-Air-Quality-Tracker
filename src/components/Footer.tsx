import { ExternalLink } from 'lucide-react'

export function Footer() {
  return (
    <footer className="bg-gray-50 border-t border-gray-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
        <div className="text-center text-xs sm:text-sm text-gray-600 space-y-1 sm:space-y-2">
          <p>
            Air quality data provided by{' '}
            <a 
              href="https://waqi.info/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-blue-500 hover:text-blue-700 inline-flex items-center gap-1"
            >
              WAQI API
              <ExternalLink className="h-3 w-3" />
            </a>
          </p>
          <p>
            Built for environmental awareness and health guidance
          </p>
        </div>
      </div>
    </footer>
  )
}