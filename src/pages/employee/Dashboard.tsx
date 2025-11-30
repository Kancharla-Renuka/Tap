import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { useAuth } from '@/contexts/AuthContext';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { CheckInOutCard } from '@/components/attendance/CheckInOutCard';
import { RecentAttendanceTable } from '@/components/attendance/RecentAttendanceTable';
import { getUserAttendance } from '@/data/mockAttendance';
import { AttendanceRecord } from '@/types/attendance';
import { CalendarDays, Clock, TrendingUp, AlertCircle } from 'lucide-react';

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [todayRecord, setTodayRecord] = useState<AttendanceRecord | null>(null);

  useEffect(() => {
    if (user) {
      const records = getUserAttendance(user.id);
      setAttendance(records);
      
      const today = format(new Date(), 'yyyy-MM-dd');
      const todayRec = records.find(r => r.date === today);
      setTodayRecord(todayRec || null);
    }
  }, [user]);

  // Calculate stats
  const thisMonthRecords = attendance.filter(r => {
    const recordDate = new Date(r.date);
    const now = new Date();
    return recordDate.getMonth() === now.getMonth() && recordDate.getFullYear() === now.getFullYear();
  });

  const presentDays = thisMonthRecords.filter(r => r.status === 'present').length;
  const absentDays = thisMonthRecords.filter(r => r.status === 'absent').length;
  const lateDays = thisMonthRecords.filter(r => r.status === 'late').length;
  const totalHours = thisMonthRecords.reduce((sum, r) => sum + (r.totalHours || 0), 0);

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
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Welcome back, {user?.name}! Here's your attendance overview.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            title="Present Days"
            value={presentDays}
            subtitle="This month"
            icon={<CalendarDays className="h-5 w-5" />}
            variant="success"
          />
          <StatsCard
            title="Absent Days"
            value={absentDays}
            subtitle="This month"
            icon={<AlertCircle className="h-5 w-5" />}
            variant="danger"
          />
          <StatsCard
            title="Late Arrivals"
            value={lateDays}
            subtitle="This month"
            icon={<Clock className="h-5 w-5" />}
            variant="warning"
          />
          <StatsCard
            title="Total Hours"
            value={`${totalHours.toFixed(1)}h`}
            subtitle="This month"
            icon={<TrendingUp className="h-5 w-5" />}
          />
        </div>

        {/* Main Content */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Check In/Out Card */}
          <div className="lg:col-span-1">
            <CheckInOutCard
              checkInTime={todayRecord?.checkInTime || null}
              checkOutTime={todayRecord?.checkOutTime || null}
              onCheckIn={handleCheckIn}
              onCheckOut={handleCheckOut}
            />
          </div>

          {/* Recent Attendance */}
          <div className="lg:col-span-2">
            <RecentAttendanceTable
              records={attendance.slice(0, 7)}
              title="Last 7 Days"
            />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
