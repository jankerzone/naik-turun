import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const monitor = await db.monitor.findUnique({
      where: { id: params.id },
      include: {
        checks: {
          orderBy: { timestamp: "desc" },
          take: 10000
        },
        incidents: {
          orderBy: { startTime: "desc" },
          take: 100
        }
      }
    })

    if (!monitor || monitor.userId !== session.user.id) {
      return NextResponse.json(
        { error: "Monitor not found" },
        { status: 404 }
      )
    }

    return NextResponse.json(monitor)
  } catch (error) {
    console.error("Error fetching monitor detail:", error)
    return NextResponse.json(
      { error: "Failed to fetch monitor detail" },
      { status: 500 }
    )
  }
}
