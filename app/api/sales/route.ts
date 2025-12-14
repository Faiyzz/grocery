import { NextResponse } from 'next/server'
import { createSale } from '@/lib/actions/sales'

export async function POST(request: Request) {
  try {
    const data = await request.json()
    const result = await createSale(data)

    if ('error' in result) {
      return NextResponse.json({ error: result.error }, { status: 400 })
    }

    return NextResponse.json(result.data)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
