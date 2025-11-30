import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Clock, LogIn, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

interface CheckInOutCardProps {
  checkInTime: string | null;
  checkOutTime: string | null;
  onCheckIn: () => void;
  onCheckOut: () => void;
}

export function CheckInOutCard({ checkInTime, checkOutTime, onCheckIn, onCheckOut }: CheckInOutCardProps) {
  const [currentTime, setCurrentTime] = useState(new Date());
  const { toast } = useToast();

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const handleCheckIn = () => {
    onCheckIn();
    toast({
      title: 'Checked In Successfully',
      description: `You checked in at ${format(new Date(), 'h:mm a')}`,
    });
  };

  const handleCheckOut = () => {
    onCheckOut();
    toast({
      title: 'Checked Out Successfully',
      description: `You checked out at ${format(new Date(), 'h:mm a')}`,
    });
  };

  const isCheckedIn = !!checkInTime && !checkOutTime;
  const isCompleted = !!checkInTime && !!checkOutTime;

  return (
    <Card className="overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground">
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Today's Attendance
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        {/* Current Time Display */}
        <div className="mb-6 text-center">
          <p className="text-sm text-muted-foreground">{format(currentTime, 'EEEE, MMMM d, yyyy')}</p>
          <p className="text-4xl font-bold tracking-tight mt-1">{format(currentTime, 'h:mm:ss a')}</p>
        </div>

        {/* Status */}
        <div className="mb-6 grid grid-cols-2 gap-4">
          <div className="rounded-lg bg-muted p-4 text-center">
            <p className="text-sm text-muted-foreground">Check In</p>
            <p className="text-lg font-semibold mt-1">
              {checkInTime || '—'}
            </p>
          </div>
          <div className="rounded-lg bg-muted p-4 text-center">
            <p className="text-sm text-muted-foreground">Check Out</p>
            <p className="text-lg font-semibold mt-1">
              {checkOutTime || '—'}
            </p>
          </div>
        </div>

        {/* Action Button */}
        {isCompleted ? (
          <div className="rounded-lg bg-status-present-bg p-4 text-center">
            <p className="text-status-present font-medium">✓ Attendance Completed for Today</p>
          </div>
        ) : (
          <Button
            size="xl"
            variant={isCheckedIn ? 'warning' : 'success'}
            className="w-full"
            onClick={isCheckedIn ? handleCheckOut : handleCheckIn}
          >
            {isCheckedIn ? (
              <>
                <LogOut className="h-5 w-5" />
                Check Out
              </>
            ) : (
              <>
                <LogIn className="h-5 w-5" />
                Check In
              </>
            )}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
