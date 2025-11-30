import { useState, useEffect } from 'react';
import { format, parseISO } from 'date-fns';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getAllEmployeesAttendance } from '@/data/mockAttendance';
import { AttendanceRecord, AttendanceStatus } from '@/types/attendance';
import { AttendanceStatusBadge } from '@/components/dashboard/AttendanceStatusBadge';
import { Search, Filter } from 'lucide-react';

const mockEmployees = [
  { id: '1', name: 'John Smith', employeeId: 'EMP001', department: 'Engineering' },
  { id: '3', name: 'Mike Wilson', employeeId: 'EMP002', department: 'Design' },
];

export default function AllAttendance() {
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<AttendanceStatus | 'all'>('all');
  const [employeeFilter, setEmployeeFilter] = useState<string>('all');

  useEffect(() => {
    const records = getAllEmployeesAttendance();
    setAttendance(records);
  }, []);

  const getEmployeeById = (userId: string) => {
    return mockEmployees.find(e => e.id === userId);
  };

  const filteredAttendance = attendance.filter(record => {
    const employee = getEmployeeById(record.userId);
    if (!employee) return false;

    const matchesSearch = employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         employee.employeeId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || record.status === statusFilter;
    const matchesEmployee = employeeFilter === 'all' || record.userId === employeeFilter;

    return matchesSearch && matchesStatus && matchesEmployee;
  });

  return (
    <DashboardLayout requireRole="manager">
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">All Employees Attendance</h1>
          <p className="text-muted-foreground mt-1">
            View and filter attendance records for all team members.
          </p>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search by name or ID..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Select value={employeeFilter} onValueChange={setEmployeeFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Employees" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Employees</SelectItem>
                  {mockEmployees.map(emp => (
                    <SelectItem key={emp.id} value={emp.id}>{emp.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as AttendanceStatus | 'all')}>
                <SelectTrigger>
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="present">Present</SelectItem>
                  <SelectItem value="absent">Absent</SelectItem>
                  <SelectItem value="late">Late</SelectItem>
                  <SelectItem value="half-day">Half Day</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Attendance Table */}
        <Card>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Employee ID</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Date</TableHead>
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
                      No attendance records found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAttendance.slice(0, 20).map(record => {
                    const employee = getEmployeeById(record.userId);
                    return (
                      <TableRow key={record.id}>
                        <TableCell className="font-medium">{employee?.name}</TableCell>
                        <TableCell>{employee?.employeeId}</TableCell>
                        <TableCell>{employee?.department}</TableCell>
                        <TableCell>{format(parseISO(record.date), 'MMM d, yyyy')}</TableCell>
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
