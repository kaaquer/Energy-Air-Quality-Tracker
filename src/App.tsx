import { useState, useEffect } from 'react'
import { Loader2, AlertCircle } from 'lucide-react'
import { Navbar } from './components/Navbar'
import { SearchBar } from './components/SearchBar'
import { AirQualityCard } from './components/AirQualityCard'
import { HealthTips } from './components/HealthTips'
import { FavoritesPage } from './components/FavoritesPage'
import { Footer } from './components/Footer'
import { ApiTest } from './components/ApiTest'
import { Alert, AlertDescription } from './components/ui/alert'
import { projectId, publicAnonKey } from './utils/supabase/info'

interface CityData {
  name: string
  country: string
  state?: string
  lat: number | null
  lon: number | null
  uid?: number
  url?: string
}

interface AirQualityData {
  aqi: number
  dominantPollutant?: string
  pollutants: Record<string, { v: number }>
  time: {
    s: string
    tz: string
    v: number
  }
  attribution?: Array<{
    name: string
    url: string
    logo?: string
  }>
}

interface Bookmark {
  id: string
  cityName: string
  country: string
  lat: number
  lon: number
  uid?: number
  createdAt: string
}

export default function App() {
  const [currentView, setCurrentView] = useState<'home' | 'favorites'>('home')
  const [cityData, setCityData] = useState<CityData | null>(null)
  const [airQualityData, setAirQualityData] = useState<AirQualityData | null>(null)
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchBookmarks()
  }, [])

  const fetchBookmarks = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-d4b9f178/bookmarks`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        }
      )

      if (response.ok) {
        const data = await response.json()
        setBookmarks(data.bookmarks || [])
      }
    } catch (error) {
      console.error('Error fetching bookmarks:', error)
    }
  }

  const searchCity = async (cityName: string) => {
    setLoading(true)
    setError(null)
    setCityData(null)
    setAirQualityData(null)

    try {
      console.log(`Searching for city: ${cityName}`)
      
      // Get air quality data directly using city name with WAQI API
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-d4b9f178/city/${encodeURIComponent(cityName)}`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        }
      )

      console.log('WAQI API response status:', response.status)

      if (!response.ok) {
        const errorData = await response.json()
        console.error('WAQI API error:', errorData)
        throw new Error(errorData.error || 'Failed to fetch air quality data')
      }

      const data = await response.json()
      console.log('WAQI data:', data)

      // Transform WAQI data to our format
      const transformedCityData: CityData = {
        name: data.city?.name || cityName,
        country: data.city?.country || 'Unknown',
        state: data.city?.state || undefined,
        lat: data.city?.geo?.[0] || null,
        lon: data.city?.geo?.[1] || null,
        uid: data.uid,
        url: data.city?.url
      }

      const transformedAirQuality: AirQualityData = {
        aqi: data.aqi,
        dominantPollutant: data.dominentpol,
        pollutants: data.iaqi || {},
        time: data.time,
        attribution: data.attributions
      }

      console.log('Transformed city data:', transformedCityData)
      console.log('Transformed air quality data:', transformedAirQuality)
      
      setCityData(transformedCityData)
      setAirQualityData(transformedAirQuality)
      setCurrentView('home')
    } catch (err) {
      console.error('Search error:', err)
      setError(err instanceof Error ? err.message : 'An error occurred while searching')
    } finally {
      setLoading(false)
    }
  }

  const handleCitySelect = async (bookmark: Bookmark) => {
    setLoading(true)
    setError(null)
    setCityData(null)
    setAirQualityData(null)

    try {
      // If we have coordinates, use geo endpoint
      if (bookmark.lat && bookmark.lon) {
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-d4b9f178/geo/${bookmark.lat}/${bookmark.lon}`,
          {
            headers: {
              'Authorization': `Bearer ${publicAnonKey}`,
            },
          }
        )

        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.error || 'Failed to fetch air quality data')
        }

        const data = await response.json()
        
        const transformedCityData: CityData = {
          name: bookmark.cityName,
          country: bookmark.country,
          lat: bookmark.lat,
          lon: bookmark.lon,
          uid: data.uid,
          url: data.city?.url
        }

        const transformedAirQuality: AirQualityData = {
          aqi: data.aqi,
          dominantPollutant: data.dominentpol,
          pollutants: data.iaqi || {},
          time: data.time,
          attribution: data.attributions
        }

        setCityData(transformedCityData)
        setAirQualityData(transformedAirQuality)
      } else {
        // Fallback to city name search
        await searchCity(bookmark.cityName)
      }
      
      setCurrentView('home')
    } catch (err) {
      console.error('City select error:', err)
      setError(err instanceof Error ? err.message : 'An error occurred while loading city data')
    } finally {
      setLoading(false)
    }
  }

  const toggleBookmark = async () => {
    if (!cityData || (!cityData.lat || !cityData.lon)) return

    const isCurrentlyBookmarked = bookmarks.some(
      bookmark => bookmark.lat === cityData.lat && bookmark.lon === cityData.lon
    )

    if (isCurrentlyBookmarked) {
      // Remove bookmark
      const bookmarkToRemove = bookmarks.find(
        bookmark => bookmark.lat === cityData.lat && bookmark.lon === cityData.lon
      )
      if (bookmarkToRemove) {
        try {
          const response = await fetch(
            `https://${projectId}.supabase.co/functions/v1/make-server-d4b9f178/bookmarks/${bookmarkToRemove.id}`,
            {
              method: 'DELETE',
              headers: {
                'Authorization': `Bearer ${publicAnonKey}`,
              },
            }
          )

          if (response.ok) {
            setBookmarks(prev => prev.filter(bookmark => bookmark.id !== bookmarkToRemove.id))
          }
        } catch (error) {
          console.error('Error removing bookmark:', error)
        }
      }
    } else {
      // Add bookmark
      try {
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-d4b9f178/bookmarks`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${publicAnonKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              cityName: cityData.name,
              country: cityData.country,
              lat: cityData.lat,
              lon: cityData.lon,
              uid: cityData.uid,
            }),
          }
        )

        if (response.ok) {
          const data = await response.json()
          setBookmarks(prev => [...prev, data.bookmark])
        }
      } catch (error) {
        console.error('Error adding bookmark:', error)
      }
    }
  }

  const isBookmarked = cityData && cityData.lat && cityData.lon ? bookmarks.some(
    bookmark => bookmark.lat === cityData.lat && bookmark.lon === cityData.lon
  ) : false

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar currentView={currentView} onViewChange={setCurrentView} />
      
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        {currentView === 'home' ? (
          <div className="space-y-6 sm:space-y-8">
            {/* Header */}
            <div className="text-center px-2">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3 sm:mb-4">
                Monitor Air Quality in Your City
              </h2>
              <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto px-2">
                Get real-time air quality data and health recommendations for any city worldwide
              </p>
            </div>

            {/* Search Bar */}
            <SearchBar onSearch={searchCity} loading={loading} />

            {/* Loading State */}
            {loading && (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                <span className="ml-2 text-gray-600">Loading air quality data...</span>
              </div>
            )}

            {/* Error State */}
            {error && (
              <Alert className="max-w-2xl mx-auto">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Results */}
            {cityData && airQualityData && !loading && (
              <div className="space-y-4 sm:space-y-6">
                <AirQualityCard
                  cityData={cityData}
                  airQualityData={airQualityData}
                  isBookmarked={isBookmarked}
                  onBookmarkToggle={toggleBookmark}
                />
                <HealthTips aqi={airQualityData.aqi} />
              </div>
            )}

            {/* Welcome Message */}
            {!cityData && !loading && !error && (
              <div className="space-y-8">
                <div className="text-center py-8 sm:py-12 px-4">
                  <div className="text-4xl sm:text-6xl mb-3 sm:mb-4">🌍</div>
                  <h3 className="text-lg sm:text-xl font-medium text-gray-900 mb-2">
                    Welcome to Air Quality Tracker
                  </h3>
                  <p className="text-sm sm:text-base text-gray-600 max-w-md mx-auto">
                    Search for any city above to get started with real-time air quality monitoring
                  </p>
                </div>
                
                {/* API Test Component - Temporary for debugging */}
                <ApiTest />
              </div>
            )}
          </div>
        ) : (
          <FavoritesPage onCitySelect={handleCitySelect} />
        )}
      </main>

      <Footer />
    </div>
  )
}