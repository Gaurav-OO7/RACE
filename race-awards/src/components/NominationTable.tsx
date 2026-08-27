import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  Button,
  Chip,
  Avatar,
  Skeleton,
  Alert,
  Tooltip,
} from '@mui/material';
import {
  DataGrid,
  type GridColDef,
  type GridRenderCellParams,
  type GridPaginationModel,
  GridToolbarContainer,
  GridToolbarQuickFilter,
} from '@mui/x-data-grid';
import {
  Visibility as ViewIcon,
  RateReview as ReviewIcon,
  EmojiEvents as AwardIcon,
  CheckCircle as ShortlistedIcon,
  Cancel as RejectedIcon,
  HourglassTop as PendingIcon,
  Forward as ForwardedIcon,
  Inbox as EmptyIcon,
  Search as SearchIcon,
} from '@mui/icons-material';
import dayjs from 'dayjs';

/* ---------------- Types ---------------- */

export type RoleMode = 'BET' | 'CBO';

export interface NominationRow {
  nominationId?: string | number;
  nominationNo?: string;
  category?: string;
  employeeNo?: string;
  employeeName?: string;
  department?: string;
  designation?: string;
  submittedDate?: string;
  createdDate?: string;
  betReviewDate?: string;
  betReviewedBy?: string;
  betRemarks?: string;
  status?: string;
  [key: string]: unknown;
}

interface NominationTableProps {
  nominations: NominationRow[];
  isLoading: boolean;
  isError?: boolean;
  roleMode?: RoleMode;
  onActionClick: (nomination: NominationRow) => void;
  onRetry?: () => void;
}

/* ---------------- Status Styling Helper ---------------- */

const getStatusStyle = (status?: string) => {
  const upper = (status || '').toUpperCase();

  if (upper.includes('SHORTLISTED')) {
    return {
      label: status || 'Shortlisted',
      bg: '#ECFDF5',
      color: '#047857',
      border: '#A7F3D0',
      icon: <ShortlistedIcon sx={{ fontSize: 15 }} />,
    };
  }
  if (upper.includes('REVIEWED') || upper.includes('FORWARDED')) {
    return {
      label: status || 'Forwarded',
      bg: '#EFF6FF',
      color: '#1D4ED8',
      border: '#BFDBFE',
      icon: <ForwardedIcon sx={{ fontSize: 15 }} />,
    };
  }
  if (upper.includes('REJECTED')) {
    return {
      label: status || 'Rejected',
      bg: '#FEF2F2',
      color: '#B91C1C',
      border: '#FECACA',
      icon: <RejectedIcon sx={{ fontSize: 15 }} />,
    };
  }
  if (upper.includes('NEED CORRECTION') || upper.includes('HOLD')) {
    return {
      label: status || 'Needs Correction',
      bg: '#FFFBEB',
      color: '#B45309',
      border: '#FDE68A',
      icon: <PendingIcon sx={{ fontSize: 15 }} />,
    };
  }
  if (upper.includes('PENDING') || upper === '') {
    return {
      label: status || 'Pending',
      bg: '#F8FAFC',
      color: '#475569',
      border: '#E2E8F0',
      icon: <PendingIcon sx={{ fontSize: 15 }} />,
    };
  }
  return {
    label: status || 'Submitted',
    bg: '#F0F9FF',
    color: '#0369A1',
    border: '#BAE6FD',
    icon: <AwardIcon sx={{ fontSize: 15 }} />,
  };
};

/* Deterministic avatar color based on name, so each person keeps a stable color */
const AVATAR_PALETTE = [
  '#2563EB', '#DB2777', '#059669', '#D97706',
  '#7C3AED', '#0891B2', '#DC2626', '#4F46E5',
];
const getAvatarColor = (name?: string) => {
  if (!name) return AVATAR_PALETTE[0];
  const hash = name.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
};

/* ---------------- Custom Toolbar ---------------- */

function CustomToolbar({ recordCount }: { recordCount: number }) {
  return (
    <GridToolbarContainer
      sx={{
        p: 2,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid #F1F5F9',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Box
          sx={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            bgcolor: '#0A3B82',
          }}
        />
        <Typography variant="body2" sx={{ fontWeight: 700, color: '#0F172A' }}>
          {recordCount} {recordCount === 1 ? 'Record' : 'Records'}
        </Typography>
      </Box>
      <GridToolbarQuickFilter
        quickFilterParser={(searchInput: string) =>
          searchInput
            .split(',')
            .map((value) => value.trim())
            .filter((value) => value !== '')
        }
        slotProps={{
          root: {
            placeholder: 'Search nominations...',
            size: 'small',
            // sx: {
            //   width: 260,
            //   '& .MuiOutlinedInput-root': {
            //     borderRadius: 2,
            //     bgcolor: '#F8FAFC',
            //     fontSize: '0.875rem',
            //     '& fieldset': { borderColor: '#E2E8F0' },
            //     '&:hover fieldset': { borderColor: '#CBD5E1' },
            //     '&.Mui-focused fieldset': { borderColor: '#0A3B82' },
            //   },
            // },
          },
        }}
      />
    </GridToolbarContainer>
  );
}

/* ---------------- Empty State ---------------- */

function EmptyState() {
  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        py: 8,
        color: '#94A3B8',
      }}
    >
      <EmptyIcon sx={{ fontSize: 48, mb: 1.5, color: '#CBD5E1' }} />
      <Typography variant="body1" sx={{ fontWeight: 700, color: '#475569' }}>
        No nominations found
      </Typography>
      <Typography variant="body2" sx={{ color: '#94A3B8', mt: 0.5 }}>
        Try adjusting your search or check back later.
      </Typography>
    </Box>
  );
}

/* ---------------- Main Reusable Component ---------------- */

export const NominationTable: React.FC<NominationTableProps> = ({
  nominations,
  isLoading,
  isError = false,
  roleMode = 'BET',
  onActionClick,
  onRetry,
}) => {
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({
    pageSize: 10,
    page: 0,
  });

  const baseColumns: GridColDef[] = [
    {
      field: 'nominationNo',
      headerName: 'Nomination No',
      flex: 1,
      minWidth: 150,
      renderCell: (params: GridRenderCellParams) => (
        <Typography variant="body2" sx={{ fontWeight: 700, color: '#0A3B82' }}>
          {params.value || `NOM-${params.row.nominationId}`}
        </Typography>
      ),
    },
    {
      field: 'category',
      headerName: 'Category',
      flex: 1.2,
      minWidth: 160,
      renderCell: (params: GridRenderCellParams) => (
        <Chip
          icon={<AwardIcon sx={{ fontSize: 15 }} />}
          label={params.value || 'N/A'}
          size="small"
          sx={{
            borderColor: '#E2E8F0',
            border: '1px solid',
            fontWeight: 600,
            fontSize: '0.75rem',
            bgcolor: '#FAFAFA',
            color: '#334155',
            '& .MuiChip-icon': { color: '#64748B' },
          }}
        />
      ),
    },
    {
      field: 'employeeNo',
      headerName: 'Employee No',
      flex: 1,
      minWidth: 130,
      renderCell: (params: GridRenderCellParams) => (
        <Typography variant="body2" sx={{ color: '#64748B', fontWeight: 500 }}>
          {params.value || 'N/A'}
        </Typography>
      ),
    },
    {
      field: 'employeeName',
      headerName: 'Employee Name',
      flex: 1.3,
      minWidth: 190,
      renderCell: (params: GridRenderCellParams) => {
        const name = String(params.value || 'N/A');
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <Avatar
              sx={{
                width: 30,
                height: 30,
                fontSize: '0.8rem',
                fontWeight: 700,
                bgcolor: getAvatarColor(name),
              }}
            >
              {name[0]?.toUpperCase()}
            </Avatar>
            <Typography variant="body2" sx={{ fontWeight: 600, color: '#0F172A' }}>
              {name}
            </Typography>
          </Box>
        );
      },
    },
    {
      field: 'department',
      headerName: 'Department',
      flex: 1.1,
      minWidth: 150,
      renderCell: (params: GridRenderCellParams) => (
        <Typography variant="body2" sx={{ color: '#475569' }}>
          {params.value || 'N/A'}
        </Typography>
      ),
    },
    {
      field: 'designation',
      headerName: 'Designation',
      flex: 1.1,
      minWidth: 160,
      renderCell: (params: GridRenderCellParams) => (
        <Typography variant="body2" sx={{ color: '#475569' }}>
          {params.value || 'N/A'}
        </Typography>
      ),
    },
    {
      field: 'submittedDate',
      headerName: 'Submitted Date',
      flex: 1,
      minWidth: 140,
      valueGetter: (_, row) => {
        const rawDate = row.submittedDate || row.createdDate;
        return rawDate ? dayjs(rawDate).format('DD-MM-YYYY') : 'N/A';
      },
      renderCell: (params: GridRenderCellParams) => (
        <Typography variant="body2" sx={{ color: '#64748B', fontVariantNumeric: 'tabular-nums' }}>
          {params.value}
        </Typography>
      ),
    },
  ];

  const cboSpecificColumns: GridColDef[] = [
    {
      field: 'betReviewDate',
      headerName: 'Review Date',
      flex: 1,
      minWidth: 150,
      valueGetter: (_, row) =>
        row.betReviewDate ? dayjs(row.betReviewDate).format('DD-MM-YYYY') : 'N/A',
      renderCell: (params: GridRenderCellParams) => (
        <Typography variant="body2" sx={{ color: '#64748B', fontVariantNumeric: 'tabular-nums' }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: 'betReviewedBy',
      headerName: 'Reviewed By',
      flex: 1.1,
      minWidth: 160,
      valueGetter: (_, row) => row.betReviewedBy,
      renderCell: (params: GridRenderCellParams) => (
        <Typography variant="body2" sx={{ color: '#475569', fontWeight: 500 }}>
          {params.value}
        </Typography>
      ),
    },
  ];

  const tailColumns: GridColDef[] = [
    {
      field: 'status',
      headerName: 'Status',
      flex: 1.1,
      minWidth: 160,
      renderCell: (params: GridRenderCellParams) => {
        const style = getStatusStyle(params.value);
        return (
          <Chip
            icon={style.icon}
            label={style.label}
            size="small"
            sx={{
              fontWeight: 700,
              fontSize: '0.75rem',
              bgcolor: style.bg,
              color: style.color,
              border: `1px solid ${style.border}`,
              '& .MuiChip-icon': { color: style.color },
              px: 0.5,
            }}
          />
        );
      },
    },
    {
      field: 'actions',
      headerName: 'Action',
      flex: 0.9,
      minWidth: 120,
      sortable: false,
      filterable: false,
      renderCell: (params: GridRenderCellParams) => (
        <Tooltip title={roleMode === 'CBO' ? 'View nomination details' : 'Review this nomination'}>
          <Button
            variant="contained"
            size="small"
            startIcon={roleMode === 'CBO' ? <ViewIcon sx={{ fontSize: 16 }} /> : <ReviewIcon sx={{ fontSize: 16 }} />}
            onClick={() => onActionClick(params.row)}
            sx={{
              textTransform: 'none',
              borderRadius: 2,
              fontWeight: 700,
              fontSize: '0.8rem',
              px: 1.75,
              boxShadow: 'none',
              bgcolor: '#0A3B82',
              '&:hover': { bgcolor: '#072A66', boxShadow: '0 2px 6px rgba(10,59,130,0.25)' },
            }}
          >
            {roleMode === 'CBO' ? 'View' : 'Review'}
          </Button>
        </Tooltip>
      ),
    },
  ];

  const columns: GridColDef[] = [
    ...baseColumns,
    ...(roleMode === 'CBO' ? cboSpecificColumns : []),
    ...tailColumns,
  ];

  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: 3,
        border: '1px solid #E2E8F0',
        bgcolor: '#FFFFFF',
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
        overflow: 'hidden',
      }}
    >
      <Box sx={{ height: 640, width: '100%' }}>
        {isLoading ? (
          <Box sx={{ p: 3 }}>
            <Skeleton variant="rectangular" height={44} sx={{ mb: 2, borderRadius: 2 }} />
            {[...Array(8)].map((_, i) => (
              <Skeleton key={i} variant="rectangular" height={54} sx={{ mb: 1, borderRadius: 1.5 }} />
            ))}
          </Box>
        ) : isError ? (
          <Box sx={{ p: 6, textAlign: 'center' }}>
            <Alert severity="error" sx={{ maxWidth: 500, mx: 'auto', borderRadius: 2 }}>
              Failed to load nominations from server. Please check connection or endpoint.
            </Alert>
            {onRetry && (
              <Button
                variant="contained"
                onClick={onRetry}
                sx={{
                  mt: 2,
                  textTransform: 'none',
                  fontWeight: 700,
                  borderRadius: 2,
                  bgcolor: '#0A3B82',
                  '&:hover': { bgcolor: '#072A66' },
                }}
              >
                Retry
              </Button>
            )}
          </Box>
        ) : (
          <DataGrid
            rows={nominations}
            getRowId={(row: NominationRow) => row.nominationId || row.nominationNo || Math.random()}
            columns={columns}
            paginationModel={paginationModel}
            onPaginationModelChange={setPaginationModel}
            pageSizeOptions={[5, 10, 25, 50]}
            disableRowSelectionOnClick
            rowHeight={64}
            slots={{
              toolbar: () => <CustomToolbar recordCount={nominations.length} />,
              noRowsOverlay: EmptyState,
            }}
            sx={{
              border: 'none',
              fontFamily: 'inherit',
              '& .MuiDataGrid-columnHeaders': {
                bgcolor: '#F8FAFC',
                color: '#64748B',
                fontWeight: 700,
                fontSize: '0.75rem',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
                borderBottom: '1px solid #E2E8F0',
              },
              '& .MuiDataGrid-columnHeaderTitle': {
                fontWeight: 700,
              },
              '& .MuiDataGrid-cell': {
                borderBottom: '1px solid #F1F5F9',
                display: 'flex',
                alignItems: 'center',
              },
              '& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within': {
                outline: 'none',
              },
              '& .MuiDataGrid-row': {
                transition: 'background-color 0.15s ease',
              },
              '& .MuiDataGrid-row:hover': {
                bgcolor: '#F8FAFC',
              },
              '& .MuiDataGrid-footerContainer': {
                borderTop: '1px solid #E2E8F0',
                bgcolor: '#FAFBFC',
              },
              '& .MuiDataGrid-virtualScroller': {
                // thin custom scrollbar
                '&::-webkit-scrollbar': { width: 6, height: 6 },
                '&::-webkit-scrollbar-thumb': {
                  backgroundColor: '#CBD5E1',
                  borderRadius: 10,
                },
                '&::-webkit-scrollbar-track': { background: 'transparent' },
              },
            }}
          />
        )}
      </Box>
    </Card>
  );
};