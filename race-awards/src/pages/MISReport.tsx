// pages/MISReport.tsx
import React, { useMemo, useRef, useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Button,
  Chip,
  useTheme,
  Skeleton,
  Alert,
  MenuItem,
  TextField,
  InputAdornment,
} from '@mui/material';
import {
  FileDownload as ExcelIcon,
  PictureAsPdf as PdfIcon,
  Groups as TotalIcon,
  CheckCircle as ShortlistedIcon,
  Cancel as RejectedIcon,
  HourglassTop as PendingIcon,
  Assessment as ReportIcon,
  FilterAlt as FilterIcon,
  RestartAlt as ResetIcon,
  TableChart as TableIcon,
  Search as SearchIcon,
} from '@mui/icons-material';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { useQuery } from '@tanstack/react-query';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { getAllNominations } from '../ApiService/awardApi';
import { NominationTable, type NominationRow } from '../components/NominationTable';

/* ---------------- Types ---------------- */

interface DeptBreakdownRow {
  department: string;
  total: number;
  shortlisted: number;
  notShortlisted: number;
  pending: number;
}

interface CategoryBreakdownRow {
  category: string;
  total: number;
  shortlisted: number;
  notShortlisted: number;
  pending: number;
}

/* ---------------- Constants ---------------- */

const STATUS_COLORS: Record<string, string> = {
  Shortlisted: '#10B981',
  'Not Shortlisted': '#EF4444',
  Submitted: '#F59E0B',
};

const CATEGORY_COLORS = ['#0A3B82', '#E11D48', '#059669', '#7C3AED', '#D97706', '#0891B2'];

const QUARTER_OPTIONS = ['Q1', 'Q2', 'Q3', 'Q4'];
const STATUS_OPTIONS = ['Submitted', 'Shortlisted', 'Not Shortlisted'];

const getStatusColor = (status?: string) => {
  const upper = (status || '').toUpperCase();
  if (upper === 'SHORTLISTED') return STATUS_COLORS.Shortlisted;
  if (upper === 'NOT SHORTLISTED') return STATUS_COLORS['Not Shortlisted'];
  if (upper === 'SUBMITTED' || upper === '') return STATUS_COLORS.Submitted;
  return '#94A3B8';
};

/* ---------------- KPI Card ---------------- */

interface KpiCardProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  bg: string;
}

const KpiCard: React.FC<KpiCardProps> = ({ label, value, icon, color, bg }) => (
  <Paper
    elevation={0}
    sx={{
      p: 2.5,
      borderRadius: 3,
      border: '1px solid #E2E8F0',
      display: 'flex',
      alignItems: 'center',
      gap: 2,
      height: '100%',
    }}
  >
    <Box
      sx={{
        width: 48,
        height: 48,
        borderRadius: 2.5,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: bg,
        color,
        flexShrink: 0,
      }}
    >
      {icon}
    </Box>
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 800, color: '#0F172A', lineHeight: 1.2 }}>
        {value}
      </Typography>
      <Typography variant="body2" sx={{ color: '#64748B', fontWeight: 600, fontSize: '0.8rem' }}>
        {label}
      </Typography>
    </Box>
  </Paper>
);

/* ---------------- Chart Card Wrapper ---------------- */

const ChartCard: React.FC<{ title: string; children: React.ReactNode; height?: number }> = ({
  title,
  children,
  height = 320,
}) => (
  <Paper
    elevation={0}
    sx={{
      p: 2.5,
      borderRadius: 3,
      border: '1px solid #E2E8F0',
      height: '100%',
    }}
  >
    <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#0F172A', mb: 2 }}>
      {title}
    </Typography>
    <Box sx={{ height }}>{children}</Box>
  </Paper>
);

/* ---------------- Reusable Summary Table ---------------- */

interface SummaryTableProps {
  title: string;
  rows: { label: string; total: number; shortlisted: number; notShortlisted: number; pending: number }[];
  firstColumnLabel: string;
}

const BreakdownSummaryTable: React.FC<SummaryTableProps> = ({ title, rows, firstColumnLabel }) => (
  <Paper elevation={0} sx={{ p: 2.5, mb: 3, borderRadius: 3, border: '1px solid #E2E8F0' }}>
    <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#0F172A', mb: 2 }}>
      {title}
    </Typography>
    <Box sx={{ overflowX: 'auto' }}>
      <Box
        component="table"
        sx={{
          width: '100%',
          borderCollapse: 'collapse',
          '& th, & td': {
            textAlign: 'left',
            padding: '10px 14px',
            fontSize: '0.82rem',
            borderBottom: '1px solid #F1F5F9',
          },
          '& th': {
            color: '#64748B',
            fontWeight: 700,
            textTransform: 'uppercase',
            fontSize: '0.7rem',
            letterSpacing: '0.03em',
            bgcolor: '#F8FAFC',
          },
        }}
      >
        <thead>
          <tr>
            <th>{firstColumnLabel}</th>
            <th style={{ textAlign: 'right' }}>Total</th>
            <th style={{ textAlign: 'right' }}>Shortlisted</th>
            <th style={{ textAlign: 'right' }}>Not Shortlisted</th>
            <th style={{ textAlign: 'right' }}>Pending</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <td style={{ fontWeight: 600, color: '#0F172A' }}>{row.label}</td>
              <td style={{ textAlign: 'right', fontWeight: 700, color: '#0A3B82' }}>{row.total}</td>
              <td style={{ textAlign: 'right', color: '#059669', fontWeight: 600 }}>{row.shortlisted}</td>
              <td style={{ textAlign: 'right', color: '#DC2626', fontWeight: 600 }}>{row.notShortlisted}</td>
              <td style={{ textAlign: 'right', color: '#B45309', fontWeight: 600 }}>{row.pending}</td>
            </tr>
          ))}
        </tbody>
      </Box>
    </Box>
  </Paper>
);

/* ---------------- Main Page ---------------- */

export default function MISReport() {
  const theme = useTheme();
  const reportRef = useRef<HTMLDivElement>(null);

  // Period filter (drives KPIs + charts + table)
  const [fyFilter, setFyFilter] = useState('');
  const [quarterFilter, setQuarterFilter] = useState('');

  // Table-only filters
  const [categoryFilter, setCategoryFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [empNoFilter, setEmpNoFilter] = useState('');
  const [empNameFilter, setEmpNameFilter] = useState('');

  const {
    data: nominations = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['mis-nominations'],
    queryFn: getAllNominations,
    staleTime: 1000 * 60 * 5,
  });

  const allRows: NominationRow[] = Array.isArray(nominations) ? nominations : [];

  // Distinct FY / Category / Department values present in the data, for dropdowns
  const fyOptions = useMemo(() => {
    const set = new Set(allRows.map((n) => n.fy).filter(Boolean) as string[]);
    return Array.from(set).sort().reverse();
  }, [allRows]);

  const categoryOptions = useMemo(() => {
    const set = new Set(allRows.map((n) => n.category).filter(Boolean) as string[]);
    return Array.from(set).sort();
  }, [allRows]);

  const departmentOptions = useMemo(() => {
    const set = new Set(allRows.map((n) => n.department).filter(Boolean) as string[]);
    return Array.from(set).sort();
  }, [allRows]);

  // Period-filtered dataset — drives KPIs and charts
  const list: NominationRow[] = useMemo(() => {
    return allRows.filter((n) => {
      const matchFy = !fyFilter || n.fy === fyFilter;
      const matchQuarter = !quarterFilter || n.quarter === quarterFilter;
      return matchFy && matchQuarter;
    });
  }, [allRows, fyFilter, quarterFilter]);

  // Table dataset — period filter + table-specific filters layered on top
  const filteredTableRows: NominationRow[] = useMemo(() => {
    return list.filter((n) => {
      const matchCategory = !categoryFilter || n.category === categoryFilter;
      const matchDepartment = !departmentFilter || n.department === departmentFilter;
      const matchStatus = !statusFilter || n.status === statusFilter;
      const matchEmpNo = !empNoFilter || n.employeeNo?.toLowerCase().includes(empNoFilter.toLowerCase());
      const matchEmpName = !empNameFilter || n.employeeName?.toLowerCase().includes(empNameFilter.toLowerCase());
      return matchCategory && matchDepartment && matchStatus && matchEmpNo && matchEmpName;
    });
  }, [list, categoryFilter, departmentFilter, statusFilter, empNoFilter, empNameFilter]);

  const handleResetPeriodFilters = () => {
    setFyFilter('');
    setQuarterFilter('');
  };

  const handleResetTableFilters = () => {
    setCategoryFilter('');
    setDepartmentFilter('');
    setStatusFilter('');
    setEmpNoFilter('');
    setEmpNameFilter('');
  };

  /* ---- Aggregations (based on period-filtered `list`) ---- */

  const kpis = useMemo(() => {
    const total = list.length;
    const shortlisted = list.filter((n) => (n.status || '').toUpperCase() === 'SHORTLISTED').length;
    const notShortlisted = list.filter((n) => (n.status || '').toUpperCase() === 'NOT SHORTLISTED').length;
    const pending = list.filter((n) => {
      const s = (n.status || '').toUpperCase();
      return s === 'SUBMITTED' || s === '';
    }).length;
    return { total, shortlisted, notShortlisted, pending };
  }, [list]);

  const categoryData = useMemo(() => {
    const counts: Record<string, number> = {};
    list.forEach((n) => {
      const cat = n.category || 'Uncategorized';
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [list]);

  const statusData = useMemo(() => {
    const counts: Record<string, number> = {};
    list.forEach((n) => {
      const status = n.status || 'Submitted';
      counts[status] = (counts[status] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [list]);

  // Department-wise breakdown: total, shortlisted, not shortlisted, pending — per department
  const departmentBreakdown: DeptBreakdownRow[] = useMemo(() => {
    const map: Record<string, DeptBreakdownRow> = {};

    list.forEach((n) => {
      const dept = n.department || 'Unassigned';
      if (!map[dept]) {
        map[dept] = { department: dept, total: 0, shortlisted: 0, notShortlisted: 0, pending: 0 };
      }
      map[dept].total += 1;

      const status = (n.status || '').toUpperCase();
      if (status === 'SHORTLISTED') {
        map[dept].shortlisted += 1;
      } else if (status === 'NOT SHORTLISTED') {
        map[dept].notShortlisted += 1;
      } else {
        map[dept].pending += 1;
      }
    });

    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [list]);

  // Category-wise breakdown: total, shortlisted, not shortlisted, pending — per category
  const categoryBreakdown: CategoryBreakdownRow[] = useMemo(() => {
    const map: Record<string, CategoryBreakdownRow> = {};

    list.forEach((n) => {
      const cat = n.category || 'Uncategorized';
      if (!map[cat]) {
        map[cat] = { category: cat, total: 0, shortlisted: 0, notShortlisted: 0, pending: 0 };
      }
      map[cat].total += 1;

      const status = (n.status || '').toUpperCase();
      if (status === 'SHORTLISTED') {
        map[cat].shortlisted += 1;
      } else if (status === 'NOT SHORTLISTED') {
        map[cat].notShortlisted += 1;
      } else {
        map[cat].pending += 1;
      }
    });

    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [list]);

  /* ---- Excel Export (exports current table view, respecting all filters) ---- */

  const handleExportExcel = () => {
    const exportRows = filteredTableRows.map((item) => ({
      'Nomination No': item.nominationNo || item.nominationId,
      Category: item.category || '',
      'Employee No': item.employeeNo || '',
      'Employee Name': item.employeeName || '',
      Department: item.department || '',
      Designation: item.designation || '',
      FY: item.fy || '',
      Quarter: item.quarter || '',
      Status: item.status || 'Submitted',
      'Submitted Date': item.submittedDate || item.createdDate || '',
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportRows);
    const workbook = XLSX.utils.book_new();
    const sheetName = quarterFilter || fyFilter ? 'Quarterly MIS Report' : 'MIS Report';
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

    // Department-wise summary sheet
    const deptSheetRows = departmentBreakdown.map((row) => ({
      Department: row.department,
      Total: row.total,
      Shortlisted: row.shortlisted,
      'Not Shortlisted': row.notShortlisted,
      Pending: row.pending,
    }));
    const deptWorksheet = XLSX.utils.json_to_sheet(deptSheetRows);
    XLSX.utils.book_append_sheet(workbook, deptWorksheet, 'Department Summary');

    // Category-wise summary sheet
    const catSheetRows = categoryBreakdown.map((row) => ({
      Category: row.category,
      Total: row.total,
      Shortlisted: row.shortlisted,
      'Not Shortlisted': row.notShortlisted,
      Pending: row.pending,
    }));
    const catWorksheet = XLSX.utils.json_to_sheet(catSheetRows);
    XLSX.utils.book_append_sheet(workbook, catWorksheet, 'Category Summary');

    worksheet['!cols'] = [
      { wch: 18 }, { wch: 20 }, { wch: 15 }, { wch: 25 },
      { wch: 20 }, { wch: 22 }, { wch: 12 }, { wch: 10 }, { wch: 16 }, { wch: 16 },
    ];

    const suffix = [fyFilter, quarterFilter].filter(Boolean).join('_') || 'All';
    XLSX.writeFile(workbook, `MIS_Report_${suffix}_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  /* ---- PDF Export (exports current table view, respecting all filters) ---- */

  const handleExportPdf = () => {
    const doc = new jsPDF({ orientation: 'landscape' });

    const periodLabel = [fyFilter, quarterFilter].filter(Boolean).join(' — ') || 'All Periods';

    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('MIS Report — Award Nominations', 14, 16);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Period: ${periodLabel}`, 14, 22);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 27);

    doc.setFontSize(11);
    doc.text(
      `Total: ${kpis.total}   Shortlisted: ${kpis.shortlisted}   Pending (Submitted): ${kpis.pending}   Not Shortlisted: ${kpis.notShortlisted}`,
      14,
      34
    );

    autoTable(doc, {
      startY: 40,
      head: [['Nomination No', 'Category', 'Employee No', 'Employee Name', 'Department', 'FY', 'Qtr', 'Status']],
      body: filteredTableRows.map((item) => [
        item.nominationNo || String(item.nominationId || ''),
        item.category || '',
        item.employeeNo || '',
        item.employeeName || '',
        item.department || '',
        item.fy || '',
        item.quarter || '',
        item.status || 'Submitted',
      ]),
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: [10, 59, 130], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [248, 250, 252] },
    });

    // Department-wise summary page
    doc.addPage();
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Department-wise Summary', 14, 16);

    autoTable(doc, {
      startY: 22,
      head: [['Department', 'Total', 'Shortlisted', 'Not Shortlisted', 'Pending']],
      body: departmentBreakdown.map((row) => [
        row.department,
        String(row.total),
        String(row.shortlisted),
        String(row.notShortlisted),
        String(row.pending),
      ]),
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [10, 59, 130], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [248, 250, 252] },
    });

    // Category-wise summary page
    doc.addPage();
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Category-wise Summary', 14, 16);

    autoTable(doc, {
      startY: 22,
      head: [['Category', 'Total', 'Shortlisted', 'Not Shortlisted', 'Pending']],
      body: categoryBreakdown.map((row) => [
        row.category,
        String(row.total),
        String(row.shortlisted),
        String(row.notShortlisted),
        String(row.pending),
      ]),
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [10, 59, 130], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [248, 250, 252] },
    });

    const suffix = [fyFilter, quarterFilter].filter(Boolean).join('_') || 'All';
    doc.save(`MIS_Report_${suffix}_${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box ref={reportRef}>
        {/* Header */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', sm: 'center' },
            gap: 2,
            mb: 3,
          }}
        >
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <ReportIcon sx={{ color: '#0A3B82', fontSize: 26 }} />
              <Typography variant="h5" sx={{ fontWeight: 800, color: '#0F172A' }}>
                MIS Report
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ color: '#64748B', mt: 0.5 }}>
              Organization-wide nomination overview across all departments.
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', gap: 1.25 }}>
            <Button
              variant="outlined"
              startIcon={<ExcelIcon />}
              onClick={handleExportExcel}
              disabled={isLoading || filteredTableRows.length === 0}
              sx={{ textTransform: 'none', fontWeight: 700, borderRadius: 2, borderColor: '#CBD5E1', color: '#334155' }}
            >
              Export Excel
            </Button>
            <Button
              variant="contained"
              startIcon={<PdfIcon />}
              onClick={handleExportPdf}
              disabled={isLoading || filteredTableRows.length === 0}
              sx={{
                textTransform: 'none',
                fontWeight: 700,
                borderRadius: 2,
                bgcolor: '#0A3B82',
                boxShadow: 'none',
                '&:hover': { bgcolor: '#072A66' },
              }}
            >
              Export PDF
            </Button>
          </Box>
        </Box>

        {/* Quarterly / FY Filter Bar */}
        <Paper
          elevation={0}
          sx={{
            p: 2,
            mb: 3,
            borderRadius: 3,
            border: '1px solid #E2E8F0',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: '#0A3B82' }}>
            <FilterIcon sx={{ fontSize: 20 }} />
            <Typography variant="body2" sx={{ fontWeight: 700, color: '#0F172A' }}>
              Filter by Period
            </Typography>
          </Box>

          <TextField
            select
            size="small"
            label="Financial Year"
            value={fyFilter}
            onChange={(e) => setFyFilter(e.target.value)}
            sx={{ minWidth: 180 }}
          >
            <MenuItem value="">All Years</MenuItem>
            {fyOptions.map((fy) => (
              <MenuItem key={fy} value={fy}>{fy}</MenuItem>
            ))}
          </TextField>

          <TextField
            select
            size="small"
            label="Quarter"
            value={quarterFilter}
            onChange={(e) => setQuarterFilter(e.target.value)}
            sx={{ minWidth: 140 }}
          >
            <MenuItem value="">All Quarters</MenuItem>
            {QUARTER_OPTIONS.map((q) => (
              <MenuItem key={q} value={q}>{q}</MenuItem>
            ))}
          </TextField>

          {(fyFilter || quarterFilter) && (
            <Button
              size="small"
              startIcon={<ResetIcon />}
              onClick={handleResetPeriodFilters}
              sx={{ textTransform: 'none', fontWeight: 600, color: '#64748B' }}
            >
              Clear
            </Button>
          )}

          <Box sx={{ ml: 'auto' }}>
            <Chip
              label={`Showing ${list.length} of ${allRows.length} nomination(s)`}
              size="small"
              sx={{ bgcolor: '#F0F9FF', color: '#0369A1', fontWeight: 600, fontSize: '0.75rem' }}
            />
          </Box>
        </Paper>

        {isError && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            Failed to load MIS data.{' '}
            <Button size="small" onClick={() => refetch()} sx={{ ml: 1, textTransform: 'none' }}>
              Retry
            </Button>
          </Alert>
        )}

        {/* KPI Cards */}
        <Grid container spacing={2.5} sx={{ mb: 3 }}>
          {isLoading ? (
            [...Array(4)].map((_, i) => (
              <Grid key={i} size={{ xs: 12, sm: 6, md: 3 }}>
                <Skeleton variant="rectangular" height={88} sx={{ borderRadius: 3 }} />
              </Grid>
            ))
          ) : (
            <>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <KpiCard label="Total Nominations" value={kpis.total} icon={<TotalIcon />} color="#0A3B82" bg="#EFF6FF" />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <KpiCard label="Shortlisted" value={kpis.shortlisted} icon={<ShortlistedIcon />} color="#059669" bg="#ECFDF5" />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <KpiCard label="Pending (Submitted)" value={kpis.pending} icon={<PendingIcon />} color="#B45309" bg="#FFFBEB" />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <KpiCard label="Not Shortlisted" value={kpis.notShortlisted} icon={<RejectedIcon />} color="#B91C1C" bg="#FEF2F2" />
              </Grid>
            </>
          )}
        </Grid>

        {/* Charts */}
        {isLoading ? (
          <Grid container spacing={2.5} sx={{ mb: 3 }}>
            {[...Array(3)].map((_, i) => (
              <Grid key={i} size={{ xs: 12, md: 4 }}>
                <Skeleton variant="rectangular" height={380} sx={{ borderRadius: 3 }} />
              </Grid>
            ))}
          </Grid>
        ) : list.length === 0 ? (
          <Paper
            elevation={0}
            sx={{ p: 6, textAlign: 'center', borderRadius: 3, border: '1px solid #E2E8F0', mb: 3 }}
          >
            <Typography variant="body1" sx={{ fontWeight: 700, color: '#475569' }}>
              No nominations found for this period
            </Typography>
            <Typography variant="body2" sx={{ color: '#94A3B8', mt: 0.5 }}>
              Try a different Financial Year or Quarter.
            </Typography>
          </Paper>
        ) : (
          <Grid container spacing={2.5} sx={{ mb: 3 }}>
            {/* Category-wise */}
            <Grid size={{ xs: 12, md: 4 }}>
              <ChartCard title="Nominations by Category">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="45%"
                      outerRadius={90}
                      label={({ name, value }) => `${name}: ${value}`}
                      labelLine={false}
                    >
                      {categoryData.map((_, index) => (
                        <Cell key={index} fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip />
                    <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              </ChartCard>
            </Grid>

            {/* Status-wise */}
            <Grid size={{ xs: 12, md: 4 }}>
              <ChartCard title="Nominations by Status">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="45%"
                      outerRadius={90}
                      label={({ name, value }) => `${name}: ${value}`}
                      labelLine={false}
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

            {/* Department-wise Breakdown (Total / Shortlisted / Not Shortlisted / Pending) */}
            <Grid size={{ xs: 12, md: 4 }}>
              <ChartCard title="Department-wise Breakdown">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={departmentBreakdown} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                    <XAxis dataKey="department" tick={{ fontSize: 10 }} interval={0} angle={-20} textAnchor="end" height={55} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <RechartsTooltip />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="shortlisted" name="Shortlisted" fill="#10B981" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="notShortlisted" name="Not Shortlisted" fill="#EF4444" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="pending" name="Pending" fill="#F59E0B" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>
            </Grid>
          </Grid>
        )}

        {/* Department-wise Summary Table */}
        {!isLoading && list.length > 0 && (
          <BreakdownSummaryTable
            title="Department-wise Summary"
            firstColumnLabel="Department"
            rows={departmentBreakdown.map((row) => ({
              label: row.department,
              total: row.total,
              shortlisted: row.shortlisted,
              notShortlisted: row.notShortlisted,
              pending: row.pending,
            }))}
          />
        )}

        {/* Category-wise Summary Table */}
        {!isLoading && list.length > 0 && (
          <BreakdownSummaryTable
            title="Category-wise Summary"
            firstColumnLabel="Category"
            rows={categoryBreakdown.map((row) => ({
              label: row.category,
              total: row.total,
              shortlisted: row.shortlisted,
              notShortlisted: row.notShortlisted,
              pending: row.pending,
            }))}
          />
        )}

        {/* Detailed Table Report */}
        <Box sx={{ mt: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
            <TableIcon sx={{ color: '#0A3B82', fontSize: 20 }} />
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#0F172A' }}>
              Detailed Nomination Report
            </Typography>
          </Box>

          {/* Table Filters */}
          <Paper
            elevation={0}
            sx={{
              p: 2,
              mb: 2,
              borderRadius: 3,
              border: '1px solid #E2E8F0',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 2,
            }}
          >
            <TextField
              select
              size="small"
              label="Category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              sx={{ minWidth: 170 }}
            >
              <MenuItem value="">All Categories</MenuItem>
              {categoryOptions.map((cat) => (
                <MenuItem key={cat} value={cat}>{cat}</MenuItem>
              ))}
            </TextField>

            <TextField
              select
              size="small"
              label="Department"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              sx={{ minWidth: 180 }}
            >
              <MenuItem value="">All Departments</MenuItem>
              {departmentOptions.map((dept) => (
                <MenuItem key={dept} value={dept}>{dept}</MenuItem>
              ))}
            </TextField>

            <TextField
              select
              size="small"
              label="Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              sx={{ minWidth: 160 }}
            >
              <MenuItem value="">All Statuses</MenuItem>
              {STATUS_OPTIONS.map((s) => (
                <MenuItem key={s} value={s}>{s}</MenuItem>
              ))}
            </TextField>

            <TextField
              size="small"
              label="Employee No."
              placeholder="Search by ID"
              value={empNoFilter}
              onChange={(e) => setEmpNoFilter(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ fontSize: 16, color: '#94A3B8' }} />
                    </InputAdornment>
                  ),
                },
              }}
              sx={{ minWidth: 170 }}
            />

            <TextField
              size="small"
              label="Employee Name"
              placeholder="Search by name"
              value={empNameFilter}
              onChange={(e) => setEmpNameFilter(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ fontSize: 16, color: '#94A3B8' }} />
                    </InputAdornment>
                  ),
                },
              }}
              sx={{ minWidth: 190 }}
            />

            {(categoryFilter || departmentFilter || statusFilter || empNoFilter || empNameFilter) && (
              <Button
                size="small"
                startIcon={<ResetIcon />}
                onClick={handleResetTableFilters}
                sx={{ textTransform: 'none', fontWeight: 600, color: '#64748B' }}
              >
                Clear
              </Button>
            )}

            <Box sx={{ ml: 'auto' }}>
              <Chip
                label={`${filteredTableRows.length} record(s)`}
                size="small"
                sx={{ bgcolor: '#F8FAFC', color: '#475569', fontWeight: 600, fontSize: '0.75rem' }}
              />
            </Box>
          </Paper>

          <NominationTable
            nominations={filteredTableRows}
            isLoading={isLoading}
            isError={isError}
            roleMode="CBO"
            onActionClick={() => {}}
            onRetry={refetch}
          />
        </Box>
      </Box>
    </Container>
  );
}