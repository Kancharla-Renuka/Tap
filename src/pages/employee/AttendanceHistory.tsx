import { useState, useEffect } from 'react';
import { format, parseISO } from 'date-fns';
import { useAuth } from '@/contexts/AuthContext';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { AttendanceCalendar } from '@/components/attendance/AttendanceCalendar';
import { RecentAttendanceTable } from '@/components/attendance/RecentAttendanceTable';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getUserAttendance } from '@/data/mockAttendance';
import { AttendanceRecord } from '@/types/attendance';
import { AttendanceStatusBadge } from '@/components/dashboard/AttendanceStatusBadge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export default function AttendanceHistory() {
  const { user } = useAuth();
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [selectedRecord, setSelectedRecord] = useState<AttendanceRecord | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    if (user) {
      const records = getUserAttendance(user.id);
      setAttendance(records);
    }
  }, [user]);

  const handleDateSelect = (date: Date, record?: AttendanceRecord) => {
    if (record) {
      setSelectedRecord(record);
      setDialogOpen(true);
    }
  };

  // Calculate monthly summary
  const thisMonthRecords = attendance.filter(r => {
    const recordDate = new Date(r.date);
    const now = new Date();
    return recordDate.getMonth() === now.getMonth() && recordDate.getFullYear() === now.getFullYear();
  });

  const summary = {
    present: thisMonthRecords.filter(r => r.status === 'present').length,
    absent: thisMonthRecords.filter(r => r.status === 'absent').length,
    late: thisMonthRecords.filter(r => r.status === 'late').length,
    halfDay: thisMonthRecords.filter(r => r.status === 'half-day').length,
  };

  return (
    <DashboardLayout requireRole="employee">
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Attendance History</h1>
          <p className="text-muted-foreground mt-1">
            View your attendance records and monthly summary.
          </p>
        </div>

        {/* Monthly Summary */}
        <Card>
          <CardHeader>
            <CardTitle>Monthly Summary - {format(new Date(), 'MMMM yyyy')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-lg bg-status-present-bg p-4 text-center">
                <p className="text-2xl font-bold text-status-present">{summary.present}</p>
                <p className="text-sm text-muted-foreground">Present</p>
              </div>
              <div className="rounded-lg bg-status-absent-bg p-4 text-center">
                <p className="text-2xl font-bold text-status-absent">{summary.absent}</p>
                <p className="text-sm text-muted-foreground">Absent</p>
              </div>
              <div className="rounded-lg bg-status-late-bg p-4 text-center">
                <p className="text-2xl font-bold text-status-late">{summary.late}</p>
                <p className="text-sm text-muted-foreground">Late</p>
              </div>
              <div className="rounded-lg bg-status-halfday-bg p-4 text-center">
                <p className="text-2xl font-bold text-status-halfday">{summary.halfDay}</p>
                <p className="text-sm text-muted-foreground">Half Day</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Calendar and Table */}
        <div className="grid gap-6 lg:grid-cols-2">
          <AttendanceCalendar records={attendance} onDateSelect={handleDateSelect} />
          <RecentAttendanceTable records={attendance.slice(0, 10)} title="Recent Records" />
        </div>
      </div>

      {/* Detail Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Attendance Details - {selectedRecord && format(parseISO(selectedRecord.date), 'MMMM d, yyyy')}
            </DialogTitle>
          </DialogHeader>
          {selectedRecord && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Status</span>
                <AttendanceStatusBadge status={selectedRecord.status} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Check In</span>
                <span className="font-medium">{selectedRecord.checkInTime || '—'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Check Out</span>
                <span className="font-medium">{selectedRecord.checkOutTime || '—'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Total Hours</span>
                <span className="font-medium">{selectedRecord.totalHours ? `${selectedRecord.totalHours}h` : '—'}</span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
