import React, { useState, useMemo } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  TextField,
  MenuItem,
  Button,
  Snackbar,
  Alert,
  Tooltip,
} from '@mui/material';
import {
  Search as SearchIcon,
  RestartAlt as ResetIcon,
} from '@mui/icons-material';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getUserDept } from '../ApiService/axios'
import {
  getAllNominations,
  getAllNominationsDept,
  getNominationById,
} from '../ApiService/awardApi';
import { NominationTable, type NominationRow } from '../components/NominationTable';
import { NominationReviewModal } from '../components/NominationReviewDrawer';

export const BETReview: React.FC = () => {
  const queryClient = useQueryClient();

  const dept = getUserDept();
  // Filter States
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [empNoFilter, setEmpNoFilter] = useState('');
  const [empNameFilter, setEmpNameFilter] = useState('');
  // const [deptFilter, setDeptFilter] = useState(''); // e.g. 'IT'

  const [appliedFilters, setAppliedFilters] = useState({
    category: '',
    status: '',
    empNo: '',
    empName: '',
  });

  // Modal State
  const [selectedNominationId, setSelectedNominationId] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Toast Notifications
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' | 'info' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  // 1. Fetch All Nominations
  const {
    data: nominations = [],
    isLoading: isTableLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['nominationsByDept', dept],
    queryFn: () => getAllNominationsDept(dept),
    enabled: !!dept, // don't fire the request until we actually have a department
  });

  // 2. Fetch Selected Nomination Detail — unchanged
  const { data: nominationDetail, isLoading: isDetailLoading } = useQuery({
    queryKey: ['nominationDetail', selectedNominationId],
    queryFn: () => getNominationById(selectedNominationId!),
    enabled: !!selectedNominationId && isModalOpen,
  });

  const handleApplySearch = () => {
    setAppliedFilters({
      category: categoryFilter,
      status: statusFilter,
      empNo: empNoFilter.trim().toLowerCase(),
      empName: empNameFilter.trim().toLowerCase(),
    });
  };

  const handleResetSearch = () => {
    setCategoryFilter('');
    setStatusFilter('');
    setEmpNoFilter('');
    setEmpNameFilter('');
    setAppliedFilters({ category: '', status: '', empNo: '', empName: '' });
  };

  const filteredNominations = useMemo(() => {
    const list = Array.isArray(nominations) ? nominations : [];
    return list.filter((item: any) => {
      const matchCat = !appliedFilters.category || item.category === appliedFilters.category;
      const matchStatus = !appliedFilters.status || item.status === appliedFilters.status;
      const matchEmpNo = !appliedFilters.empNo || item.employeeNo?.toLowerCase().includes(appliedFilters.empNo);
      const matchEmpName = !appliedFilters.empName || item.employeeName?.toLowerCase().includes(appliedFilters.empName);
      return matchCat && matchStatus && matchEmpNo && matchEmpName;
    });
  }, [nominations, appliedFilters]);

  const handleOpenReview = (row: NominationRow) => {
    if (row.nominationId) {
      setSelectedNominationId(Number(row.nominationId));
      setIsModalOpen(true);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedNominationId(null);
  };

  const handleSuccessSubmit = (response: any) => {
    setSnackbar({
      open: true,
      message: response?.message || 'BET Review submitted successfully!',
      severity: 'success',
    });
    queryClient.invalidateQueries({ queryKey: ['allNominations'] });
    handleCloseModal();
  };

  const handleErrorSubmit = (error: any) => {
    setSnackbar({
      open: true,
      message: error?.response?.data?.message || error?.message || 'Failed to submit review action.',
      severity: 'error',
    });
  };

  const activeNomination = nominationDetail || nominations.find((n: any) => n.nominationId === selectedNominationId);

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#F8FAFC', p: { xs: 2, md: 4 } }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 800, color: '#0F172A' }}>
          Review PAGE
        </Typography>
        <Typography variant="body2" sx={{ color: '#64748B', fontWeight: 500 }}>
          Manage and review incoming nomination submissions.
        </Typography>
      </Box>

      {/* Filter Section */}
      <Card sx={{ borderRadius: 3, border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.03)', mb: 3 }}>
        <CardContent sx={{ p: 2.5 }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(4, 1fr) auto' }, gap: 2, alignItems: 'center' }}>
            <TextField select size="small" label="Category" fullWidth value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
              <MenuItem value="">All Categories</MenuItem>
              <MenuItem value="STAR">STAR</MenuItem>
              <MenuItem value="PEOPLE_EXCELLENCE">PEOPLE_EXCELLENCE</MenuItem>
              <MenuItem value="ACE">ACE</MenuItem>
              <MenuItem value="DREAM_TEAM">DREAM_TEAM</MenuItem>
              <MenuItem value="SHEROES">SHEROES</MenuItem>
            </TextField>

            <TextField select size="small" label="Status" fullWidth value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <MenuItem value="">All Statuses</MenuItem>
              <MenuItem value="Submitted">Submitted</MenuItem>
              <MenuItem value="Reviewed">Reviewed</MenuItem>
              <MenuItem value="Need Correction">Need Correction</MenuItem>
              <MenuItem value="Forwarded to CBO">Forwarded to CBO</MenuItem>
              <MenuItem value="Rejected">Rejected</MenuItem>
            </TextField>

            <TextField size="small" label="Employee No" fullWidth placeholder="Search Emp No..." value={empNoFilter} onChange={(e) => setEmpNoFilter(e.target.value)} />
            <TextField size="small" label="Employee Name" fullWidth placeholder="Search Emp Name..." value={empNameFilter} onChange={(e) => setEmpNameFilter(e.target.value)} />

            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button variant="contained" color="primary" startIcon={<SearchIcon />} onClick={handleApplySearch} sx={{ textTransform: 'none', fontWeight: 700, height: 40, borderRadius: 2, px: 3 }}>
                Search
              </Button>
              <Tooltip title="Reset Filters">
                <Button variant="outlined" color="secondary" onClick={handleResetSearch} sx={{ minWidth: 40, p: 0, height: 40, borderRadius: 2 }}>
                  <ResetIcon fontSize="small" />
                </Button>
              </Tooltip>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Reusable DataGrid Table Component */}
      <NominationTable
        nominations={filteredNominations}
        isLoading={isTableLoading}
        isError={isError}
        roleMode="BET"
        onActionClick={handleOpenReview}
        onRetry={refetch}
      />

      {/* Review Modal */}
      <NominationReviewModal
        open={isModalOpen}
        onClose={handleCloseModal}
        nomination={activeNomination}
        isLoading={isDetailLoading}
        roleMode="BET"
        onSuccessSubmit={handleSuccessSubmit}
        onErrorSubmit={handleErrorSubmit}
      />

      {/* Toast Alert */}
      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}>
        <Alert severity={snackbar.severity} onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};