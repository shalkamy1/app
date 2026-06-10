import { useState, useEffect, useMemo } from 'react';
import { QrCode, RefreshCw, Download, Clock, Calendar, Users, CheckCircle2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export function AttendancePage() {
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes in seconds
  const [selectedCourse, setSelectedCourse] = useState('COS 101');
  const [selectedSession, setSelectedSession] = useState('lecture');

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0) return 300;
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const qrPattern = useMemo(
    // eslint-disable-next-line react-hooks/purity
    () => Array.from({ length: 36 }, () => Math.random() > 0.5),
    []
  );

  const attendanceStats = {
    present: 42,
    absent: 8,
    total: 50,
    percentage: 84,
  };

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Attendance QR</h1>
          <p className="text-gray-500">Generate and manage attendance QR codes</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            System Active
          </Badge>
        </div>
      </div>

      {/* Course Selection */}
      <Card className="p-4">
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[200px]">
            <label className="text-sm font-medium text-gray-700 mb-2 block">Select Course</label>
            <Select value={selectedCourse} onValueChange={setSelectedCourse}>
              <SelectTrigger>
                <SelectValue placeholder="Select a course" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="COS 101">COS 101 - Introduction to Computer Science</SelectItem>
                <SelectItem value="COS 102">COS 102 - Introduction to Programming</SelectItem>
                <SelectItem value="IST 205">IST 205 - Database Systems 1</SelectItem>
                <SelectItem value="MTH 103">MTH 103 - Mathematics</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="w-[200px]">
            <label className="text-sm font-medium text-gray-700 mb-2 block">Session Type</label>
            <Select value={selectedSession} onValueChange={setSelectedSession}>
              <SelectTrigger>
                <SelectValue placeholder="Session type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="lecture">Lecture</SelectItem>
                <SelectItem value="lab">Lab</SelectItem>
                <SelectItem value="tutorial">Tutorial</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* QR Code Section */}
        <Card className="lg:col-span-2 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Attendance QR Code</h2>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-red-50 rounded-lg">
                <Clock className="w-4 h-4 text-red-500" />
                <span className="text-sm font-medium text-red-600">{formatTime(timeLeft)}</span>
              </div>
              <Button variant="outline" size="icon" className="rounded-full">
                <RefreshCw className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div className="flex flex-col items-center">
            {/* QR Code Placeholder */}
            <div className="w-64 h-64 bg-white border-4 border-red-500 rounded-2xl flex items-center justify-center mb-6 relative overflow-hidden">
              <div className="absolute inset-0 grid grid-cols-6 grid-rows-6 gap-1 p-4">
                {qrPattern.map((isDark, i) => (
                  <div 
                    key={i} 
                    className={`${isDark ? 'bg-gray-900' : 'bg-white'} rounded-sm`}
                  />
                ))}
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 bg-white rounded-lg flex items-center justify-center">
                  <QrCode className="w-10 h-10 text-red-500" />
                </div>
              </div>
            </div>

            <p className="text-sm text-gray-500 text-center mb-4">
              Students can scan this QR code to mark their attendance
            </p>

            <div className="flex gap-3">
              <Button variant="outline" className="gap-2">
                <Download className="w-4 h-4" />
                Download QR
              </Button>
              <Button className="bg-red-500 hover:bg-red-600 text-white gap-2">
                <RefreshCw className="w-4 h-4" />
                Generate New
              </Button>
            </div>
          </div>

          {/* Session Info */}
          <div className="mt-8 pt-6 border-t border-gray-100">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Session Information</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-600">{new Date().toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-600">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-600">Room 301</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-600">Dr. Ahmed Zakaria</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Attendance Stats */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Live Attendance</h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Present</p>
                  <p className="text-xs text-gray-500">Students marked</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-green-600">{attendanceStats.present}</p>
            </div>

            <div className="flex items-center justify-between p-3 bg-red-50 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-red-500 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Absent</p>
                  <p className="text-xs text-gray-500">Not yet marked</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-red-600">{attendanceStats.absent}</p>
            </div>

            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Total</p>
                  <p className="text-xs text-gray-500">Enrolled students</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-blue-600">{attendanceStats.total}</p>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">Attendance Rate</span>
              <span className="text-sm font-semibold text-gray-900">{attendanceStats.percentage}%</span>
            </div>
            <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full transition-all duration-500"
                style={{ width: `${attendanceStats.percentage}%` }}
              />
            </div>
          </div>

          <Button className="w-full mt-6 bg-red-500 hover:bg-red-600 text-white">
            View Detailed Report
          </Button>
        </Card>
      </div>
    </div>
  );
}
