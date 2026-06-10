import { 
  Check, 
  X, 
  MoreVertical, 
  Download, 
  FileText,
  Calendar
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import type { StudentRequest } from '@/types/database';
import { getStudentWithUser } from '@/data/mockData';

interface RequestsTableProps {
  requests: StudentRequest[];
  type: 'medical' | 'complaints' | 'all';
  onApprove?: (id: number) => void;
  onReject?: (id: number) => void;
}

const statusColors = {
  pending: 'bg-amber-50 text-amber-600 border-amber-200',
  approved: 'bg-green-50 text-green-600 border-green-200',
  rejected: 'bg-red-50 text-red-600 border-red-200',
  in_progress: 'bg-blue-50 text-blue-600 border-blue-200',
};

const requestTypeLabels = {
  transcript: 'Transcript',
  certificate: 'Certificate',
  leave: 'Leave',
  complaint: 'Complaint',
  other: 'Other',
};

export function RequestsTable({ requests, type: _type, onApprove, onReject }: RequestsTableProps) {
  const getStudentInfo = (studentId: number) => {
    const student = getStudentWithUser(studentId);
    return {
      name: student?.user?.name || 'Unknown',
      id: student?.id || studentId,
      code: student?.code || 'N/A',
    };
  };

  const getIssueLabel = (request: StudentRequest) => {
    if (request.request_type === 'leave') {
      return 'Medical Leave';
    } else if (request.request_type === 'complaint') {
      return 'Facility Complaint';
    }
    return requestTypeLabels[request.request_type];
  };

  const getIssueBadge = (request: StudentRequest) => {
    if (request.request_type === 'leave') {
      return (
        <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-200 text-xs">
          MEDICAL
        </Badge>
      );
    } else if (request.request_type === 'complaint') {
      return (
        <Badge variant="outline" className="bg-red-50 text-red-600 border-red-200 text-xs">
          COMPLAINT
        </Badge>
      );
    }
    return (
      <Badge variant="outline" className="bg-gray-50 text-gray-600 border-gray-200 text-xs">
        {requestTypeLabels[request.request_type].toUpperCase()}
      </Badge>
    );
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      day: 'numeric', 
      month: 'short' 
    });
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Student
              </th>
              <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Issue
              </th>
              <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Date
              </th>
              <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Document
              </th>
              <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {requests.map((request) => {
              const studentInfo = getStudentInfo(request.student_id);
              return (
                <tr key={request.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-red-400 to-red-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                        {studentInfo.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{studentInfo.name}</p>
                        <p className="text-xs text-gray-500">Code: {studentInfo.code}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {getIssueBadge(request)}
                      <span className="text-sm text-gray-700">{getIssueLabel(request)}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      {formatDate(request.created_at)}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-red-500 hover:text-red-600 hover:bg-red-50 gap-2"
                    >
                      <Download className="w-4 h-4" />
                      View
                    </Button>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {request.status === 'pending' ? (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onApprove?.(request.id)}
                            className="w-8 h-8 rounded-full bg-green-50 text-green-500 hover:bg-green-100 hover:text-green-600"
                          >
                            <Check className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onReject?.(request.id)}
                            className="w-8 h-8 rounded-full bg-red-50 text-red-500 hover:bg-red-100 hover:text-red-600"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </>
                      ) : (
                        <Badge 
                          variant="outline" 
                          className={cn(
                            'text-xs capitalize',
                            statusColors[request.status]
                          )}
                        >
                          {request.status}
                        </Badge>
                      )}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            className="w-8 h-8 rounded-full hover:bg-gray-100"
                          >
                            <MoreVertical className="w-4 h-4 text-gray-400" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>View Details</DropdownMenuItem>
                          <DropdownMenuItem>Add Comment</DropdownMenuItem>
                          <DropdownMenuItem className="text-red-500">Escalate</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {requests.length === 0 && (
        <div className="py-12 text-center">
          <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No requests found</p>
        </div>
      )}
    </div>
  );
}
