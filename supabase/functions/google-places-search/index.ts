
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { query } = await req.json()
    
    if (!query) {
      return new Response(
        JSON.stringify({ error: 'Query parameter is required' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    const GOOGLE_PLACES_API_KEY = Deno.env.get('GOOGLE_PLACES_API_KEY')
    if (!GOOGLE_PLACES_API_KEY) {
      return new Response(
        JSON.stringify({ error: 'Google Places API key is not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Search for places using Text Search API
    const searchResponse = await fetch(
      `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(query + ' restaurant South Africa')}&key=${GOOGLE_PLACES_API_KEY}`
    )

    if (!searchResponse.ok) {
      throw new Error('Failed to search places')
    }

    const searchData = await searchResponse.json()
    
    if (searchData.status !== 'OK' && searchData.status !== 'ZERO_RESULTS') {
      throw new Error(`Places API error: ${searchData.status}`)
    }

    const places = searchData.results || []
    const placeResults = []

    // Get detailed information for each place (limit to 5)
    for (const place of places.slice(0, 5)) {
      try {
        const detailsResponse = await fetch(
        `https://maps.googleapis.com/maps/api/place/details/json?place_id=${place.place_id}&fields=name,formatted_address,formatted_phone_number,international_phone_number,website,rating,user_ratings_total,reviews,price_level,opening_hours,address_components,photos,geometry&key=${GOOGLE_PLACES_API_KEY}`
        )

        if (detailsResponse.ok) {
          const detailsData = await detailsResponse.json()
          const details = detailsData.result

          if (details) {
            // Parse address components
            const addressComponents = details.address_components || []
            let city = ''
            let province = ''
            let postal_code = ''

            addressComponents.forEach((component: any) => {
              if (component.types.includes('locality')) {
                city = component.long_name
              } else if (component.types.includes('administrative_area_level_1')) {
                province = component.long_name
              } else if (component.types.includes('postal_code')) {
                postal_code = component.long_name
              }
            })

            // If no city found, try sublocality
            if (!city) {
              addressComponents.forEach((component: any) => {
                if (component.types.includes('sublocality')) {
                  city = component.long_name
                }
              })
            }

            // Get first photo URL if available
            let photoUrl = ''
            if (details.photos && details.photos.length > 0) {
              const photoReference = details.photos[0].photo_reference
              photoUrl = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photo_reference=${photoReference}&key=${GOOGLE_PLACES_API_KEY}`
            }

            const placeResult = {
              name: details.name || place.name,
              address: details.formatted_address || place.formatted_address || '',
              city: city || 'Unknown',
              province: province || 'Unknown',
              postal_code: postal_code || '',
              phone: details.formatted_phone_number || details.international_phone_number,
              website: details.website,
              rating: details.rating,
              user_ratings_total: details.user_ratings_total,
              price_level: details.price_level,
              reviews: details.reviews || [],
              opening_hours: details.opening_hours?.weekday_text,
              place_id: place.place_id,
              photo_url: photoUrl,
              latitude: details.geometry?.location?.lat,
              longitude: details.geometry?.location?.lng
            }

            placeResults.push(placeResult)
          }
        }
      } catch (error) {
        console.error('Error fetching place details:', error)
        // Add basic info even if details fail
        placeResults.push({
          name: place.name,
          address: place.formatted_address || '',
          city: 'Unknown',
          province: 'Unknown',
          postal_code: '',
          rating: place.rating,
          place_id: place.place_id
        })
      }
    }

    return new Response(
      JSON.stringify({ results: placeResults }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Error in google-places-search function:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})
