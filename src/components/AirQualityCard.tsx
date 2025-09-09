import { MapPin, Bookmark, BookmarkCheck, Clock } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Badge } from './ui/badge'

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
  forecast?: {
    daily?: {
      pm10?: Array<{ day: string, avg: number, min: number, max: number }>
      pm25?: Array<{ day: string, avg: number, min: number, max: number }>
      uvi?: Array<{ day: string, avg: number, min: number, max: number }>
    }
  }
}

interface AirQualityCardProps {
  cityData: CityData
  airQualityData: AirQualityData
  isBookmarked: boolean
  onBookmarkToggle: () => void
}

export function AirQualityCard({ 
  cityData, 
  airQualityData, 
  isBookmarked, 
  onBookmarkToggle 
}: AirQualityCardProps) {
  const getAQILevel = (aqi: number) => {
    if (aqi <= 50) return { label: 'Good', color: 'bg-green-500', textColor: 'text-green-700' }
    if (aqi <= 100) return { label: 'Moderate', color: 'bg-yellow-500', textColor: 'text-yellow-700' }
    if (aqi <= 150) return { label: 'Unhealthy for Sensitive Groups', color: 'bg-orange-500', textColor: 'text-orange-700' }
    if (aqi <= 200) return { label: 'Unhealthy', color: 'bg-red-500', textColor: 'text-red-700' }
    if (aqi <= 300) return { label: 'Very Unhealthy', color: 'bg-purple-500', textColor: 'text-purple-700' }
    return { label: 'Hazardous', color: 'bg-red-800', textColor: 'text-red-900' }
  }

  const aqiLevel = getAQILevel(airQualityData.aqi)

  const formatDateTime = (timeString: string) => {
    try {
      const date = new Date(timeString)
      return date.toLocaleString()
    } catch {
      return timeString
    }
  }

  const pollutantLabels: Record<string, string> = {
    pm25: 'PM2.5',
    pm10: 'PM10',
    o3: 'O₃',
    no2: 'NO₂',
    so2: 'SO₂',
    co: 'CO',
    nh3: 'NH₃',
    no: 'NO'
  }

  const majorPollutants = ['pm25', 'pm10', 'o3', 'no2', 'so2', 'co']
  const availablePollutants = majorPollutants.filter(p => airQualityData.pollutants[p])

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2 min-w-0 flex-1">
            <MapPin className="h-4 w-4 sm:h-5 sm:w-5 text-gray-500 mt-0.5 flex-shrink-0" />
            <CardTitle className="text-base sm:text-lg leading-tight">
              {cityData.name}
              {cityData.state && `, ${cityData.state}`}
              {cityData.country && cityData.country !== 'Unknown' ? `, ${cityData.country}` : ''}
            </CardTitle>
          </div>
          {/* Favorite Icon Button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={onBookmarkToggle}
            className="h-8 w-8 p-0 flex-shrink-0"
            disabled={!cityData.lat || !cityData.lon}
            aria-label={isBookmarked ? 'Remove from favorites' : 'Add to favorites'}
          >
            {isBookmarked ? (
              <BookmarkCheck className="h-5 w-5 text-blue-500" />
            ) : (
              <Bookmark className="h-5 w-5 text-gray-400" />
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 sm:space-y-6">
        {/* AQI Level */}
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className={`w-3 h-3 sm:w-4 sm:h-4 rounded-full ${aqiLevel.color}`}></div>
            <span className="text-xl sm:text-2xl font-bold">{aqiLevel.label}</span>
          </div>
          <Badge variant="secondary" className="text-xs sm:text-sm">
            AQI {airQualityData.aqi}
          </Badge>
          {airQualityData.dominantPollutant && (
            <p className="text-xs text-gray-600 mt-1">
              Dominant pollutant: {pollutantLabels[airQualityData.dominantPollutant] || airQualityData.dominantPollutant}
            </p>
          )}
        </div>

        {/* Pollutant Data */}
        {availablePollutants.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-4">
            {availablePollutants.map((pollutant) => {
              const value = airQualityData.pollutants[pollutant]?.v
              if (value === undefined) return null
              return (
                <div key={pollutant} className="text-center p-2 sm:p-3 bg-gray-50 rounded-lg">
                  <div className="text-xs sm:text-sm text-gray-600">
                    {pollutantLabels[pollutant] || pollutant.toUpperCase()}
                  </div>
                  <div className="text-sm sm:text-base font-semibold">
                    {value.toFixed(1)}
                  </div>
                  <div className="text-xs text-gray-500">μg/m³</div>
                </div>
              )
            })}
          </div>
        )}

        {/* Forecast Data */}
        {airQualityData.forecast && (
          <div className="mt-4">
            <h4 className="text-sm font-semibold mb-2">Forecast (Next 7 Days)</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {airQualityData.forecast.daily?.pm10?.map((day, idx) => (
                <div key={day.day} className="bg-gray-50 rounded-lg p-2 text-xs">
                  <div className="font-bold">{day.day}</div>
                  <div>PM10: {day.avg} μg/m³</div>
                  <div>Min: {day.min} Max: {day.max}</div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2">
              {airQualityData.forecast.daily?.pm25?.map((day, idx) => (
                <div key={day.day} className="bg-gray-50 rounded-lg p-2 text-xs">
                  <div className="font-bold">{day.day}</div>
                  <div>PM2.5: {day.avg} μg/m³</div>
                  <div>Min: {day.min} Max: {day.max}</div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2">
              {airQualityData.forecast.daily?.uvi?.map((day, idx) => (
                <div key={day.day} className="bg-gray-50 rounded-lg p-2 text-xs">
                  <div className="font-bold">{day.day}</div>
                  <div>UVI: {day.avg}</div>
                  <div>Min: {day.min} Max: {day.max}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Last Updated */}
        <div className="flex items-center justify-center gap-1 text-xs text-gray-500">
          <Clock className="h-3 w-3" />
          <span>Last updated: {formatDateTime(airQualityData.time.s)}</span>
        </div>

        {/* Attribution */}
        {airQualityData.attribution && airQualityData.attribution.length > 0 && (
          <div className="text-xs text-gray-500 text-center">
            <p className="mb-1">Data sources:</p>
            <div className="flex flex-wrap justify-center gap-x-3 gap-y-1">
              {airQualityData.attribution.map((attr, index) => (
                <span key={index}>
                  {attr.url ? (
                    <a 
                      href={attr.url} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-blue-600 hover:text-blue-800"
                    >
                      {attr.name}
                    </a>
                  ) : (
                    attr.name
                  )}
                </span>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}