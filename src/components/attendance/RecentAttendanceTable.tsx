import { format, parseISO } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AttendanceRecord } from '@/types/attendance';
import { AttendanceStatusBadge } from '@/components/dashboard/AttendanceStatusBadge';

interface RecentAttendanceTableProps {
  records: AttendanceRecord[];
  showUser?: boolean;
  title?: string;
}

export function RecentAttendanceTable({ records, showUser = false, title = 'Recent Attendance' }: RecentAttendanceTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              {showUser && <TableHead>Employee</TableHead>}
              <TableHead>Check In</TableHead>
              <TableHead>Check Out</TableHead>
              <TableHead>Hours</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {records.length === 0 ? (
              <TableRow>
                <TableCell colSpan={showUser ? 6 : 5} className="text-center text-muted-foreground">
                  No attendance records found
                </TableCell>
              </TableRow>
            ) : (
              records.map(record => (
                <TableRow key={record.id}>
                  <TableCell className="font-medium">
                    {format(parseISO(record.date), 'MMM d, yyyy')}
                  </TableCell>
                  {showUser && <TableCell>{record.userId}</TableCell>}
                  <TableCell>{record.checkInTime || '—'}</TableCell>
                  <TableCell>{record.checkOutTime || '—'}</TableCell>
                  <TableCell>{record.totalHours ? `${record.totalHours}h` : '—'}</TableCell>
                  <TableCell>
                    <AttendanceStatusBadge status={record.status} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
