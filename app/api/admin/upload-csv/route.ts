import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import Papa from 'papaparse'

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return cookieStore.get(name)?.value
          },
        },
      }
    )

    // Check if user is authenticated and is admin
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if user is admin
    if (user.email !== 'mark@markxquadros.com') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
    }

    const formData = await request.formData()
    const file = formData.get('file') as File
    const uploadType = formData.get('type') as string // 'breaks' or 'skillup'

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    if (!uploadType || !['breaks', 'skillup'].includes(uploadType)) {
      return NextResponse.json({ error: 'Invalid upload type' }, { status: 400 })
    }

    // Read file content
    const fileContent = await file.text()
    
    // Parse CSV with proper header handling
    const parseResult = Papa.parse(fileContent, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header: string) => {
        // Keep original header names but clean them
        return header.trim()
      }
    })

    if (parseResult.errors.length > 0) {
      console.error('CSV parsing errors:', parseResult.errors)
      return NextResponse.json({ 
        error: 'CSV parsing failed', 
        details: parseResult.errors 
      }, { status: 400 })
    }

    console.log('Parsed CSV data:', parseResult.data.slice(0, 2)) // Log first 2 rows for debugging

    // Log upload attempt
    const { data: uploadLog, error: logError } = await supabase
      .from('upload_logs')
      .insert({
        file_name: file.name,
        uploaded_by: user.id,
        status: 'pending'
      })
      .select()
      .single()

    if (logError) {
      console.error('Failed to create upload log:', logError)
    }

    let insertedCount = 0
    let errors: any[] = []
    let processedData = {
      pillars: 0,
      subPillars: 0,
      breaks: 0,
      levels: 0
    }

    try {
      const csvData = parseResult.data as any[]
      
      // Step 1: Extract and create unique skillup pillars
      const uniquePillars = new Map()
      const uniqueSubPillars = new Map()
      
      csvData.forEach((row: any, index: number) => {
        const pillarName = row['skill_up_pillar']?.trim()
        const subPillarName = row['sub_pillar']?.trim()
        
        if (pillarName && !uniquePillars.has(pillarName)) {
          uniquePillars.set(pillarName, {
            title: pillarName,
            description: `${pillarName} skill development pillar`
          })
        }
        
        if (subPillarName && pillarName && !uniqueSubPillars.has(subPillarName)) {
          uniqueSubPillars.set(subPillarName, {
            title: subPillarName,
            description: `${subPillarName} sub-pillar under ${pillarName}`,
            pillar_title: pillarName
          })
        }
      })

      console.log(`Found ${uniquePillars.size} unique pillars and ${uniqueSubPillars.size} unique sub-pillars`)

      // Step 2: Insert skillup pillars
      let pillarMap = new Map()
      if (uniquePillars.size > 0) {
        const { data: existingPillars } = await supabase
          .from('skillup_pillars')
          .select('id, title')

        // Create map of existing pillars
        existingPillars?.forEach(pillar => {
          pillarMap.set(pillar.title, pillar.id)
        })

        // Insert only new pillars
        const newPillars = Array.from(uniquePillars.values()).filter(
          pillar => !pillarMap.has(pillar.title)
        )

        if (newPillars.length > 0) {
          const { data: insertedPillars, error: pillarError } = await supabase
            .from('skillup_pillars')
            .insert(newPillars)
            .select('id, title')

          if (pillarError) {
            console.error('Pillar insertion error:', pillarError)
            errors.push({ type: 'pillars', error: pillarError.message })
          } else {
            insertedPillars?.forEach(pillar => {
              pillarMap.set(pillar.title, pillar.id)
            })
            processedData.pillars = insertedPillars?.length || 0
          }
        }
      }

      // Step 3: Insert skillup sub-pillars
      let subPillarMap = new Map()
      if (uniqueSubPillars.size > 0) {
        const { data: existingSubPillars } = await supabase
          .from('skillup_sub_pillars')
          .select('id, title')

        // Create map of existing sub-pillars
        existingSubPillars?.forEach(subPillar => {
          subPillarMap.set(subPillar.title, subPillar.id)
        })

        // Prepare sub-pillars with pillar references
        const newSubPillars = Array.from(uniqueSubPillars.values())
          .filter(subPillar => !subPillarMap.has(subPillar.title))
          .map(subPillar => ({
            title: subPillar.title,
            description: subPillar.description,
            pillar_id: pillarMap.get(subPillar.pillar_title)
          }))
          .filter(subPillar => subPillar.pillar_id) // Only include if pillar exists

        if (newSubPillars.length > 0) {
          const { data: insertedSubPillars, error: subPillarError } = await supabase
            .from('skillup_sub_pillars')
            .insert(newSubPillars)
            .select('id, title')

          if (subPillarError) {
            console.error('Sub-pillar insertion error:', subPillarError)
            errors.push({ type: 'sub_pillars', error: subPillarError.message })
          } else {
            insertedSubPillars?.forEach(subPillar => {
              subPillarMap.set(subPillar.title, subPillar.id)
            })
            processedData.subPillars = insertedSubPillars?.length || 0
          }
        }
      }

      // Step 4: Process and insert breaks
      const breaksToInsert = csvData
        .filter((row: any) => row['break_name']?.trim()) // Only rows with break names
        .map((row: any) => {
          // Parse duration from text like "5 Minutes: Short pause" to just the number
          let durationMinutes = 5 // default
          const durationText = row['duration']?.toString() || ''
          const durationMatch = durationText.match(/(\d+)\s*Minutes?/i)
          if (durationMatch) {
            durationMinutes = parseInt(durationMatch[1])
          } else if (durationText.includes('1 Minute')) {
            durationMinutes = 1
          } else if (durationText.includes('2 Minutes')) {
            durationMinutes = 2
          } else if (durationText.includes('10 Minutes')) {
            durationMinutes = 10
          }

          // Map break type from category
          let breakType = 'Mindfulness' // default
          const category = row['Category']?.toString() || ''
          if (category.includes('evening') || category.includes('Morning') || category.includes('Afternoon')) {
            breakType = 'Mindfulness'
          } else {
            breakType = 'Mindfulness' // Keep as default for now
          }

          return {
            title: row['break_name']?.trim(),
            duration: durationMinutes,
            description: row['description']?.trim() || '',
            short_description: row['Script']?.trim() || '',
            category: row['Category']?.trim(),
            zone: row['zone']?.trim(),
            mental_state: row['mental_state']?.trim(),
            environment: row['environment']?.trim(),
            energy_goal: row['energy_goal']?.trim(),
            sensory_preference: row['sensory_preference']?.trim(),
            tags: row['tags'] ? row['tags'].split(',').map((tag: string) => tag.trim()) : [],
            skillup_sub_pillar_id: subPillarMap.get(row['sub_pillar']?.trim()) || null,
            level: row['skill_up_level']?.trim() || 'Foundation',
            break_type: breakType,
            audio_url: null, // Not in CSV
            video_url: row['videoUrl']?.trim() || null,
            waveform_url: null, // Not in CSV
            recorded_by: row['Recording']?.trim(),
            script: row['Script']?.trim(),
            mascot_image: row['mascotUrl']?.trim(),
            skillup_eligible: true, // Since all rows have skillup data
            // New columns from CSV
            status: row['Status']?.trim(),
            recording: row['Recording']?.trim(),
            beatrice_edit: row['Beatrice edit']?.trim(),
            new_script: row['New script']?.trim(),
            is_public: row['is_public'] === 'Yes' || row['is_public'] === 'true',
            admin_created: row['admin_created'] === 'checked' || row['admin_created'] === 'Yes',
            video_source: row['videoSource']?.trim(),
            media_type: row['videoUrl'] ? 'video' : 'audio',
            media_uri: row['videoUrl']?.trim() || null
          }
        })

      console.log(`Prepared ${breaksToInsert.length} breaks for insertion`)

      // Insert breaks in batches
      if (breaksToInsert.length > 0) {
        const batchSize = 50
        for (let i = 0; i < breaksToInsert.length; i += batchSize) {
          const batch = breaksToInsert.slice(i, i + batchSize)
          
          const { data: insertedBreaks, error: breaksError } = await supabase
            .from('breaks')
            .insert(batch)
            .select('id')

          if (breaksError) {
            console.error(`Breaks insertion error (batch ${Math.floor(i/batchSize) + 1}):`, breaksError)
            errors.push({ 
              batch: Math.floor(i/batchSize) + 1, 
              error: breaksError.message,
              details: breaksError.details 
            })
          } else {
            processedData.breaks += insertedBreaks?.length || 0
          }
        }
      }

      insertedCount = processedData.pillars + processedData.subPillars + processedData.breaks

      // Update upload log
      if (uploadLog) {
        await supabase
          .from('upload_logs')
          .update({
            status: errors.length > 0 ? 'failed' : 'completed',
            log_details: JSON.stringify({
              inserted_count: insertedCount,
              processed_data: processedData,
              errors: errors
            })
          })
          .eq('id', uploadLog.id)
      }

      // Log admin action
      await supabase
        .from('admin_actions_log')
        .insert({
          admin_id: user.id,
          action_type: 'csv_upload',
          target_table: uploadType,
          details: JSON.stringify({
            file_name: file.name,
            processed_data: processedData,
            total_inserted: insertedCount,
            errors_count: errors.length
          })
        })

      return NextResponse.json({
        success: true,
        message: `Successfully processed CSV data`,
        processed_data: processedData,
        total_inserted: insertedCount,
        errors: errors
      })

    } catch (processingError) {
      console.error('Processing error:', processingError)
      
      // Update upload log with error
      if (uploadLog) {
        await supabase
          .from('upload_logs')
          .update({
            status: 'failed',
            log_details: JSON.stringify({
              error: processingError instanceof Error ? processingError.message : 'Unknown error',
              stack: processingError instanceof Error ? processingError.stack : undefined
            })
          })
          .eq('id', uploadLog.id)
      }

      return NextResponse.json({
        error: 'Failed to process CSV data',
        details: processingError instanceof Error ? processingError.message : 'Unknown error'
      }, { status: 500 })
    }

  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json({
      error: 'Upload failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
} 