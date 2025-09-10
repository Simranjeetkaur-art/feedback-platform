import React, { useEffect, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Chip,
  Alert,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Check as ApproveIcon,
  Close as RejectIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import LoadingSpinner from '../../components/Common/LoadingSpinner';
import api from '../../services/api';

interface PendingUser {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  department: string;
  phone_number: string;
  created_at: string;
}

const PendingUsers: React.FC = () => {
  const [pendingUsers, setPendingUsers] = useState<PendingUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<PendingUser | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const { user } = useAppSelector((state) => state.auth);

  const fetchPendingUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get('/auth/pending/');
      setPendingUsers(response.data);
    } catch (error: any) {
      setError('Failed to fetch pending users');
      console.error('Error fetching pending users:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin' || user?.role === 'hr_manager') {
      fetchPendingUsers();
    }
  }, [user]);

  const handleApprove = async (userId: number) => {
    try {
      await api.post(`/auth/${userId}/approve/`);
      setSuccess('User approved successfully');
      fetchPendingUsers(); // Refresh the list
      setTimeout(() => setSuccess(null), 3000);
    } catch (error: any) {
      setError('Failed to approve user');
      setTimeout(() => setError(null), 3000);
    }
  };

  const handleReject = async () => {
    if (!selectedUser) return;

    try {
      await api.post(`/auth/${selectedUser.id}/reject/`, {
        reason: rejectReason || 'Your registration was not approved.',
      });
      setSuccess('User registration rejected');
      setRejectDialogOpen(false);
      setSelectedUser(null);
      setRejectReason('');
      fetchPendingUsers(); // Refresh the list
      setTimeout(() => setSuccess(null), 3000);
    } catch (error: any) {
      setError('Failed to reject user');
      setTimeout(() => setError(null), 3000);
    }
  };

  const openRejectDialog = (user: PendingUser) => {
    setSelectedUser(user);
    setRejectDialogOpen(true);
  };

  const closeRejectDialog = () => {
    setRejectDialogOpen(false);
    setSelectedUser(null);
    setRejectReason('');
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'error';
      case 'hr_manager':
        return 'warning';
      case 'employee':
        return 'primary';
      case 'reviewer':
        return 'secondary';
      default:
        return 'default';
    }
  };

  if (!user || (user.role !== 'admin' && user.role !== 'hr_manager')) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">
          You don't have permission to access this page.
        </Alert>
      </Box>
    );
  }

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <Box sx={{ p: 3 }}>
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <PersonIcon sx={{ mr: 2, fontSize: 32, color: 'primary.main' }} />
            <Typography variant="h4" component="h1">
              Pending User Registrations
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {success && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {success}
            </Alert>
          )}

          {pendingUsers.length === 0 ? (
            <Alert severity="info">
              No pending user registrations found.
            </Alert>
          ) : (
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Role</TableCell>
                    <TableCell>Department</TableCell>
                    <TableCell>Phone</TableCell>
                    <TableCell>Registration Date</TableCell>
                    <TableCell align="center">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pendingUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        {user.first_name} {user.last_name}
                      </TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <Chip
                          label={user.role.replace('_', ' ').toUpperCase()}
                          color={getRoleColor(user.role) as any}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>{user.department || 'N/A'}</TableCell>
                      <TableCell>{user.phone_number || 'N/A'}</TableCell>
                      <TableCell>
                        {new Date(user.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title="Approve User">
                          <IconButton
                            color="success"
                            onClick={() => handleApprove(user.id)}
                            sx={{ mr: 1 }}
                          >
                            <ApproveIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Reject User">
                          <IconButton
                            color="error"
                            onClick={() => openRejectDialog(user)}
                          >
                            <RejectIcon />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      {/* Reject User Dialog */}
      <Dialog open={rejectDialogOpen} onClose={closeRejectDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Reject User Registration</DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ mb: 2 }}>
            Are you sure you want to reject the registration for{' '}
            <strong>{selectedUser?.first_name} {selectedUser?.last_name}</strong>?
          </Typography>
          <TextField
            label="Reason for rejection (optional)"
            multiline
            rows={4}
            fullWidth
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Please provide a reason for the rejection..."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={closeRejectDialog}>Cancel</Button>
          <Button onClick={handleReject} color="error" variant="contained">
            Reject User
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PendingUsers;
