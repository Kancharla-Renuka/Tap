import { AttendanceRecord, AttendanceStatus } from '@/types/attendance';
import { format, subDays, setHours, setMinutes } from 'date-fns';

const statuses: AttendanceStatus[] = ['present', 'absent', 'late', 'half-day'];

function getRandomStatus(): AttendanceStatus {
  const rand = Math.random();
  if (rand < 0.7) return 'present';
  if (rand < 0.85) return 'late';
  if (rand < 0.95) return 'half-day';
  return 'absent';
}

function generateCheckInTime(status: AttendanceStatus): string | null {
  if (status === 'absent') return null;
  const baseHour = status === 'late' ? 10 : 9;
  const minutes = Math.floor(Math.random() * 30);
  return `${String(baseHour).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

function generateCheckOutTime(status: AttendanceStatus): string | null {
  if (status === 'absent') return null;
  if (status === 'half-day') {
    const hour = 13 + Math.floor(Math.random() * 2);
    const minutes = Math.floor(Math.random() * 60);
    return `${String(hour).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
  }
  const hour = 17 + Math.floor(Math.random() * 3);
  const minutes = Math.floor(Math.random() * 60);
  return `${String(hour).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

function calculateHours(checkIn: string | null, checkOut: string | null): number | null {
  if (!checkIn || !checkOut) return null;
  const [inHour, inMin] = checkIn.split(':').map(Number);
  const [outHour, outMin] = checkOut.split(':').map(Number);
  return Math.round(((outHour * 60 + outMin) - (inHour * 60 + inMin)) / 60 * 10) / 10;
}

export function generateMockAttendance(userId: string, days: number = 30): AttendanceRecord[] {
  const records: AttendanceRecord[] = [];
  
  for (let i = 0; i < days; i++) {
    const date = subDays(new Date(), i);
    const dayOfWeek = date.getDay();
    
    // Skip weekends
    if (dayOfWeek === 0 || dayOfWeek === 6) continue;
    
    const status = getRandomStatus();
    const checkInTime = generateCheckInTime(status);
    const checkOutTime = generateCheckOutTime(status);
    
    records.push({
      id: `${userId}-${format(date, 'yyyy-MM-dd')}`,
      userId,
      date: format(date, 'yyyy-MM-dd'),
      checkInTime,
      checkOutTime,
      status,
      totalHours: calculateHours(checkInTime, checkOutTime),
      createdAt: date,
    });
  }
  
  return records;
}

// Generate attendance for multiple users
export const allAttendanceRecords: AttendanceRecord[] = [
  ...generateMockAttendance('1', 60),
  ...generateMockAttendance('3', 60),
];

export function getUserAttendance(userId: string): AttendanceRecord[] {
  return allAttendanceRecords.filter(r => r.userId === userId);
}

export function getTodayAttendance(userId: string): AttendanceRecord | undefined {
  const today = format(new Date(), 'yyyy-MM-dd');
  return allAttendanceRecords.find(r => r.userId === userId && r.date === today);
}

export function getAllEmployeesAttendance(): AttendanceRecord[] {
  return allAttendanceRecords;
}
