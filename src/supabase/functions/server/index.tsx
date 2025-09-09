import { Hono } from 'npm:hono'
import { cors } from 'npm:hono/cors'
import { logger } from 'npm:hono/logger'
import { createClient } from 'npm:@supabase/supabase-js'
import * as kv from './kv_store.tsx'

const app = new Hono()

app.use('*', cors())
app.use('*', logger(console.log))

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
)

// Test endpoint to verify WAQI API connectivity
app.get('/make-server-d4b9f178/test', async (c) => {
  const apiToken = Deno.env.get('WAQI_API_TOKEN')
  
  const result = {
    hasApiToken: !!apiToken,
    timestamp: new Date().toISOString(),
    message: 'Server is running',
    apiTokenPrefix: apiToken ? `${apiToken.substring(0, 8)}...` : null,
    waqiTest: null as any
  }

  // Test the API token with a simple call
  if (apiToken) {
    try {
      const testUrl = `https://api.waqi.info/feed/london/?token=${apiToken}`
      const testResponse = await fetch(testUrl)
      
      result.waqiTest = {
        status: testResponse.status,
        statusText: testResponse.statusText,
        success: testResponse.ok
      }

      if (!testResponse.ok) {
        const errorText = await testResponse.text()
        result.waqiTest.error = errorText
      } else {
        const data = await testResponse.json()
        result.waqiTest.sampleData = data?.status === 'ok' ? 'API working correctly' : 'API error'
        result.waqiTest.responseStatus = data?.status
      }
    } catch (error) {
      result.waqiTest = {
        error: `Network error: ${error.message}`,
        success: false
      }
    }
  }

  return c.json(result)
})

// Search for cities using WAQI API
app.get('/make-server-d4b9f178/search/:query', async (c) => {
  try {
    const query = c.req.param('query')
    const apiToken = Deno.env.get('WAQI_API_TOKEN')

    console.log(`City search request for: ${query}`)

    if (!apiToken) {
      console.log('Error: WAQI API token not found')
      return c.json({ error: 'API token not configured' }, 500)
    }

    const url = `https://api.waqi.info/search/?keyword=${encodeURIComponent(query)}&token=${apiToken}`
    console.log(`WAQI search URL: ${url.replace(apiToken, '[API_TOKEN]')}`)
    
    const response = await fetch(url)
    console.log(`WAQI API response status: ${response.status}`)
    
    if (!response.ok) {
      const errorText = await response.text()
      console.log(`WAQI API error: ${response.status} ${response.statusText}`)
      console.log(`Error response: ${errorText}`)
      return c.json({ 
        error: `Failed to search cities: ${response.status} ${response.statusText}`,
        details: errorText 
      }, response.status)
    }

    const data = await response.json()
    console.log('WAQI search response:', data)

    if (data.status !== 'ok') {
      console.log('WAQI API returned error status:', data.status, data.data)
      return c.json({ error: data.data || 'Search failed' }, 400)
    }

    // Return the search results
    return c.json({ cities: data.data || [] })

  } catch (error) {
    console.log('Error in search endpoint:', error)
    return c.json({ error: 'Internal server error', details: error.message }, 500)
  }
})

// Get air quality data for a specific city using WAQI API
app.get('/make-server-d4b9f178/city/:cityName', async (c) => {
  try {
    const cityName = c.req.param('cityName')
    const apiToken = Deno.env.get('WAQI_API_TOKEN')

    console.log(`Air quality request for city: ${cityName}`)

    if (!apiToken) {
      console.log('Error: WAQI API token not found')
      return c.json({ error: 'API token not configured' }, 500)
    }

    // Try to get air quality data directly by city name
    const url = `https://api.waqi.info/feed/${encodeURIComponent(cityName)}/?token=${apiToken}`
    console.log(`WAQI feed URL: ${url.replace(apiToken, '[API_TOKEN]')}`)
    
    const response = await fetch(url)
    console.log(`WAQI API response status: ${response.status}`)
    
    if (!response.ok) {
      const errorText = await response.text()
      console.log(`WAQI API error: ${response.status} ${response.statusText}`)
      console.log(`Error response: ${errorText}`)
      return c.json({ 
        error: `Failed to fetch air quality data: ${response.status} ${response.statusText}`,
        details: errorText 
      }, response.status)
    }

    const data = await response.json()
    console.log('WAQI feed response:', data)

    if (data.status !== 'ok') {
      console.log('WAQI API returned error status:', data.status, data.data)
      return c.json({ error: data.data || 'Failed to get air quality data' }, 400)
    }

    return c.json(data.data)

  } catch (error) {
    console.log('Error in city air quality endpoint:', error)
    return c.json({ error: 'Internal server error', details: error.message }, 500)
  }
})

// Get air quality data by coordinates
app.get('/make-server-d4b9f178/geo/:lat/:lon', async (c) => {
  try {
    const lat = c.req.param('lat')
    const lon = c.req.param('lon')
    const apiToken = Deno.env.get('WAQI_API_TOKEN')

    console.log(`Air quality request for coordinates: ${lat}, ${lon}`)

    if (!apiToken) {
      console.log('Error: WAQI API token not found')
      return c.json({ error: 'API token not configured' }, 500)
    }

    const url = `https://api.waqi.info/feed/geo:${lat};${lon}/?token=${apiToken}`
    console.log(`WAQI geo URL: ${url.replace(apiToken, '[API_TOKEN]')}`)
    
    const response = await fetch(url)
    console.log(`WAQI API response status: ${response.status}`)
    
    if (!response.ok) {
      const errorText = await response.text()
      console.log(`WAQI API error: ${response.status} ${response.statusText}`)
      console.log(`Error response: ${errorText}`)
      return c.json({ 
        error: `Failed to fetch air quality data: ${response.status} ${response.statusText}`,
        details: errorText 
      }, response.status)
    }

    const data = await response.json()
    console.log('WAQI geo response:', data)

    if (data.status !== 'ok') {
      console.log('WAQI API returned error status:', data.status, data.data)
      return c.json({ error: data.data || 'Failed to get air quality data' }, 400)
    }

    return c.json(data.data)

  } catch (error) {
    console.log('Error in geo air quality endpoint:', error)
    return c.json({ error: 'Internal server error', details: error.message }, 500)
  }
})

// Save bookmark
app.post('/make-server-d4b9f178/bookmarks', async (c) => {
  try {
    const body = await c.req.json()
    const { cityName, country, lat, lon, uid } = body
    
    if (!cityName || !lat || !lon) {
      return c.json({ error: 'Missing required fields' }, 400)
    }
    
    const bookmarkId = `bookmark_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const bookmark = {
      id: bookmarkId,
      cityName,
      country,
      lat,
      lon,
      uid: uid || null, // WAQI station ID if available
      createdAt: new Date().toISOString()
    }
    
    await kv.set(bookmarkId, bookmark)
    return c.json({ success: true, bookmark })
  } catch (error) {
    console.log(`Bookmark save error: ${error}`)
    return c.json({ error: 'Internal server error during bookmark save' }, 500)
  }
})

// Get all bookmarks
app.get('/make-server-d4b9f178/bookmarks', async (c) => {
  try {
    const bookmarks = await kv.getByPrefix('bookmark_')
    return c.json({ bookmarks })
  } catch (error) {
    console.log(`Bookmarks fetch error: ${error}`)
    return c.json({ error: 'Internal server error during bookmarks fetch' }, 500)
  }
})

// Delete bookmark
app.delete('/make-server-d4b9f178/bookmarks/:id', async (c) => {
  try {
    const bookmarkId = c.req.param('id')
    await kv.del(bookmarkId)
    return c.json({ success: true })
  } catch (error) {
    console.log(`Bookmark delete error: ${error}`)
    return c.json({ error: 'Internal server error during bookmark delete' }, 500)
  }
})

Deno.serve(app.fetch)