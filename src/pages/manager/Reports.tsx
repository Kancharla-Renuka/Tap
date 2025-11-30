import { useState, useEffect } from 'react';
import { format, parseISO, startOfMonth, endOfMonth, subMonths } from 'date-fns';
import { Download, FileText, Calendar } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getAllEmployeesAttendance } from '@/data/mockAttendance';
import { AttendanceRecord } from '@/types/attendance';
import { AttendanceStatusBadge } from '@/components/dashboard/AttendanceStatusBadge';
import { useToast } from '@/hooks/use-toast';

const mockEmployees = [
  { id: '1', name: 'John Smith', employeeId: 'EMP001', department: 'Engineering' },
  { id: '3', name: 'Mike Wilson', employeeId: 'EMP002', department: 'Design' },
];

const dateRanges = [
  { label: 'This Month', value: 'this-month' },
  { label: 'Last Month', value: 'last-month' },
  { label: 'Last 3 Months', value: 'last-3-months' },
];

export default function Reports() {
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<string>('all');
  const [dateRange, setDateRange] = useState<string>('this-month');
  const { toast } = useToast();

  useEffect(() => {
    const records = getAllEmployeesAttendance();
    setAttendance(records);
  }, []);

  const getDateRange = () => {
    const now = new Date();
    switch (dateRange) {
      case 'last-month':
        const lastMonth = subMonths(now, 1);
        return { start: startOfMonth(lastMonth), end: endOfMonth(lastMonth) };
      case 'last-3-months':
        return { start: startOfMonth(subMonths(now, 3)), end: endOfMonth(now) };
      default:
        return { start: startOfMonth(now), end: endOfMonth(now) };
    }
  };

  const { start, end } = getDateRange();

  const filteredAttendance = attendance.filter(record => {
    const recordDate = parseISO(record.date);
    const inDateRange = recordDate >= start && recordDate <= end;
    const matchesEmployee = selectedEmployee === 'all' || record.userId === selectedEmployee;
    return inDateRange && matchesEmployee;
  });

  const getEmployeeById = (userId: string) => mockEmployees.find(e => e.id === userId);

  // Calculate summary
  const summary = {
    total: filteredAttendance.length,
    present: filteredAttendance.filter(r => r.status === 'present').length,
    absent: filteredAttendance.filter(r => r.status === 'absent').length,
    late: filteredAttendance.filter(r => r.status === 'late').length,
    halfDay: filteredAttendance.filter(r => r.status === 'half-day').length,
    totalHours: filteredAttendance.reduce((sum, r) => sum + (r.totalHours || 0), 0),
  };

  const handleExport = () => {
    const headers = ['Date', 'Employee', 'Employee ID', 'Department', 'Check In', 'Check Out', 'Hours', 'Status'];
    const rows = filteredAttendance.map(record => {
      const employee = getEmployeeById(record.userId);
      return [
        record.date,
        employee?.name || '',
        employee?.employeeId || '',
        employee?.department || '',
        record.checkInTime || '',
        record.checkOutTime || '',
        record.totalHours?.toString() || '',
        record.status,
      ];
    });

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance-report-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: 'Export Successful',
      description: 'Attendance report has been downloaded.',
    });
  };

  return (
    <DashboardLayout requireRole="manager">
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Reports</h1>
            <p className="text-muted-foreground mt-1">
              Generate and export attendance reports.
            </p>
          </div>
          <Button onClick={handleExport} className="gap-2">
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Report Settings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select date range" />
                </SelectTrigger>
                <SelectContent>
                  {dateRanges.map(range => (
                    <SelectItem key={range.value} value={range.value}>{range.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
                <SelectTrigger>
                  <SelectValue placeholder="Select employee" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Employees</SelectItem>
                  {mockEmployees.map(emp => (
                    <SelectItem key={emp.id} value={emp.id}>{emp.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-6">
              <div className="rounded-lg bg-muted p-4 text-center">
                <p className="text-2xl font-bold">{summary.total}</p>
                <p className="text-sm text-muted-foreground">Total Records</p>
              </div>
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
              <div className="rounded-lg bg-primary/10 p-4 text-center">
                <p className="text-2xl font-bold text-primary">{summary.totalHours.toFixed(1)}h</p>
                <p className="text-sm text-muted-foreground">Total Hours</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Data Table */}
        <Card>
          <CardHeader>
            <CardTitle>Attendance Data</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Employee</TableHead>
                  <TableHead>Employee ID</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Check In</TableHead>
                  <TableHead>Check Out</TableHead>
                  <TableHead>Hours</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAttendance.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                      No records found for the selected criteria
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAttendance.slice(0, 20).map(record => {
                    const employee = getEmployeeById(record.userId);
                    return (
                      <TableRow key={record.id}>
                        <TableCell>{format(parseISO(record.date), 'MMM d, yyyy')}</TableCell>
                        <TableCell className="font-medium">{employee?.name}</TableCell>
                        <TableCell>{employee?.employeeId}</TableCell>
                        <TableCell>{employee?.department}</TableCell>
                        <TableCell>{record.checkInTime || '—'}</TableCell>
                        <TableCell>{record.checkOutTime || '—'}</TableCell>
                        <TableCell>{record.totalHours ? `${record.totalHours}h` : '—'}</TableCell>
                        <TableCell>
                          <AttendanceStatusBadge status={record.status} />
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
