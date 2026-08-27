import React from 'react';
import { Box, Chip, Avatar, Tooltip, IconButton, Paper, Stack } from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import {
  Visibility as ViewIcon,
  Edit as EditIcon,
  LockReset as ResetPasswordIcon,
  ToggleOn as ActivateIcon,
  ToggleOff as DeactivateIcon,
} from '@mui/icons-material';
import type { User } from '../../src/ApiService/axios';

interface UserTableProps {
  users: User[];
  total: number;
  loading: boolean;
  page: number;
  pageSize: number;
  onPageChange: (newPage: number) => void;
  onPageSizeChange: (newPageSize: number) => void;
  onView: (user: User) => void;
  onEdit: (user: User) => void;
  onResetPassword: (user: User) => void;
  onChangeStatus: (user: User) => void;
}

export const UserTable: React.FC<UserTableProps> = ({
  users,
  total,
  loading,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  onView,
  onEdit,
  onResetPassword,
  onChangeStatus,
}) => {
  const columns: GridColDef<User>[] = [
    {
      field: 'employeeNo',
      headerName: 'Employee No',
      width: 130,
      renderCell: (params) => (
<Stack direction="row" spacing={1} sx={{ alignItems: 'center', height: '100%' }}>            
          <Avatar src={params.row.profileImage} sx={{ width: 30, height: 30 }}>
            {params.row.employeeName.charAt(0)}
          </Avatar>
          <span>{params.value}</span>
        </Stack>
      ),
    },
    { field: 'employeeName', headerName: 'Employee Name', width: 180 },
    { field: 'email', headerName: 'Email', width: 200 },
    { field: 'mobileNo', headerName: 'Mobile', width: 130 },
    { field: 'role', headerName: 'Role', width: 130 },
    { field: 'department', headerName: 'Department', width: 140 },
    { field: 'designation', headerName: 'Designation', width: 150 },
    { field: 'company', headerName: 'Company', width: 140 },
    { field: 'employeeType', headerName: 'Employee Type', width: 130 },
    {
      field: 'isActive',
      headerName: 'Status',
      width: 120,
      renderCell: (params) => (
        <Chip
          label={params.value ? 'Active' : 'Inactive'}
          color={params.value ? 'success' : 'default'}
          size="small"
          variant="outlined"
        />
      ),
    },
    { field: 'lastLogin', headerName: 'Last Login', width: 160 },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 180,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <Stack direction="row" spacing={0.5}>
          <Tooltip title="View">
            <IconButton size="small" onClick={() => onView(params.row)}>
              <ViewIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Edit">
            <IconButton size="small" color="primary" onClick={() => onEdit(params.row)}>
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Reset Password">
            <IconButton size="small" color="warning" onClick={() => onResetPassword(params.row)}>
              <ResetPasswordIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title={params.row.isActive ? 'Deactivate' : 'Activate'}>
            <IconButton
              size="small"
              color={params.row.isActive ? 'error' : 'success'}
              onClick={() => onChangeStatus(params.row)}
            >
              {params.row.isActive ? <DeactivateIcon fontSize="small" /> : <ActivateIcon fontSize="small" />}
            </IconButton>
          </Tooltip>
        </Stack>
      ),
    },
  ];

  return (
    <Paper sx={{ width: '100%', height: 650, borderRadius: 2, overflow: 'hidden' }} elevation={0} variant="outlined">
      <DataGrid
        rows={users}
        getRowId={(row) => row.userId} // <--- ADD THIS LINE HERE
        columns={columns}
        rowCount={total}
        loading={loading}
        paginationMode="server"
        paginationModel={{ page, pageSize }}
        onPaginationModelChange={(model) => {
          onPageChange(model.page);
          onPageSizeChange(model.pageSize);
        }}
        pageSizeOptions={[10, 25, 50]}
        disableRowSelectionOnClick
        sx={{
          border: 'none',
          '& .MuiDataGrid-columnHeaders': {
            backgroundColor: '#f8fafc',
            borderBottom: '1px solid #e2e8f0',
          },
        }}
      />
    </Paper>
  );
};