import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseKey)

    console.log('Fetching current instruments...')
    
    // Obtener todos los instrumentos
    const { data: instruments, error: fetchError } = await supabase
      .from('financial_instruments')
      .select('*')

    if (fetchError) {
      console.error('Error fetching instruments:', fetchError)
      throw fetchError
    }

    console.log(`Found ${instruments?.length} instruments to update`)

    // Actualizar cada instrumento con variación realista
    const updates = instruments?.map(instrument => {
      // Variación aleatoria entre -2% y +2%
      const variation = (Math.random() - 0.5) * 0.04
      const currentPrice = parseFloat(instrument.current_price)
      const newPrice = currentPrice * (1 + variation)
      
      return {
        id: instrument.id,
        current_price: newPrice.toFixed(2),
        last_updated: new Date().toISOString()
      }
    })

    console.log('Updating prices...')

    // Actualizar precios en batch
    for (const update of updates || []) {
      const { error: updateError } = await supabase
        .from('financial_instruments')
        .update({
          current_price: update.current_price,
          last_updated: update.last_updated
        })
        .eq('id', update.id)

      if (updateError) {
        console.error(`Error updating ${update.id}:`, updateError)
      }
    }

    console.log('Prices updated successfully')

    // Guardar snapshot del portafolio después de actualizar precios
    console.log('Saving portfolio snapshots...')
    const { error: snapshotError } = await supabase.rpc('save_portfolio_snapshot')
    
    if (snapshotError) {
      console.error('Error saving portfolio snapshots:', snapshotError)
    } else {
      console.log('Portfolio snapshots saved successfully')
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        updated: updates?.length || 0,
        message: 'Prices updated and portfolio snapshots saved successfully' 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    )
  } catch (error) {
    console.error('Error in update-prices function:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    )
  }
})
