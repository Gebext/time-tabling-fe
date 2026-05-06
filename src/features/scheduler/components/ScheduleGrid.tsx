import React from 'react'
import { Card, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'

interface Slot {
  slot_id: number
  hari: string
  jam_mulai: string
  jam_selesai: string
  mapel_nama: string
  guru_nama: string
}

interface ScheduleKelas {
  kelas_id: number
  kelas_nama: string
  jadwal: Slot[]
}

interface ScheduleGridProps {
  data: ScheduleKelas
}

export const ScheduleGrid: React.FC<ScheduleGridProps> = ({ data }) => {
  const hariList = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat']
  
  // Group slots by day
  const groupedByDay = hariList.reduce((acc, hari) => {
    acc[hari] = (data.jadwal || []).filter(s => s.hari === hari)
    return acc
  }, {} as Record<string, Slot[]>)

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {hariList.map(hari => (
          <div key={hari} className="space-y-3">
            <div className="flex items-center justify-center p-2 rounded-md bg-muted/50 border border-border">
              <span className="text-xs font-bold tracking-widest uppercase text-muted-foreground">{hari}</span>
            </div>
            
            <div className="space-y-3">
              {groupedByDay[hari].length > 0 ? (
                groupedByDay[hari].map((slot, idx) => (
                  <Card key={idx} className="group transition-all hover:border-primary/50 hover:shadow-sm">
                    <CardContent className="p-3 space-y-2">
                      <div className="flex items-center justify-between">
                         <span className="text-[10px] font-bold text-muted-foreground tabular-nums">
                            {slot.jam_mulai} - {slot.jam_selesai}
                         </span>
                         <Badge variant="secondary" className="px-1 py-0 h-4 text-[9px] font-bold">
                            {idx + 1}
                         </Badge>
                      </div>
                      <div className="space-y-0.5">
                        <div className="text-sm font-bold leading-tight group-hover:text-primary transition-colors">
                            {slot.mapel_nama}
                        </div>
                        <div className="text-[10px] text-muted-foreground font-medium flex items-center gap-1">
                            <div className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                            {slot.guru_nama}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="h-24 flex items-center justify-center rounded-lg border border-dashed border-border/50 bg-muted/10">
                   <span className="text-[10px] font-medium text-muted-foreground/40 uppercase tracking-tighter">No Scheduled Class</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

