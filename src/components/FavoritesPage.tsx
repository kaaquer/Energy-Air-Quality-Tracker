import { useState, useEffect } from 'react'
import { Trash2, MapPin, Loader2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { projectId, publicAnonKey } from '../utils/supabase/info'

interface Bookmark {
  id: string
  cityName: string
  country: string
  state?: string
  lat: number
  lon: number
  createdAt: string
}

interface FavoritesPageProps {
  onCitySelect: (bookmark: Bookmark) => void
}

export function FavoritesPage({ onCitySelect }: FavoritesPageProps) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState<string | null>(null)

  useEffect(() => {
    fetchBookmarks()
  }, [])

  const fetchBookmarks = async () => {
    try {
      setLoading(true)
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-d4b9f178/bookmarks`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        }
      )

      if (!response.ok) {
        console.error('Failed to fetch bookmarks:', await response.text())
        return
      }

      const data = await response.json()
      setBookmarks(data.bookmarks || [])
    } catch (error) {
      console.error('Error fetching bookmarks:', error)
    } finally {
      setLoading(false)
    }
  }

  const deleteBookmark = async (bookmarkId: string) => {
    try {
      setDeleting(bookmarkId)
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-d4b9f178/bookmarks/${bookmarkId}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        }
      )

      if (!response.ok) {
        console.error('Failed to delete bookmark:', await response.text())
        return
      }

      setBookmarks(prev => prev.filter(bookmark => bookmark.id !== bookmarkId))
    } catch (error) {
      console.error('Error deleting bookmark:', error)
    } finally {
      setDeleting(null)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8 sm:py-12">
        <Loader2 className="h-6 w-6 sm:h-8 sm:w-8 animate-spin text-blue-500" />
        <span className="ml-2 text-sm sm:text-base text-gray-600">Loading favorites...</span>
      </div>
    )
  }

  if (bookmarks.length === 0) {
    return (
      <div className="text-center py-8 sm:py-12 px-4">
        <MapPin className="h-10 w-10 sm:h-12 sm:w-12 text-gray-400 mx-auto mb-3 sm:mb-4" />
        <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">No favorites yet</h3>
        <p className="text-sm sm:text-base text-gray-600 max-w-md mx-auto">
          Search for cities and bookmark them to see air quality data quickly
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6 px-2">
        Your Favorite Cities
      </h2>
      
      <div className="grid gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {bookmarks.map((bookmark) => (
          <Card key={bookmark.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-2">
                <CardTitle className="text-base sm:text-lg flex items-start gap-2 min-w-0">
                  <MapPin className="h-4 w-4 text-gray-500 mt-0.5 flex-shrink-0" />
                  <span className="truncate leading-tight">
                    {bookmark.cityName}
                  </span>
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => deleteBookmark(bookmark.id)}
                  disabled={deleting === bookmark.id}
                  className="h-8 w-8 p-0 text-red-500 hover:text-red-700 flex-shrink-0"
                >
                  {deleting === bookmark.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-3">
                <div>
                  <Badge variant="secondary" className="mb-2 text-xs sm:text-sm">
                    {bookmark.state ? `${bookmark.state}, ` : ''}{bookmark.country}
                  </Badge>
                  <p className="text-xs sm:text-sm text-gray-600">
                    Coordinates: {bookmark.lat.toFixed(4)}, {bookmark.lon.toFixed(4)}
                  </p>
                </div>
                
                <Button 
                  onClick={() => onCitySelect(bookmark)}
                  className="w-full h-9 sm:h-8"
                  size="sm"
                >
                  <span className="text-sm">View Air Quality</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}