import { useState, useEffect } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isWeekend, isSameDay } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getAllEmployeesAttendance } from '@/data/mockAttendance';
import { AttendanceRecord } from '@/types/attendance';
import { cn } from '@/lib/utils';

const mockEmployees = [
  { id: '1', name: 'John Smith', department: 'Engineering' },
  { id: '3', name: 'Mike Wilson', department: 'Design' },
];

export default function TeamCalendar() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);

  useEffect(() => {
    const records = getAllEmployeesAttendance();
    setAttendance(records);
  }, []);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const getStatusForDay = (employeeId: string, date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    const record = attendance.find(r => r.userId === employeeId && r.date === dateStr);
    return record?.status || null;
  };

  const statusColors = {
    present: 'bg-status-present',
    absent: 'bg-status-absent',
    late: 'bg-status-late',
    'half-day': 'bg-status-halfday',
  };

  return (
    <DashboardLayout requireRole="manager">
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Team Calendar</h1>
          <p className="text-muted-foreground mt-1">
            View your team's attendance in a calendar format.
          </p>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-status-present" />
            <span className="text-sm">Present</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-status-absent" />
            <span className="text-sm">Absent</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-status-late" />
            <span className="text-sm">Late</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-status-halfday" />
            <span className="text-sm">Half Day</span>
          </div>
        </div>

        {/* Calendar */}
        <Card>
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle>Team Attendance</CardTitle>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() - 1))}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="min-w-[140px] text-center font-medium">
                  {format(currentMonth, 'MMMM yyyy')}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + 1))}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="sticky left-0 z-10 bg-card border-b p-3 text-left font-medium">Employee</th>
                    {days.map(day => (
                      <th
                        key={day.toISOString()}
                        className={cn(
                          'border-b p-2 text-center text-xs font-medium min-w-[40px]',
                          isWeekend(day) && 'bg-muted/50',
                          isSameDay(day, new Date()) && 'bg-primary/10'
                        )}
                      >
                        <div>{format(day, 'd')}</div>
                        <div className="text-muted-foreground">{format(day, 'EEE')}</div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {mockEmployees.map(employee => (
                    <tr key={employee.id}>
                      <td className="sticky left-0 z-10 bg-card border-b p-3 font-medium">
                        <div>{employee.name}</div>
                        <div className="text-xs text-muted-foreground">{employee.department}</div>
                      </td>
                      {days.map(day => {
                        const status = getStatusForDay(employee.id, day);
                        const isWeekendDay = isWeekend(day);
                        return (
                          <td
                            key={day.toISOString()}
                            className={cn(
                              'border-b p-2 text-center',
                              isWeekendDay && 'bg-muted/50'
                            )}
                          >
                            {!isWeekendDay && status && (
                              <div className={cn(
                                'mx-auto h-6 w-6 rounded-full',
                                statusColors[status]
                              )} />
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
