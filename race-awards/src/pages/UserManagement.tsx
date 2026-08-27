import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Grid,
  TextField,
  MenuItem,
  Snackbar,
  Alert,
} from '@mui/material';
import { Add as AddIcon, Search as SearchIcon, RotateLeft as ResetIcon } from '@mui/icons-material';
import { useUsers } from '../components/ui/useUsers';
import { UserTable } from '../components/UserTable';
import { UserFormDialog } from '../components/UserFormDialog';
import { ResetPasswordDialog } from '../components/ResetPasswordDialog';
import { ConfirmStatusDialog } from '../components/ConfirmStatusDialog';
import { type User, type CreateUserPayload, userService } from '../../src/ApiService/axios';

export const UserManagement: React.FC = () => {
  const {
    users,
    total,
    loading,
    filters,
    setFilters,
    refetch,
    pagesMaster,
    departmentsMaster,
    rolesMaster,
    companiesMaster,
  } = useUsers();

  const [formOpen, setFormOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const [resetPassOpen, setResetPassOpen] = useState(false);
  const [resetPassUserId, setResetPassUserId] = useState<number | null>(null);

  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [statusUser, setStatusUser] = useState<User | null>(null);

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  const [searchInputs, setSearchInputs] = useState({
    search: '',
    role: '',
    department: '',
    status: '',
    company: '',
    employeeType: '',
  });

  const handleFilterChange = (field: string, value: string) => {
    setSearchInputs((prev) => ({ ...prev, [field]: value }));
  };

  const handleSearch = () => {
    setFilters({ ...filters, ...searchInputs, page: 0 });
  };

  const handleResetFilters = () => {
    const defaultSearch = {
      search: '',
      role: '',
      department: '',
      status: '',
      company: '',
      employeeType: '',
    };
    setSearchInputs(defaultSearch);
    setFilters({ page: 0, pageSize: filters.pageSize });
  };

  const handleCreateOpen = () => {
    setSelectedUser(null);
    setFormOpen(true);
  };

  const handleEditOpen = (user: User) => {
    setSelectedUser(user);
    setFormOpen(true);
  };

  const handleFormSubmit = async (data: CreateUserPayload) => {
    try {
      if (selectedUser) {
        await userService.updateUser({ ...data, id: selectedUser.id, isActive: selectedUser.isActive });
        setSnackbar({ open: true, message: 'User updated successfully', severity: 'success' });
      } else {
        await userService.createUser(data);
        setSnackbar({ open: true, message: 'User created successfully', severity: 'success' });
      }
      refetch();
    } catch (err) {
      setSnackbar({ open: true, message: 'Operation failed. Please try again.', severity: 'error' });
      throw err;
    }
  };

  const handleResetPasswordSubmit = async (userId: number, newPassword: string) => {
    try {
      await userService.resetPassword({ userId, newPassword });
      setSnackbar({ open: true, message: 'Password reset successfully', severity: 'success' });
    } catch (err) {
      setSnackbar({ open: true, message: 'Failed to reset password', severity: 'error' });
      throw err;
    }
  };

  const handleChangeStatusSubmit = async (userId: number, targetStatus: 'Y' | 'N',employeeNo) => {
    try {
      const payload = {
        userId,
        isActive: targetStatus, // Send "Y" or "N"
        updatedBy: employeeNo,     // Pass logged in user or admin identifier
      };
  
      await userService.changeStatus(payload);
      setSnackbar({ open: true, message: 'Status changed successfully', severity: 'success' });
      refetch();
    } catch (err) {
      setSnackbar({ open: true, message: 'Failed to update status', severity: 'error' });
      throw err;
    }
  };
  return (
    <Box sx={{ p: 3 }}>
      {/* Top Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h5" color="text.primary" sx={{ fontWeight: 700 }}>
            User Management
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage application users, roles, and access rights.
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={handleCreateOpen} disableElevation>
          Create User
        </Button>
      </Box>
  
      {/* Filter Section */}
      <Paper variant="outlined" sx={{ p: 2, mb: 3, borderRadius: 2 }}>
        <Grid container spacing={2} sx={{ alignItems: 'center' }}>
          <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
            <TextField
              label="Search User"
              placeholder="Name, Email, Emp No"
              fullWidth
              size="small"
              value={searchInputs.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 1.5 }}>
            <TextField
              select
              label="Role"
              fullWidth
              size="small"
              value={searchInputs.role}
              onChange={(e) => handleFilterChange('role', e.target.value)}
            >
              <MenuItem value="">All</MenuItem>
              {rolesMaster.map((r) => (
                <MenuItem key={r.id} value={r.name}>
                  {r.name}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 1.5 }}>
            <TextField
              select
              label="Department"
              fullWidth
              size="small"
              value={searchInputs.department}
              onChange={(e) => handleFilterChange('department', e.target.value)}
            >
              <MenuItem value="">All</MenuItem>
              {departmentsMaster.map((d) => (
                <MenuItem key={d.id} value={d.name}>
                  {d.name}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 1.5 }}>
            <TextField
              select
              label="Status"
              fullWidth
              size="small"
              value={searchInputs.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="active">Active</MenuItem>
              <MenuItem value="inactive">Inactive</MenuItem>
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 1.5 }}>
            <TextField
              select
              label="Company"
              fullWidth
              size="small"
              value={searchInputs.company}
              onChange={(e) => handleFilterChange('company', e.target.value)}
            >
              <MenuItem value="">All</MenuItem>
              {companiesMaster.map((c) => (
                <MenuItem key={c.id} value={c.name}>
                  {c.name}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 1.5 }}>
            <TextField
              select
              label="Employee Type"
              fullWidth
              size="small"
              value={searchInputs.employeeType}
              onChange={(e) => handleFilterChange('employeeType', e.target.value)}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="Permanent">Permanent</MenuItem>
              <MenuItem value="Contractual">Contractual</MenuItem>
              <MenuItem value="Intern">Intern</MenuItem>
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, md: 2 }} sx={{ display: 'flex', gap: 1 }}>
            <Button variant="contained" startIcon={<SearchIcon />} onClick={handleSearch} fullWidth size="medium">
              Search
            </Button>
            <Button variant="outlined" startIcon={<ResetIcon />} onClick={handleResetFilters} fullWidth color="inherit">
              Reset
            </Button>
          </Grid>
        </Grid>
      </Paper>
  
      {/* Main Table */}
      <UserTable
        users={users}
        total={total}
        loading={loading}
        page={filters.page || 0}
        pageSize={filters.pageSize || 10}
        onPageChange={(newPage) => setFilters({ ...filters, page: newPage })}
        onPageSizeChange={(newPageSize) => setFilters({ ...filters, pageSize: newPageSize })}
        onView={(user) => handleEditOpen(user)}
        onEdit={handleEditOpen}
        onResetPassword={(user) => {
          setResetPassUserId(user.id);
          setResetPassOpen(true);
        }}
        onChangeStatus={(user) => {
          setStatusUser(user);
          setStatusDialogOpen(true);
        }}
      />
  
      {/* Dialogs */}
      <UserFormDialog
        open={formOpen}
        user={selectedUser}
        onClose={() => setFormOpen(false)}
        onSubmit={handleFormSubmit}
        pagesMaster={pagesMaster}
        departmentsMaster={departmentsMaster}
        rolesMaster={rolesMaster}
        companiesMaster={companiesMaster}
      />
  
      <ResetPasswordDialog
        open={resetPassOpen}
        userId={resetPassUserId}
        onClose={() => setResetPassOpen(false)}
        onSubmit={handleResetPasswordSubmit}
      />
  
      <ConfirmStatusDialog
        open={statusDialogOpen}
        user={statusUser}
        onClose={() => setStatusDialogOpen(false)}
        onConfirm={handleChangeStatusSubmit}
      />
  
      {/* Global Notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default UserManagement;