import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { useAuth } from '@/contexts/AuthContext';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { CheckInOutCard } from '@/components/attendance/CheckInOutCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getUserAttendance } from '@/data/mockAttendance';
import { AttendanceRecord } from '@/types/attendance';
import { AttendanceStatusBadge } from '@/components/dashboard/AttendanceStatusBadge';
import { MapPin, Monitor } from 'lucide-react';

export default function MarkAttendance() {
  const { user } = useAuth();
  const [todayRecord, setTodayRecord] = useState<AttendanceRecord | null>(null);

  useEffect(() => {
    if (user) {
      const records = getUserAttendance(user.id);
      const today = format(new Date(), 'yyyy-MM-dd');
      const todayRec = records.find(r => r.date === today);
      setTodayRecord(todayRec || null);
    }
  }, [user]);

  const handleCheckIn = () => {
    const now = new Date();
    const newRecord: AttendanceRecord = {
      id: `${user?.id}-${format(now, 'yyyy-MM-dd')}`,
      userId: user?.id || '',
      date: format(now, 'yyyy-MM-dd'),
      checkInTime: format(now, 'HH:mm'),
      checkOutTime: null,
      status: now.getHours() >= 10 ? 'late' : 'present',
      totalHours: null,
      createdAt: now,
    };
    setTodayRecord(newRecord);
  };

  const handleCheckOut = () => {
    if (todayRecord) {
      const now = new Date();
      const checkOutTime = format(now, 'HH:mm');
      const [inH, inM] = todayRecord.checkInTime!.split(':').map(Number);
      const [outH, outM] = checkOutTime.split(':').map(Number);
      const totalHours = Math.round(((outH * 60 + outM) - (inH * 60 + inM)) / 60 * 10) / 10;
      
      setTodayRecord({
        ...todayRecord,
        checkOutTime,
        totalHours,
        status: totalHours < 5 ? 'half-day' : todayRecord.status,
      });
    }
  };

  return (
    <DashboardLayout requireRole="employee">
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Mark Attendance</h1>
          <p className="text-muted-foreground mt-1">
            Check in when you arrive and check out when you leave.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Check In/Out Card */}
          <CheckInOutCard
            checkInTime={todayRecord?.checkInTime || null}
            checkOutTime={todayRecord?.checkOutTime || null}
            onCheckIn={handleCheckIn}
            onCheckOut={handleCheckOut}
          />

          {/* Info Cards */}
          <div className="space-y-6">
            {/* Today's Status */}
            {todayRecord && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Today's Status</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Status</span>
                    <AttendanceStatusBadge status={todayRecord.status} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Check In Time</span>
                    <span className="font-medium">{todayRecord.checkInTime || '—'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Check Out Time</span>
                    <span className="font-medium">{todayRecord.checkOutTime || '—'}</span>
                  </div>
                  {todayRecord.totalHours && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Total Hours</span>
                      <span className="font-medium">{todayRecord.totalHours}h</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Location Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Attendance Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <Monitor className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">Remote Check-in</p>
                    <p className="text-sm text-muted-foreground">Via web application</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <MapPin className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">Location</p>
                    <p className="text-sm text-muted-foreground">Office / Remote</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
