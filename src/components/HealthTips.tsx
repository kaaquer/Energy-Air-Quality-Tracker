import { AlertTriangle, CheckCircle, Info, XCircle, AlertCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Alert, AlertDescription } from './ui/alert'

interface HealthTipsProps {
  aqi: number
}

export function HealthTips({ aqi }: HealthTipsProps) {
  // WAQI AQI scale
  const getHealthAdvice = (aqi: number) => {
    if (aqi <= 50) {
      return {
        level: 'Good',
        icon: CheckCircle,
        iconColor: 'text-green-500',
        tips: [
          'Air quality is satisfactory for most people',
          'Enjoy outdoor activities',
          'Perfect time for exercise and outdoor sports',
          'Windows can be opened for fresh air'
        ]
      }
    } else if (aqi <= 100) {
      return {
        level: 'Moderate',
        icon: Info,
        iconColor: 'text-yellow-500',
        tips: [
          'Air quality is acceptable for most people',
          'Unusually sensitive people may experience minor issues',
          'Consider reducing prolonged outdoor exertion if sensitive',
          'Generally safe for outdoor activities'
        ]
      }
    } else if (aqi <= 150) {
      return {
        level: 'Unhealthy for Sensitive Groups',
        icon: AlertTriangle,
        iconColor: 'text-orange-500',
        tips: [
          'Members of sensitive groups may experience health effects',
          'Limit prolonged outdoor activities if you have heart/lung conditions',
          'Children and elderly should reduce outdoor exertion',
          'Consider wearing a mask if exercising outdoors'
        ]
      }
    } else if (aqi <= 200) {
      return {
        level: 'Unhealthy',
        icon: XCircle,
        iconColor: 'text-red-500',
        tips: [
          'Everyone may begin to experience health effects',
          'Avoid outdoor activities, especially strenuous exercise',
          'Keep windows closed and use air purifiers if available',
          'Sensitive groups should avoid outdoor exposure entirely',
          'Consider postponing outdoor events'
        ]
      }
    } else if (aqi <= 300) {
      return {
        level: 'Very Unhealthy',
        icon: AlertCircle,
        iconColor: 'text-purple-500',
        tips: [
          'Health warnings of emergency conditions',
          'Avoid all outdoor activities',
          'Everyone should limit exposure to the outdoors',
          'Use air purifiers and keep windows closed',
          'Consider wearing N95 masks if you must go outside',
          'Seek medical attention if experiencing breathing difficulties'
        ]
      }
    } else {
      return {
        level: 'Hazardous',
        icon: AlertCircle,
        iconColor: 'text-red-900',
        tips: [
          'Serious health effects for everyone',
          'Avoid all outdoor activities',
          'Remain indoors and keep windows closed',
          'Use air purifiers and wear N95 masks if necessary',
          'Seek medical attention if experiencing symptoms'
        ]
      }
    }
  }

  const advice = getHealthAdvice(aqi)
  const Icon = advice.icon

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
          <Icon className={`h-4 w-4 sm:h-5 sm:w-5 ${advice.iconColor}`} />
          Health Recommendations
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert>
          <Icon className={`h-4 w-4 ${advice.iconColor}`} />
          <AlertDescription className="text-sm sm:text-base">
            <strong>Air Quality Level: {advice.level}</strong>
          </AlertDescription>
        </Alert>
        
        <div className="space-y-2 sm:space-y-3">
          {advice.tips.map((tip, index) => (
            <div key={index} className="flex items-start gap-2 sm:gap-3">
              <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-1.5 sm:mt-2 flex-shrink-0"></div>
              <p className="text-sm sm:text-base text-gray-700 leading-relaxed">{tip}</p>
            </div>
          ))}
        </div>

        {aqi > 100 && (
          <div className="mt-4 p-3 sm:p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm sm:text-base text-yellow-800 leading-relaxed">
              <strong>Note:</strong> If you have respiratory conditions, heart disease, or are pregnant, 
              consult with your healthcare provider for personalized advice.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}