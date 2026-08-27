import React, { useMemo } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  Avatar,
  Skeleton,
  Alert,
} from '@mui/material';
import {
  ArrowForward,
  Description as TotalIcon,
  CheckCircle as ShortlistedIcon,
  HourglassTop as PendingIcon,
  Cancel as RejectedIcon,
  EmojiEvents as CategoryIcon,
} from '@mui/icons-material';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { getAllNominationsDept } from '../ApiService/awardApi';
import { getUserDept } from '../ApiService/axios';
import { type NominationRow } from '../components/NominationTable';

/* ---------------- Status Helpers ---------------- */

const STATUS_COLORS: Record<string, string> = {
  Shortlisted: '#10B981',
  'Not Shortlisted': '#EF4444',
  Submitted: '#F59E0B',
};

const getStatusColor = (status?: string) => {
  const upper = (status || '').toUpperCase();
  if (upper === 'SHORTLISTED') return STATUS_COLORS.Shortlisted;
  if (upper === 'NOT SHORTLISTED') return STATUS_COLORS['Not Shortlisted'];
  return STATUS_COLORS.Submitted;
};

const getStatusChip = (status?: string) => {
  const upper = (status || '').toUpperCase();
  const config =
    upper === 'SHORTLISTED'
      ? { bg: '#ECFDF5', text: '#047857' }
      : upper === 'NOT SHORTLISTED'
      ? { bg: '#FEF2F2', text: '#B91C1C' }
      : { bg: '#FFFBEB', text: '#B45309' };

  return (
    <Chip
      label={status || 'Submitted'}
      size="small"
      sx={{
        backgroundColor: config.bg,
        color: config.text,
        fontWeight: 700,
        fontSize: '0.72rem',
        borderRadius: 1.5,
        px: 0.5,
      }}
    />
  );
};

/* ---------------- Avatar Color Helper ---------------- */

const AVATAR_PALETTE = ['#2563EB', '#DB2777', '#059669', '#D97706', '#7C3AED', '#0891B2'];
const getAvatarColor = (name?: string) => {
  if (!name) return AVATAR_PALETTE[0];
  const hash = name.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
};

const CATEGORY_COLORS = ['#0A3B82', '#E11D48', '#059669', '#7C3AED', '#D97706', '#0891B2'];

/* ---------------- KPI Card ---------------- */

interface StatCardProps {
  label: string;
  count: number;
  icon: React.ReactNode;
  color: string;
  bg: string;
}

const StatCard: React.FC<StatCardProps> = ({ label, count, icon, color, bg }) => (
  <Card sx={{ border: '1px solid #E2E8F0', boxShadow: '0px 1px 3px rgba(0,0,0,0.05)', borderRadius: 3, height: '100%' }}>
    <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
        <Typography variant="body2" sx={{ color: '#475569', fontWeight: 600 }}>
          {label}
        </Typography>
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: bg,
            color,
          }}
        >
          {icon}
        </Box>
      </Box>
      <Typography variant="h3" sx={{ fontWeight: 800, color: '#0F172A', fontSize: '2rem' }}>
        {count}
      </Typography>
    </CardContent>
  </Card>
);

/* ---------------- Chart Card ---------------- */

const ChartCard: React.FC<{ title: string; children: React.ReactNode; height?: number }> = ({
  title,
  children,
  height = 280,
}) => (
  <Card sx={{ border: '1px solid #E2E8F0', borderRadius: 3, p: 3, height: '100%' }}>
    <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#0F172A', mb: 2 }}>
      {title}
    </Typography>
    <Box sx={{ height }}>{children}</Box>
  </Card>
);

/* ---------------- Main Dashboard ---------------- */

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();

  const dept = getUserDept();

  const {
    data: nominations = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['dashboard-nominations', dept],
    queryFn: () => getAllNominationsDept(dept),
    enabled: !!dept,
    staleTime: 1000 * 60 * 5,
  });

  const list: NominationRow[] = Array.isArray(nominations) ? nominations : [];

  const stats = useMemo(() => {
    const total = list.length;
    const shortlisted = list.filter((n) => (n.status || '').toUpperCase() === 'SHORTLISTED').length;
    const pending = list.filter((n) => {
      const s = (n.status || '').toUpperCase();
      return s === 'SUBMITTED' || s === '';
    }).length;
    const notShortlisted = list.filter((n) => (n.status || '').toUpperCase() === 'NOT SHORTLISTED').length;
    return [
      { label: 'Total Nominations', count: total, icon: <TotalIcon sx={{ fontSize: 18 }} />, color: '#0A3B82', bg: '#EFF6FF' },
      { label: 'Shortlisted', count: shortlisted, icon: <ShortlistedIcon sx={{ fontSize: 18 }} />, color: '#059669', bg: '#ECFDF5' },
      { label: 'Pending Review', count: pending, icon: <PendingIcon sx={{ fontSize: 18 }} />, color: '#B45309', bg: '#FFFBEB' },
      { label: 'Not Shortlisted', count: notShortlisted, icon: <RejectedIcon sx={{ fontSize: 18 }} />, color: '#B91C1C', bg: '#FEF2F2' },
    ];
  }, [list]);

  const statusData = useMemo(() => {
    const counts: Record<string, number> = {};
    list.forEach((n) => {
      const status = n.status || 'Submitted';
      counts[status] = (counts[status] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [list]);

  const categoryData = useMemo(() => {
    const counts: Record<string, number> = {};
    list.forEach((n) => {
      const cat = n.category || 'Uncategorized';
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [list]);

  const recentActivity = useMemo(() => {
    return [...list]
      .sort((a, b) => {
        const dateA = new Date(a.submittedDate || a.createdDate || 0).getTime();
        const dateB = new Date(b.submittedDate || b.createdDate || 0).getTime();
        return dateB - dateA;
      })
      .slice(0, 8);
  }, [list]);

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, display: 'flex', flexDirection: 'column', gap: 4 }}>

      {/* Header
      <Box>
        <Typography variant="h5" sx={{ fontWeight: 800, color: '#0F172A' }}>
          Dashboard
        </Typography>
        <Typography variant="body2" sx={{ color: '#64748B', mt: 0.5 }}>
          Nomination overview{dept ? ` for ${dept} department` : ''}.
        </Typography>
      </Box> */}

      {isError && (
        <Alert severity="error" sx={{ borderRadius: 2 }}>
          Failed to load dashboard data.{' '}
          <Button size="small" onClick={() => refetch()} sx={{ ml: 1, textTransform: 'none' }}>
            Retry
          </Button>
        </Alert>
      )}

      {/* 1. KPI Row */}
      <Grid container spacing={3}>
        {isLoading
          ? [...Array(4)].map((_, idx) => (
              <Grid size={{ xs: 12, sm: 6, md: 3 }} key={idx}>
                <Skeleton variant="rectangular" height={110} sx={{ borderRadius: 3 }} />
              </Grid>
            ))
          : stats.map((stat, idx) => (
              <Grid size={{ xs: 12, sm: 6, md: 3 }} key={idx}>
                <StatCard {...stat} />
              </Grid>
            ))}
      </Grid>

      {/* 2. Charts Row */}
      {isLoading ? (
        <Grid container spacing={3}>
          {[...Array(2)].map((_, i) => (
            <Grid key={i} size={{ xs: 12, md: 6 }}>
              <Skeleton variant="rectangular" height={340} sx={{ borderRadius: 3 }} />
            </Grid>
          ))}
        </Grid>
      ) : list.length > 0 ? (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 5 }}>
            <ChartCard title="Status Breakdown">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="45%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={2}
                    label={({ value }) => value}
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={index} fill={getStatusColor(entry.name)} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                  <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>
          </Grid>

          <Grid size={{ xs: 12, md: 7 }}>
            <ChartCard title="Nominations by Category">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-15} textAnchor="end" height={50} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <RechartsTooltip />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={36}>
                    {categoryData.map((_, index) => (
                      <Cell key={index} fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </Grid>
        </Grid>
      ) : null}

      {/* 3. Recent Activity — full width */}
      <Card sx={{ border: '1px solid #E2E8F0', p: 3, borderRadius: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#0F172A' }}>
            Recent Activity
          </Typography>
          <Button
            variant="text"
            endIcon={<ArrowForward fontSize="small" />}
            onClick={() => navigate('/mis-report')}
            sx={{ textTransform: 'none', color: '#475569', fontWeight: 600, '&:hover': { background: 'transparent', color: '#0F172A' } }}
          >
            View all
          </Button>
        </Box>

        {isLoading ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} variant="rectangular" height={48} sx={{ borderRadius: 1 }} />
            ))}
          </Box>
        ) : recentActivity.length === 0 ? (
          <Box sx={{ py: 6, textAlign: 'center' }}>
            <Typography variant="body2" sx={{ color: '#94A3B8', fontWeight: 600 }}>
              No nominations submitted yet.
            </Typography>
          </Box>
        ) : (
          <TableContainer>
            <Table sx={{ minWidth: 600 }} aria-label="recent nominations activity tracking table">
              <TableHead>
                <TableRow sx={{ '& th': { borderBottom: '1px solid #F1F5F9', color: '#94A3B8', fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.03em', px: 1, py: 1.5 } }}>
                  <TableCell>Nomination No</TableCell>
                  <TableCell>Nominee</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Submitted</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {recentActivity.map((row) => (
                  <TableRow
                    key={row.nominationId || row.nominationNo}
                    sx={{
                      '&:last-child td': { border: 0 },
                      '& td': { borderBottom: '1px solid #F1F5F9', px: 1, py: 1.5 },
                      '&:hover': { bgcolor: '#F8FAFC' },
                    }}
                  >
                    <TableCell sx={{ color: '#0A3B82', fontWeight: 700, fontSize: '0.85rem' }}>
                      {row.nominationNo || `NOM-${row.nominationId}`}
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Avatar sx={{ width: 26, height: 26, fontSize: '0.7rem', fontWeight: 700, bgcolor: getAvatarColor(row.employeeName) }}>
                          {row.employeeName?.[0]?.toUpperCase() || 'E'}
                        </Avatar>
                        <Typography sx={{ color: '#0F172A', fontWeight: 600, fontSize: '0.85rem' }}>
                          {row.employeeName || 'N/A'}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ color: '#334155', fontSize: '0.85rem' }}>{row.category || 'N/A'}</TableCell>
                    <TableCell sx={{ color: '#64748B', fontSize: '0.85rem' }}>
                      {row.submittedDate || row.createdDate
                        ? dayjs(row.submittedDate || row.createdDate).format('DD-MM-YYYY')
                        : 'N/A'}
                    </TableCell>
                    <TableCell>{getStatusChip(row.status)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>
    </Box>
  );
};