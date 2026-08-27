import React, { useState, useCallback } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Snackbar,
  Alert,
  useTheme,
  Button,
  alpha,
} from '@mui/material';
import {
  FileDownload as ExportIcon,
  VerifiedUser as CboIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import * as XLSX from 'xlsx';
import { getAllNominationsDept } from '../ApiService/awardApi';
import { getUserDept } from '../ApiService/axios';
import { NominationTable, type NominationRow } from '../components/NominationTable';
import { NominationReviewModal } from '../components/NominationReviewDrawer';

export default function CBOShortlisting() {
  const theme = useTheme();
  const queryClient = useQueryClient();

  const dept = getUserDept();

  const [selectedNomination, setSelectedNomination] = useState<NominationRow | null>(null);
  const [modalOpen, setModalOpen] = useState<boolean>(false);

  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info' | 'warning';
  }>({ open: false, message: '', severity: 'info' });

  // Fetch Nominations scoped to the logged-in user's department
  const {
    data: allNominations = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['cbo-nominations', dept],
    queryFn: () => getAllNominationsDept(dept),
    enabled: !!dept, // don't fire until we actually know the department
    staleTime: 1000 * 60 * 5,
  });

  const handleViewDetails = (nomination: NominationRow) => {
    setSelectedNomination(nomination);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedNomination(null);
  };

  const handleSuccessSubmit = (response: any) => {
    setSnackbar({
      open: true,
      message: response?.message || 'CBO decision submitted successfully!',
      severity: 'success',
    });
    queryClient.invalidateQueries({ queryKey: ['cbo-nominations', dept] });
    handleCloseModal();
  };

  const handleErrorSubmit = (error: any) => {
    setSnackbar({
      open: true,
      message: error?.response?.data?.message || error?.message || 'Failed to submit decision.',
      severity: 'error',
    });
  };

  const handleExportShortlisted = useCallback(() => {
    const shortlistedData = allNominations.filter((n: NominationRow) => n.status === 'Shortlisted');

    if (shortlistedData.length === 0) {
      setSnackbar({
        open: true,
        message: 'No shortlisted nominations found to export.',
        severity: 'warning',
      });
      return;
    }

    const exportRows = shortlistedData.map((item: NominationRow) => ({
      'Nomination No': item.nominationNo || item.nominationId,
      Category: item.category || '',
      'Employee No': item.employeeNo || '',
      'Employee Name': item.employeeName || '',
      Department: item.department || '',
      Designation: item.designation || '',
      'Shortlisted By': item.shortlistedBy || 'CBO Committee',
      'Shortlisted Date': item.shortlistedDate || new Date().toISOString().split('T')[0],
      Remarks: item.shortlistRemarks || '',
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportRows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Shortlisted Nominations');

    worksheet['!cols'] = [
      { wch: 18 },
      { wch: 20 },
      { wch: 15 },
      { wch: 25 },
      { wch: 20 },
      { wch: 22 },
      { wch: 20 },
      { wch: 18 },
      { wch: 30 },
    ];

    XLSX.writeFile(workbook, `CBO_Shortlisted_Nominations_${new Date().toISOString().slice(0, 10)}.xlsx`);

    setSnackbar({
      open: true,
      message: `Successfully exported ${exportRows.length} shortlisted nomination(s).`,
      severity: 'success',
    });
  }, [allNominations]);


  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#F8FAFC', py: 4, px: { xs: 2, sm: 3, lg: 4 } }}>
      <Container maxWidth="xl" disableGutters>

        {/* PAGE HEADER */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.5, sm: 3.5 },
            mb: 3,
            borderRadius: 3,
            bgcolor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', md: 'center' },
            gap: 2,
          }}
        >
          <Box>
            <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
              <Box
                sx={{
                  p: 1,
                  borderRadius: 2,
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                  color: 'primary.main',
                  display: 'flex',
                }}
              >
                <CboIcon fontSize="medium" />
              </Box>
              <Typography variant="h5" sx={{ fontWeight: 800, color: '#0F172A', letterSpacing: '-0.02em' }}>
              Final Review Dashboards
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ ml: { sm: 6 } }}>
              Review approved nominations 
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'row', gap: 1.5, width: { xs: '100%', md: 'auto' } }}>
            <Button
              variant="outlined"
              color="primary"
              startIcon={<RefreshIcon />}
              onClick={() => refetch()}
              sx={{ textTransform: 'none', borderRadius: 2, fontWeight: 600, bgcolor: '#FFFFFF' }}
            >
              Refresh Data
            </Button>
            <Button
              variant="contained"
              color="success"
              startIcon={<ExportIcon />}
              onClick={handleExportShortlisted}
              sx={{
                textTransform: 'none',
                borderRadius: 2,
                fontWeight: 700,
                boxShadow: '0 2px 4px rgba(16, 185, 129, 0.2)',
                bgcolor: '#10B981',
                '&:hover': { bgcolor: '#059669' },
              }}
            >
              Export Shortlisted
            </Button>
          </Box>
        </Paper>

        {/* Reusable DataGrid Table Component */}
        <NominationTable
          nominations={allNominations}
          isLoading={isLoading}
          isError={isError}
          roleMode="CBO"
          onActionClick={handleViewDetails}
          onRetry={refetch}
        />

        {/* Reused Modal */}
        <NominationReviewModal
          open={modalOpen}
          onClose={handleCloseModal}
          nomination={selectedNomination}
          isLoading={isLoading}
          roleMode="CBO"
          onSuccessSubmit={handleSuccessSubmit}
          onErrorSubmit={handleErrorSubmit}
        />

        {/* Toast Alert */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={4000}
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert
            onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
            severity={snackbar.severity}
            variant="filled"
            sx={{ width: '100%', borderRadius: 2 }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Container>
    </Box>
  );
}