import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogActions,
  Chip,
  ToggleButton,
  ToggleButtonGroup,
  Skeleton,
  Divider,
  CircularProgress,
  useTheme,
  useMediaQuery,
  alpha,
  Paper,
  Avatar,
} from '@mui/material';
import {
  Close as CloseIcon,
  Download as DownloadIcon,
  Send as SendIcon,
  Cancel as RejectIcon,
  Description as FileIcon,
  AccountCircle as UserIcon,
  EmojiEvents as AwardIcon,
  RateReview as ReviewSectionIcon,
  AttachFile as AttachmentIcon,
  Visibility as PreviewIcon,
  CheckCircleOutlined as CheckIcon,
  ErrorOutlined as WarnIcon,
  HighlightOff as RejectedIcon,
  CheckCircle as ShortlistIcon,
  VerifiedUser as CboIcon,
  Groups as TeamIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import { useMutation } from '@tanstack/react-query';
import {
  fetchDmsImageBase64,
  submitBetReview,
  submitCboReview,
  type SubmitBetReviewPayload,
  type SubmitCboReviewPayload,
} from '../ApiService/awardApi';
import { getUser } from '../ApiService/axios'

/* ---------------- Types ---------------- */

export type RoleMode = 'BET' | 'CBO';

export type ReviewStatus =
  | 'Reviewed'
  | 'Need Correction'
  | 'Rejected'
  | 'Shortlisted'
  | 'Not Shortlisted'
  | 'Hold'
  | '';

export interface TeamMember {
  teamMemberId?: number;
  nominationId?: number;
  employeeNo?: string;
  employeeName?: string;
  designation?: string;
  department?: string;
  email?: string;
  contactNo?: string;
}

export interface Nomination {
  nominationId?: string | number;
  nominationNo?: string;
  employeeNo?: string;
  employeeName?: string;
  department?: string;
  designation?: string;
  category?: string;
  status?: string;

  // Dream Team Specific
  teamName?: string;
  teamMembers?: TeamMember[];

  // BET Fields
  reviewStatus?: ReviewStatus;
  reviewedBy?:string;
  reviewDate?:string;
  reviewRemarks?: string;
  betReviewedBy?: string;
  betReviewDate?: string;
  betRemarks?: string;

  // CBO Fields
  shortlistDecision?: ReviewStatus;
  shortlistRemarks?: string;
  shortlistedBy?: string;
  shortlistedDate?: string;

  // Attachments
  supportingAttachmentUser?: string;
  supportingAttachmentHod?: string;
  [key: string]: unknown;
}

interface NominationReviewModalProps {
  open: boolean;
  onClose: () => void;
  nomination: Nomination | null;
  isLoading: boolean;
  roleMode?: RoleMode; // 'BET' or 'CBO'
  currentUserEmpNo?: string; // Current user ID/empNo submitting the review
  onSaveReview?: (reviewStatus: ReviewStatus, reviewRemarks: string) => void;
  onTriggerConfirm?: (action: 'FORWARD' | 'SHORTLIST' | 'REJECT', remarks: string) => void;
  onSuccessSubmit?: (response: unknown) => void;
  onErrorSubmit?: (error: unknown) => void;
  onPreviewAttachment?: (fileRef: string) => void;
  onDownloadAttachment?: (fileRef: string) => void;
}


const Userid = getUser();
/* ---------------- DMS Base64 Helpers ---------------- */

const base64ToDataUri = (base64: string, mimeType = 'image/png') =>
  base64.startsWith('data:') ? base64 : `data:${mimeType};base64,${base64}`;

const base64ToBlob = (base64: string, contentType = 'image/png'): Blob => {
  const cleaned = base64.includes(',') ? base64.split(',')[1] : base64;
  const byteChars = atob(cleaned);
  const byteNumbers = new Array(byteChars.length);
  for (let i = 0; i < byteChars.length; i++) {
    byteNumbers[i] = byteChars.charCodeAt(i);
  }
  return new Blob([new Uint8Array(byteNumbers)], { type: contentType });
};

/* ---------------- Constants & Helpers ---------------- */

const LABEL_MAP: Record<string, string> = {
  fy: 'Financial Year',
  quarter: 'Quarter',
  userId: 'User ID',
  uId: 'UID',
  costIncurred: 'Cost Incurred (₹)',
  impactArea: 'Impact Area',
  problemDescription: 'Problem Description',
  solutionImplemented: 'Solution Implemented',
  tangibleBenefits: 'Tangible Benefits',
  nominatedByEmpNo: 'Nominator Emp No',
  nominatedByName: 'Nominator Name',
  nominatedByDesignation: 'Nominator Designation',
  approvedByEmpNo: 'HOD Emp No',
  approvedByName: 'HOD Name',
  approvedByDesignation: 'HOD Designation',
  hodRemarks: 'HOD Remarks',
  teamName: 'Team Name',
  projectTitle: 'Project Title',
  projectDescription: 'Project Description',
  projectCost: 'Project Cost (₹)',
};

const EXCLUDED_KEYS = new Set([
  'nominationId',
  'nominationNo',
  'employeeNo',
  'employeeName',
  'department',
  'designation',
  'email',
  'contactNo',
  'status',
  'reviewStatus',
  'shortlistDecision',
  'supportingAttachmentUser',
  'supportingAttachmentHod',
  'createdBy',
  'createdDate',
  'isActive',
  'updatedBy',
  'updatedDate',
  'category',
  'reviewRemarks',
  'betRemarks',
  'betReviewedBy',
  'betReviewDate',
  'shortlistRemarks',
  'shortlistedBy',
  'shortlistedDate',
  'teamMembers',
]);

const STATUS_TONES: Record<string, { fg: string; bg: string }> = {
  Submitted:         { fg: '#4ADE80', bg: '#14351F' },
  Reviewed:          { fg: '#38BDF8', bg: '#0C2A3E' },
  'Need Correction': { fg: '#FBBF24', bg: '#3B2A0A' },
  Shortlisted:       { fg: '#34D399', bg: '#064E3B' },
  'Not Shortlisted': { fg: '#F87171', bg: '#3B1414' },
  Hold:              { fg: '#FBBF24', bg: '#3B2A0A' },
  Rejected:          { fg: '#F87171', bg: '#3B1414' },
};

const AVATAR_PALETTE = [
  '#2563EB', '#DB2777', '#059669', '#D97706',
  '#7C3AED', '#0891B2', '#DC2626', '#4F46E5',
];
const getAvatarColor = (name?: string) => {
  if (!name) return AVATAR_PALETTE[0];
  const hash = name.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
};

const formatLabel = (key: string): string => {
  if (LABEL_MAP[key]) return LABEL_MAP[key];
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (s) => s.toUpperCase())
    .trim();
};

const isIsoDate = (v: string) => /^\d{4}-\d{2}-\d{2}(T|$)/.test(v);

const formatValue = (value: unknown): string => {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'number') return value.toLocaleString('en-IN');
  if (typeof value === 'string' && isIsoDate(value)) {
    const d = new Date(value);
    if (!isNaN(d.getTime())) {
      return new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(d);
    }
  }
  return String(value);
};

const shortRef = (ref: string, n = 12) =>
  ref.length <= n ? ref : `${ref.substring(0, n)}…`;

/* ---------------- Subcomponents ---------------- */

const SectionHeader: React.FC<{ icon: React.ReactNode; title: string }> = ({ icon, title }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
    {icon}
    <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: '0.95rem', color: '#0F172A', letterSpacing: 0.2 }}>
      {title}
    </Typography>
  </Box>
);

const FieldTile: React.FC<{
  label: string;
  value: React.ReactNode;
  accent?: string;
  fullWidth?: boolean;
  strong?: boolean;
}> = ({ label, value, accent = '#CBD5E1', fullWidth, strong }) => (
  <Box
    sx={{
      p: 1.75,
      pl: 2,
      bgcolor: '#FFFFFF',
      border: '1px solid #E5E9F0',
      borderRadius: 2,
      position: 'relative',
      gridColumn: fullWidth ? '1 / -1' : 'auto',
      '&::before': {
        content: '""',
        position: 'absolute',
        left: 0,
        top: 10,
        bottom: 10,
        width: 3,
        borderRadius: 2,
        bgcolor: accent,
      },
    }}
  >
    <Typography sx={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.6, color: '#64748B' }}>
      {label}
    </Typography>
    <Typography
      sx={{
        fontSize: '0.9rem',
        fontWeight: strong ? 700 : 500,
        color: strong ? '#0F172A' : '#1E293B',
        mt: 0.35,
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
      }}
    >
      {value}
    </Typography>
  </Box>
);

const StatusChip: React.FC<{ label: string }> = ({ label }) => {
  const tone = STATUS_TONES[label] ?? { fg: '#E2E8F0', bg: '#1E293B' };
  return (
    <Chip
      label={label}
      size="small"
      sx={{
        bgcolor: tone.bg,
        color: tone.fg,
        fontWeight: 600,
        height: 24,
        fontSize: '0.75rem',
        border: `1px solid ${alpha(tone.fg, 0.35)}`,
      }}
    />
  );
};

const AttachmentRow: React.FC<{ label: string; documentId: string }> = ({ label, documentId }) => {
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const handlePreview = async () => {
    const previewWindow = window.open('', '_blank');
    setIsPreviewing(true);
    try {
      const base64 = await fetchDmsImageBase64(documentId);
      const dataUri = base64ToDataUri(base64);
      if (previewWindow) {
        previewWindow.document.write(
          `<html><head><title>Attachment Preview</title></head>` +
          `<body style="margin:0;background:#0F172A;display:flex;align-items:center;justify-content:center;min-height:100vh;">` +
          `<img src="${dataUri}" style="max-width:100%;max-height:100vh;" />` +
          `</body></html>`
        );
      }
    } catch (err) {
      console.error(err);
      previewWindow?.close();
      alert('Unable to preview attachment.');
    } finally {
      setIsPreviewing(false);
    }
  };

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const base64 = await fetchDmsImageBase64(documentId);
      const blob = base64ToBlob(base64);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Attachment_${documentId}.png`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert('Unable to download attachment.');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        p: 2,
        bgcolor: '#FFFFFF',
        border: '1px solid #E5E9F0',
        borderRadius: 2,
        flexWrap: 'wrap',
        gap: 1.5,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
        <Box sx={{ p: 1.25, bgcolor: alpha('#0284C7', 0.1), color: '#0284C7', borderRadius: 1.5, display: 'flex' }}>
          <FileIcon sx={{ fontSize: 24 }} />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="body2" sx={{ fontWeight: 700, color: '#0F172A' }}>
            {label}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
            Ref: {shortRef(documentId)}
          </Typography>
        </Box>
      </Box>
      <Box sx={{ display: 'flex', gap: 1 }}>
        <Button
          size="small"
          variant="outlined"
          startIcon={<PreviewIcon fontSize="small" />}
          onClick={handlePreview}
          disabled={isPreviewing}
          sx={{ textTransform: 'none', fontWeight: 600, bgcolor: '#FFFFFF' }}
        >
          {isPreviewing ? 'Loading…' : 'Preview'}
        </Button>
        <Button
          size="small"
          variant="contained"
          disableElevation
          startIcon={<DownloadIcon fontSize="small" />}
          onClick={handleDownload}
          disabled={isDownloading}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          {isDownloading ? 'Loading…' : 'Download'}
        </Button>
      </Box>
    </Box>
  );
};

const EmptyAttachments: React.FC<{ message?: string }> = ({ message = 'No supporting attachments provided.' }) => (
  <Box sx={{ p: 2.5, textAlign: 'center', border: '1px dashed #CBD5E1', borderRadius: 2, color: '#64748B' }}>
    <Typography variant="body2">{message}</Typography>
  </Box>
);

const REMARKS_MAX = 500;

/* ---------------- Evaluation Form Component ---------------- */

const ReviewDecisionForm: React.FC<{
  roleMode: RoleMode;
  status: ReviewStatus;
  remarks: string;
  onStatusChange: (s: ReviewStatus) => void;
  onRemarksChange: (v: string) => void;
}> = ({ roleMode, status, remarks, onStatusChange, onRemarksChange }) => {
  const betOptions: { value: ReviewStatus; label: string; icon: React.ReactNode; color: string }[] = [
    { value: 'Reviewed', label: 'Reviewed', icon: <CheckIcon fontSize="small" />, color: '#0EA5E9' },
    { value: 'Need Correction', label: 'Need Correction', icon: <WarnIcon fontSize="small" />, color: '#D97706' },
    { value: 'Rejected', label: 'Rejected', icon: <RejectedIcon fontSize="small" />, color: '#DC2626' },
  ];

  // const cboOptions: { value: ReviewStatus; label: string; icon: React.ReactNode; color: string }[] = [
  //   { value: 'Shortlisted', label: 'Shortlisted', icon: <ShortlistIcon fontSize="small" />, color: '#10B981' },
  //   { value: 'Hold', label: 'Hold', icon: <WarnIcon fontSize="small" />, color: '#D97706' },
  //   { value: 'Not Shortlisted', label: 'Not Shortlisted', icon: <RejectedIcon fontSize="small" />, color: '#DC2626' },
  // ];

  // const options = roleMode === 'CBO' ? cboOptions : betOptions;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box>
        {/* <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, color: '#475569', mb: 1, textTransform: 'uppercase', letterSpacing: 0.5 }}>
          {roleMode === 'CBO' ? 'Shortlist Decision' : 'Review Status'}
        </Typography> */}
        {/* <ToggleButtonGroup
          exclusive
          size="small"
          value={status || null}
          onChange={(_, v: ReviewStatus | null) => v && onStatusChange(v)}
          sx={{
            flexWrap: 'wrap',
            gap: 1.25,
            '& .MuiToggleButtonGroup-grouped': {
              border: '1px solid #E5E9F0 !important',
              borderRadius: '10px !important',
              bgcolor: '#FFFFFF',
              px: 2,
              py: 0.85,
            },
          }}
        >
          {/* {options.map((o) => (
            <ToggleButton
              key={o.value}
              value={o.value}
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '0.85rem',
                color: '#475569',
                gap: 0.85,
                '&.Mui-selected': {
                  bgcolor: alpha(o.color, 0.1),
                  color: o.color,
                  borderColor: `${alpha(o.color, 0.4)} !important`,
                  '&:hover': { bgcolor: alpha(o.color, 0.15) },
                },
              }}
            >
              {o.icon}
              {o.label}
            </ToggleButton>
          ))} */}
        {/* </ToggleButtonGroup> */} 
      </Box>

      <Box>
        <TextField
          size="small"
          label={roleMode === 'CBO' ? 'Shortlist Remarks' : 'Review Remarks'}
          multiline
          rows={3}
          fullWidth
          placeholder={
            roleMode === 'CBO'
              ? 'Enter committee feedback, approval justification, or rejection reasons…'
              : 'Provide detailed feedback, validation remarks, or correction guidelines…'
          }
          value={remarks}
          onChange={(e) => onRemarksChange(e.target.value.slice(0, REMARKS_MAX))}
          sx={{ bgcolor: '#FFFFFF' }}
        />
        {/* <Typography
          sx={{
            display: 'block',
            textAlign: 'right',
            mt: 0.5,
            fontSize: '0.7rem',
            color: remarks.length >= REMARKS_MAX ? '#DC2626' : '#94A3B8',
          }}
        >
          {remarks.length} / {REMARKS_MAX}
        </Typography> */}
      </Box>
    </Box>
  );
};

/* ---------------- Custom Hook ---------------- */

function useReviewForm(nomination: Nomination | null, open: boolean, roleMode: RoleMode) {
  const [reviewStatus, setReviewStatus] = useState<ReviewStatus>('');
  const [reviewRemarks, setReviewRemarks] = useState('');

  useEffect(() => {
    if (!open || !nomination) return;

    if (roleMode === 'CBO') {
      setReviewStatus((nomination.shortlistDecision as ReviewStatus) || '');
      setReviewRemarks(nomination.shortlistRemarks || '');
    } else {
      setReviewStatus((nomination.reviewStatus as ReviewStatus) || '');
      setReviewRemarks(nomination.reviewRemarks || nomination.betRemarks || '');
    }
  }, [nomination, open, roleMode]);

  return { reviewStatus, setReviewStatus, reviewRemarks, setReviewRemarks };
}

/* ---------------- Main Component ---------------- */

export const NominationReviewModal: React.FC<NominationReviewModalProps> = ({
  open,
  onClose,
  nomination,
  isLoading,
  roleMode = 'BET',
  currentUserEmpNo = Userid,
  onTriggerConfirm,
  onSuccessSubmit,
  onErrorSubmit,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const { reviewStatus, setReviewStatus, reviewRemarks, setReviewRemarks } =
    useReviewForm(nomination, open, roleMode);

  /* ---------------- API Mutations ---------------- */

  const betMutation = useMutation({
    mutationFn: submitBetReview,
    onSuccess: (data) => {
      onSuccessSubmit?.(data);
      onClose();
    },
    onError: (err) => {
      onErrorSubmit?.(err);
    },
  });

  const cboMutation = useMutation({
    mutationFn: submitCboReview,
    onSuccess: (data) => {
      onSuccessSubmit?.(data);
      onClose();
    },
    onError: (err) => {
      onErrorSubmit?.(err);
    },
  });

  const isSubmitting = betMutation.isPending || cboMutation.isPending;

  const awardDetailEntries = useMemo(() => {
    if (!nomination) return [] as [string, unknown][];
    return Object.entries(nomination).filter(([key, value]) => {
      if (EXCLUDED_KEYS.has(key)) return false;
      if (value === null || value === undefined || value === '') return false;
      if (typeof value === 'object') return false;
      return true;
    });
  }, [nomination]);

  /* ---------------- Event Handlers ---------------- */

  const handleApiSubmit = (statusOverride?: ReviewStatus) => {
    if (!nomination?.nominationId) return;

    const finalStatus = statusOverride || reviewStatus;
    const numericId = Number(nomination.nominationId);

    if (roleMode === 'BET') {
      const payload: SubmitBetReviewPayload = {
        nominationId: numericId,
        reviewStatus: finalStatus,
        reviewRemarks: reviewRemarks,
        reviewedBy: currentUserEmpNo,
      };
      betMutation.mutate(payload);
    } else if (roleMode === 'CBO') {
      const payload: SubmitCboReviewPayload = {
        nominationId: numericId,
        shortlistStatus: finalStatus,
        shortlistRemarks: reviewRemarks,
        shortlistedBy: currentUserEmpNo,
      };
      cboMutation.mutate(payload);
    }
  };
  const handleRejectAction = () => {
    if (onTriggerConfirm) {
      onTriggerConfirm('REJECT', reviewRemarks);
    } else {
      handleApiSubmit(roleMode === 'CBO' ? 'Not Shortlisted' : 'Rejected');
    }
  };

  const handlePrimaryConfirm = () => {
    if (onTriggerConfirm) {
      const action = roleMode === 'CBO' ? 'SHORTLIST' : 'FORWARD';
      onTriggerConfirm(action, reviewRemarks);
    } else {
      handleApiSubmit(roleMode === 'CBO' ? 'Shortlisted' : 'Reviewed');
    }
  };

  const isDreamTeam = String(nomination?.category || '').toUpperCase() === 'DREAM_TEAM';

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={isMobile}
      maxWidth="lg"
      fullWidth
      scroll="paper"
      slotProps={{
        paper: {
          sx: {
            borderRadius: isMobile ? 0 : 3,
            maxHeight: isMobile ? '100vh' : '92vh',
            bgcolor: '#F8FAFC',
            overflow: 'hidden',
          },
        },
      }}
    >
      {/* Header */}
      <DialogTitle
        sx={{
          p: { xs: 2, sm: 2.5 },
          bgcolor: '#0F172A',
          color: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
          <Box
            sx={{
              p: 1.25,
              bgcolor: alpha(theme.palette.primary.main, 0.18),
              borderRadius: 2,
              display: 'flex',
            }}
          >
            {roleMode === 'CBO' ? (
              <CboIcon sx={{ color: theme.palette.primary.light, fontSize: 26 }} />
            ) : (
              <AwardIcon sx={{ color: theme.palette.primary.light, fontSize: 26 }} />
            )}
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                color: '#FFFFFF',
                fontSize: { xs: '1rem', sm: '1.2rem' },
                lineHeight: 1.2,
              }}
            >
              Nomination #{nomination?.nominationNo || nomination?.nominationId || 'N/A'}
            </Typography>
            {nomination && (
              <Box sx={{ display: 'flex', gap: 0.75, mt: 0.75, flexWrap: 'wrap' }}>
                {nomination.category && (
                  <Chip
                    label={nomination.category}
                    size="small"
                    sx={{
                      bgcolor: 'transparent',
                      color: '#E2E8F0',
                      fontWeight: 600,
                      height: 24,
                      fontSize: '0.72rem',
                      border: '1px solid #334155',
                    }}
                  />
                )}
                <StatusChip label={nomination.status || 'Submitted'} />
              </Box>
            )}
          </Box>
        </Box>

        {/* Right-aligned Close Button */}
        <IconButton
          onClick={onClose}
          size="small"
          aria-label="close"
          sx={{
            color: '#94A3B8',
            p: 1,
            '&:hover': { color: '#FFFFFF', bgcolor: 'rgba(255,255,255,0.08)' },
          }}
        >
          <CloseIcon fontSize="medium" />
        </IconButton>
      </DialogTitle>

      {/* Body Content */}
      <Box
        sx={{
          p: { xs: 2.5, md: 3.5 },
          overflowY: 'auto',
          flexGrow: 1,
          bgcolor: '#F8FAFC',
          borderTop: '1px solid #E5E9F0',
          borderBottom: '1px solid #E5E9F0',
        }}
      >
        {isLoading ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} variant="rounded" height={140} sx={{ borderRadius: 2.5 }} />
            ))}
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>

            {/* 1. Employee Profile */}
            <Box>
              <SectionHeader
                icon={<UserIcon sx={{ color: '#0F172A', fontSize: 22 }} />}
                title="Employee Profile"
              />
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr 1fr' },
                  gap: 1.5,
                }}
              >
                <FieldTile label="Employee No." value={nomination?.employeeNo || '—'} accent="#0F172A" strong />
                <FieldTile label="Full Name" value={nomination?.employeeName || '—'} accent="#0F172A" strong />
                <FieldTile label="Department" value={nomination?.department || '—'} accent="#94A3B8" />
                <FieldTile label="Designation" value={nomination?.designation || '—'} accent="#94A3B8" />
              </Box>
            </Box>

            {/* 2. DREAM TEAM MEMBERS LIST */}
            {isDreamTeam && (
              <>
                <Divider />
                <Box>
                  <SectionHeader
                    icon={<TeamIcon sx={{ color: '#0A3B82', fontSize: 22 }} />}
                    title={`Team Members (${nomination?.teamName || 'Dream Team'})`}
                  />
                  {nomination?.teamMembers && nomination.teamMembers.length > 0 ? (
                    <Box
                      sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' },
                        gap: 1.5,
                      }}
                    >
                      {nomination.teamMembers.map((member, index) => (
                        <Paper
                          key={member.teamMemberId || index}
                          variant="outlined"
                          sx={{
                            p: 2,
                            borderRadius: 2,
                            bgcolor: '#FFFFFF',
                            border: '1px solid #E2E8F0',
                            display: 'flex',
                            gap: 1.5,
                            alignItems: 'center',
                          }}
                        >
                          <Avatar
                            sx={{
                              bgcolor: getAvatarColor(member.employeeName),
                              width: 42,
                              height: 42,
                              fontSize: '0.95rem',
                              fontWeight: 700,
                            }}
                          >
                            {member.employeeName ? member.employeeName[0] : <PersonIcon />}
                          </Avatar>
                          <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                            <Typography variant="body2" sx={{ fontWeight: 700, color: '#0F172A', lineHeight: 1.2 }}>
                              {member.employeeName || '—'}
                            </Typography>
                            <Typography variant="caption" sx={{ color: '#64748B', display: 'block', mt: 0.25 }}>
                              {member.designation || 'N/A'} • {member.department || 'N/A'}
                            </Typography>
                            <Typography variant="caption" sx={{ color: '#0A3B82', fontWeight: 600 }}>
                              Emp No: {member.employeeNo || 'N/A'}
                            </Typography>
                            {member.email && (
                              <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {member.email}
                              </Typography>
                            )}
                          </Box>
                        </Paper>
                      ))}
                    </Box>
                  ) : (
                    <Box sx={{ p: 2.5, textAlign: 'center', border: '1px dashed #CBD5E1', borderRadius: 2, color: '#64748B' }}>
                      <Typography variant="body2">No team member records attached to this nomination.</Typography>
                    </Box>
                  )}
                </Box>
              </>
            )}

            {/* 3. Award Details */}
            {awardDetailEntries.length > 0 && (
              <>
                <Divider />
                <Box>
                  <SectionHeader
                    icon={<AwardIcon sx={{ color: theme.palette.primary.main, fontSize: 22 }} />}
                    title="Award Particulars"
                  />
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                      gap: 1.5,
                    }}
                  >
                    {awardDetailEntries.map(([key, value]) => (
                      <FieldTile
                        key={key}
                        label={formatLabel(key)}
                        value={formatValue(value)}
                        accent={theme.palette.primary.main}
                        fullWidth={String(value).length > 60}
                      />
                    ))}
                  </Box>
                </Box>
              </>
            )}

            {/* 4. BET Previous Review Details (Visible in CBO Mode)
            {roleMode === 'CBO' && (
              <>
                <Divider />
                <Box>
                  <SectionHeader
                    icon={<ReviewSectionIcon sx={{ color: '#1E40AF', fontSize: 22 }} />}
                    title="Review History"
                  />
                  <Box
                    sx={{
                      p: 2.5,
                      bgcolor: '#EFF6FF',
                      border: '1px solid #BFDBFE',
                      borderRadius: 2,
                      display: 'grid',
                      gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                      gap: 1.5,
                    }}
                  >
                    <FieldTile label="BET Reviewed By" value={nomination?.reviewedBy || 'BET Panel Member'} accent="#3B82F6" />
                    <FieldTile label="BET Review Date" value={formatValue(nomination?.reviewDate)} accent="#3B82F6" />
                    <FieldTile
                      label="BET Remarks"
                      value={nomination?.betRemarks || nomination?.reviewRemarks || 'Approved by BET committee.'}
                      accent="#3B82F6"
                      fullWidth
                    />
                  </Box>
                </Box>
              </>
            )} */}

            {/* 5. Attachments */}
            <Divider />
            <Box>
              <SectionHeader
                icon={<AttachmentIcon sx={{ color: '#475569', fontSize: 22 }} />}
                title="Supporting Attachments"
              />
              {nomination?.supportingAttachmentUser ? (
                <AttachmentRow label="Nominator Supporting Document" documentId={nomination.supportingAttachmentUser} />
              ) : (
                <EmptyAttachments message="No nominator supporting document uploaded." />
              )}
            </Box>

            <Divider />
            <Box>
              <SectionHeader
                icon={<AttachmentIcon sx={{ color: '#475569', fontSize: 22 }} />}
                title="Supporting Attachments By HOD"
              />
              {nomination?.supportingAttachmentHod ? (
                <AttachmentRow label="HOD Supporting Document" documentId={nomination.supportingAttachmentHod} />
              ) : (
                <EmptyAttachments message="No HOD supporting document uploaded." />
              )}
            </Box>

            {/* 6. Active Role Evaluation Section */}
            <Divider />
            <Box>
              <SectionHeader
                icon={
                  roleMode === 'CBO' ? (
                    <CboIcon sx={{ color: theme.palette.primary.main, fontSize: 22 }} />
                  ) : (
                    <ReviewSectionIcon sx={{ color: theme.palette.primary.main, fontSize: 22 }} />
                  )
                }
                title={roleMode === 'CBO' ? 'Shortlist Decision' : 'Evaluation & Decision'}
              />
              <ReviewDecisionForm
                roleMode={roleMode}
                status={reviewStatus}
                remarks={reviewRemarks}
                onStatusChange={setReviewStatus}
                onRemarksChange={setReviewRemarks}
              />
            </Box>

          </Box>
        )}
      </Box>

      {/* Dialog Footer Actions */}
      <DialogActions
        sx={{
          p: 2.5,
          px: { xs: 2.5, md: 3.5 },
          bgcolor: '#FFFFFF',
          borderTop: '1px solid #E5E9F0',
          display: 'flex',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1.5,
        }}
      >
        <Button
          variant="outlined"
          onClick={onClose}
          disabled={isSubmitting}
          sx={{
            textTransform: 'none',
            fontWeight: 600,
            color: '#475569',
            borderColor: '#CBD5E1',
            borderRadius: 2,
            px: 2.5,
            '&:hover': { borderColor: '#94A3B8', bgcolor: '#F8FAFC' },
          }}
        >
          Cancel
        </Button>

        <Box
          sx={{
            display: 'flex',
            gap: 1.5,
            width: { xs: '100%', sm: 'auto' },
            justifyContent: 'flex-end',
          }}
        >
          <Button
            variant="outlined"
            color="error"
            startIcon={<RejectIcon fontSize="small" />}
            disabled={isSubmitting}
            onClick={handleRejectAction}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 2, px: 2.5, flex: { xs: 1, sm: 'none' } }}
          >
            Reject
          </Button>
          <Button
  variant="contained"
  color={roleMode === 'CBO' ? 'success' : 'primary'}
  disableElevation
  startIcon={
    isSubmitting ? (
      <CircularProgress size={18} color="inherit" />
    ) : roleMode === 'CBO' ? (
      <ShortlistIcon fontSize="small" />
    ) : (
      <SendIcon fontSize="small" />
    )
  }
  disabled={
    isSubmitting ||
    (roleMode === 'CBO' && nomination?.status === 'Shortlisted') ||
    (roleMode === 'BET' && (nomination?.reviewStatus === 'Reviewed' || nomination?.status === 'Shortlisted'))
  }
  onClick={handlePrimaryConfirm}
  sx={{
    textTransform: 'none',
    fontWeight: 700,
    borderRadius: 2,
    px: 3,
    flex: { xs: 1, sm: 'none' },
    ...(roleMode === 'CBO' && {
      bgcolor: '#10B981',
      '&:hover': { bgcolor: '#059669' },
    }),
  }}
>
  {isSubmitting
    ? 'Submitting...'
    : roleMode === 'CBO' && nomination?.status === 'Shortlisted'
    ? 'Already Shortlisted'
    : roleMode === 'BET' && nomination?.status === 'Shortlisted'
    ? 'Already Shortlisted'
    : roleMode === 'BET' && nomination?.reviewStatus === 'Reviewed'
    ? 'Already Forwarded'
    : roleMode === 'CBO'
    ? 'Shortlist'
    : 'Forward to CBO'}
</Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
};