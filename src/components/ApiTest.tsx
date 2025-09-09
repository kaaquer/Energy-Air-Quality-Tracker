import { useState } from 'react'
import { Button } from './ui/button'
import { Alert, AlertDescription } from './ui/alert'
import { CheckCircle, XCircle, Loader2 } from 'lucide-react'
import { projectId, publicAnonKey } from '../utils/supabase/info'

export function ApiTest() {
  const [testResult, setTestResult] = useState<any>(null)
  const [testing, setTesting] = useState(false)

  const runTest = async () => {
    setTesting(true)
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-d4b9f178/test`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        }
      )

      if (response.ok) {
        const data = await response.json()
        setTestResult(data)
      } else {
        setTestResult({ error: `Test failed: ${response.status} ${response.statusText}` })
      }
    } catch (error) {
      setTestResult({ error: `Network error: ${error}` })
    } finally {
      setTesting(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-4">
      <div className="text-center">
        <h3 className="text-lg font-medium mb-2">API Configuration Test</h3>
        <Button onClick={runTest} disabled={testing}>
          {testing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
              Testing...
            </>
          ) : (
            'Test WAQI API Token'
          )}
        </Button>
      </div>

      {testResult && (
        <div className="space-y-3">
          <Alert>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                {testResult.hasApiToken ? (
                  <CheckCircle className="h-4 w-4 text-green-500" />
                ) : (
                  <XCircle className="h-4 w-4 text-red-500" />
                )}
                <span>WAQI API Token: {testResult.hasApiToken ? 'Found' : 'Not Found'}</span>
              </div>
              
              {testResult.apiTokenPrefix && (
                <p className="text-sm text-gray-600">
                  Token prefix: {testResult.apiTokenPrefix}
                </p>
              )}

              {testResult.waqiTest && (
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {testResult.waqiTest.success ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-500" />
                    )}
                    <span>
                      WAQI API: {testResult.waqiTest.success ? 'Working' : 'Failed'}
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-600">
                    Status: {testResult.waqiTest.status} {testResult.waqiTest.statusText}
                  </p>
                  
                  {testResult.waqiTest.responseStatus && (
                    <p className="text-sm text-gray-600">
                      API Response Status: {testResult.waqiTest.responseStatus}
                    </p>
                  )}
                  
                  {testResult.waqiTest.error && (
                    <p className="text-sm text-red-600">
                      Error: {testResult.waqiTest.error}
                    </p>
                  )}
                  
                  {testResult.waqiTest.sampleData && (
                    <p className="text-sm text-green-600">
                      {testResult.waqiTest.sampleData}
                    </p>
                  )}
                </div>
              )}
            </div>
          </Alert>

          <details className="text-sm">
            <summary className="cursor-pointer text-gray-600 hover:text-gray-900">
              View Raw Response
            </summary>
            <pre className="mt-2 p-2 bg-gray-100 rounded text-xs overflow-x-auto">
              {JSON.stringify(testResult, null, 2)}
            </pre>
          </details>
        </div>
      )}
    </div>
  )
}