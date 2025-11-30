import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { useAuth } from '@/contexts/AuthContext';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getAllEmployeesAttendance } from '@/data/mockAttendance';
import { AttendanceRecord } from '@/types/attendance';
import { AttendanceStatusBadge } from '@/components/dashboard/AttendanceStatusBadge';
import { Users, UserCheck, UserX, Clock, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const mockEmployees = [
  { id: '1', name: 'John Smith', department: 'Engineering' },
  { id: '3', name: 'Mike Wilson', department: 'Design' },
];

export default function ManagerDashboard() {
  const { user } = useAuth();
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);

  useEffect(() => {
    const records = getAllEmployeesAttendance();
    setAttendance(records);
  }, []);

  const today = format(new Date(), 'yyyy-MM-dd');
  const todayRecords = attendance.filter(r => r.date === today);
  
  const presentToday = todayRecords.filter(r => r.status === 'present' || r.status === 'late').length;
  const absentToday = mockEmployees.length - presentToday;
  const lateToday = todayRecords.filter(r => r.status === 'late').length;

  // Weekly trend data
  const weeklyData = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    const dateStr = format(date, 'yyyy-MM-dd');
    const dayRecords = attendance.filter(r => r.date === dateStr);
    return {
      day: format(date, 'EEE'),
      present: dayRecords.filter(r => r.status === 'present').length,
      late: dayRecords.filter(r => r.status === 'late').length,
      absent: mockEmployees.length - dayRecords.filter(r => r.status !== 'absent').length,
    };
  });

  // Department data
  const departmentData = [
    { name: 'Engineering', value: 60, color: 'hsl(217, 91%, 50%)' },
    { name: 'Design', value: 25, color: 'hsl(142, 76%, 36%)' },
    { name: 'Marketing', value: 15, color: 'hsl(38, 92%, 50%)' },
  ];

  // Absent employees today
  const absentEmployees = mockEmployees.filter(emp => {
    const record = todayRecords.find(r => r.userId === emp.id);
    return !record || record.status === 'absent';
  });

  return (
    <DashboardLayout requireRole="manager">
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Manager Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Welcome back, {user?.name}! Here's your team's attendance overview.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            title="Total Employees"
            value={mockEmployees.length}
            subtitle="In your team"
            icon={<Users className="h-5 w-5" />}
          />
          <StatsCard
            title="Present Today"
            value={presentToday}
            subtitle={`${Math.round((presentToday / mockEmployees.length) * 100)}% attendance`}
            icon={<UserCheck className="h-5 w-5" />}
            variant="success"
          />
          <StatsCard
            title="Absent Today"
            value={absentToday}
            subtitle="Not checked in"
            icon={<UserX className="h-5 w-5" />}
            variant="danger"
          />
          <StatsCard
            title="Late Today"
            value={lateToday}
            subtitle="Arrived after 10:00"
            icon={<Clock className="h-5 w-5" />}
            variant="warning"
          />
        </div>

        {/* Charts */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Weekly Trend */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Weekly Attendance Trend
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="day" className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }} 
                    />
                    <Bar dataKey="present" fill="hsl(142, 76%, 36%)" name="Present" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="late" fill="hsl(38, 92%, 50%)" name="Late" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Department Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Department-wise Attendance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={departmentData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}%`}
                    >
                      {departmentData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Absent Employees */}
        <Card>
          <CardHeader>
            <CardTitle>Absent Employees Today</CardTitle>
          </CardHeader>
          <CardContent>
            {absentEmployees.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">All employees are present today!</p>
            ) : (
              <div className="space-y-3">
                {absentEmployees.map(emp => (
                  <div key={emp.id} className="flex items-center justify-between rounded-lg border p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted font-medium">
                        {emp.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <p className="font-medium">{emp.name}</p>
                        <p className="text-sm text-muted-foreground">{emp.department}</p>
                      </div>
                    </div>
                    <AttendanceStatusBadge status="absent" />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
