import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Grid, TextField, Typography, MenuItem } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { Star, AccountBox, Description, AssignmentInd } from '@mui/icons-material';
import { FormLayoutShell } from '../Forms/FormLayoutShell';
import { DocumentUploadArea } from './DocumentUploadArea';
import dayjs, { Dayjs } from 'dayjs';
import { submitNomination, uploadFileToDMS} from "../../ApiService/awardApi";
import { useToast } from '../../components/ui/ToastContext';
import { getUser } from "../../ApiService/axios";


interface SharedEmployeeFormInputs {
  // Section 1: Employee Details
  employeeNo: string;
  employeeName: string;
  designation: string;
  department: string;

  // Section 2: Detailed Description
  initiativeTitle: string;
  impactArea: string;
  startDate: Dayjs | null;
  completionDate: Dayjs | null;
  problemDescription: string;
  solutionImplemented: string;
  costIncurred: string;
  tangibleBenefits: string;

  // Section 3: Nominated By
  nomineeEmployeeNo: string;
  nomineeName: string;
  nomineeDesignation: string;

  // Section 4: Approved By (HOD)
  hodEmployeeNo: string;
  hodName: string;
  hodDesignation: string;
  hodRecommendationRemarks: string;
}

const IMPACT_AREAS = [
  'Savings',
  'Productivity Enhancement',
  'Turnaround Time (TAT) Mitigation',
  'Additional Revenue Generation',
  'Customer Satisfaction Score Optimization'
];

const compactFieldSx = {
  '& .MuiInputBase-input': { fontSize: '0.82rem' },
  '& .MuiInputLabel-root': { fontSize: '0.82rem' },
  '& .MuiInputLabel-shrink': { fontSize: '0.78rem' },
  '& .MuiFormHelperText-root': { fontSize: '0.68rem', mt: 0.4 },
  '& .MuiOutlinedInput-root': { borderRadius: 1.5 },
};

const sectionLabelSx = {
  mb: 0.75,
  fontWeight: 600,
  fontSize: '0.7rem',
  letterSpacing: '0.03em',
  textTransform: 'uppercase' as const,
  color: 'text.secondary',
  display: 'block',
};

/* ---------------- Dynamic FY & Quarter Helpers ---------------- */

/**
 * Calculates Indian Financial Year dynamically based on April-March cycle.
 * Example: July 2026 -> "2026-2027", Feb 2027 -> "2026-2027"
 */
const getFinancialYear = (date: Date = new Date()): string => {
  const month = date.getMonth(); // 0 = Jan, 3 = Apr, 11 = Dec
  const year = date.getFullYear();

  if (month >= 3) {
    // April (3) to December (11)
    return `${year}-${year + 1}`;
  } else {
    // January (0) to March (2)
    return `${year - 1}-${year}`;
  }
};

/**
 * Calculates Fiscal Quarter dynamically based on April-March cycle.
 * Q1: Apr - Jun (Months 3 - 5)
 * Q2: Jul - Sep (Months 6 - 8)
 * Q3: Oct - Dec (Months 9 - 11)
 * Q4: Jan - Mar (Months 0 - 2)
 */
const getCurrentQuarter = (date: Date = new Date()): string => {
  const month = date.getMonth();

  if (month >= 3 && month <= 5) return 'Q1';
  if (month >= 6 && month <= 8) return 'Q2';
  if (month >= 9 && month <= 11) return 'Q3';
  return 'Q4';
};

const getQuarterDateBounds = () => {
  const now = dayjs();
  const month = now.month(); // 0 = Jan, 3 = Apr, 6 = Jul, 9 = Oct
  const year = now.year();

  let currentQuarterStartMonth = 0;

  if (month >= 3 && month <= 5) {
    currentQuarterStartMonth = 3; // Q1: Apr
  } else if (month >= 6 && month <= 8) {
    currentQuarterStartMonth = 6; // Q2: Jul
  } else if (month >= 9 && month <= 11) {
    currentQuarterStartMonth = 9; // Q3: Oct
  } else {
    currentQuarterStartMonth = 0; // Q4: Jan
  }

  // Start date of current fiscal quarter
  const currentQuarterStart = dayjs(new Date(year, currentQuarterStartMonth, 1));

  // Min Date = Start of previous quarter (3 months prior)
  const minDate = currentQuarterStart.subtract(3, 'month');

  // Max Date = End of current quarter
  const maxDate = currentQuarterStart.add(3, 'month').subtract(1, 'day');

  return { minDate, maxDate };
};


const { minDate, maxDate } = getQuarterDateBounds();
const Userid = getUser();

export const SharedEmployeeSection: React.FC = () => {
  const { showToast } = useToast();

  const [declarationChecked, setDeclarationChecked] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [hodUploadedFiles, setHodUploadedFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  const { register, handleSubmit, control, reset, formState: { errors } } = useForm<SharedEmployeeFormInputs>({
    defaultValues: {
      employeeNo: '',
      employeeName: '',
      designation: '',
      department: '',
      initiativeTitle: '',
      impactArea: '',
      startDate: null,
      completionDate: null,
      problemDescription: '',
      solutionImplemented: '',
      costIncurred: '',
      tangibleBenefits: '',
      nomineeEmployeeNo: '',
      nomineeName: '',
      nomineeDesignation: '',
      hodEmployeeNo: '',
      hodName: '',
      hodDesignation: '',
      hodRecommendationRemarks: ''
    }
  });

  const resetFormFully = (showInfoToast = true) => {
    reset();
    setUploadedFiles([]);
    setHodUploadedFiles([]);
    setDeclarationChecked(false);
    setResetKey((prev) => prev + 1);
    if (showInfoToast) {
      showToast('Form inputs cleared.', 'info');
    }
  };

  const handleFormSubmission = async (data: SharedEmployeeFormInputs) => {
    setIsSubmitting(true);
    try {
      // --- Employee attachment upload ---
      let userAttachmentReference: string | null = null;
      if (uploadedFiles.length > 0) {
        const fileToUpload = uploadedFiles[0];
        const dmsResponse: any = await uploadFileToDMS(fileToUpload, data.employeeNo, "Shared Employee Award");

        if (dmsResponse?.data?.data) {
          userAttachmentReference = String(dmsResponse.data.data);
        } else if (dmsResponse?.data && typeof dmsResponse.data === "string") {
          userAttachmentReference = dmsResponse.data;
        }
      }

      // --- HOD attachment upload ---
      let userAttachmentReferenceHOD: string | null = null;
      if (hodUploadedFiles.length > 0) {
        const hodFileToUpload = hodUploadedFiles[0];
        const hodDmsResponse: any = await uploadFileToDMS(hodFileToUpload, data.hodEmployeeNo, "Shared Employee Award");

        if (hodDmsResponse?.data?.data) {
          userAttachmentReferenceHOD = String(hodDmsResponse.data.data);
        } else if (hodDmsResponse?.data && typeof hodDmsResponse.data === "string") {
          userAttachmentReferenceHOD = hodDmsResponse.data;
        }
      }

      // Dynamic FY & Quarter calculation
      const currentDynamicFY = getFinancialYear();
      const currentDynamicQuarter = getCurrentQuarter();

      // Construct payload matching backend API schema
      const payload = {
        category: "SHARED_EMPLOYEE",
        employeeNo: data.employeeNo,
        employeeName: data.employeeName,
        designation: data.designation,
        department: data.department,
        email: "",
        contactNo: "",
        userId: Userid,
        fy: currentDynamicFY,
        quarter: currentDynamicQuarter,
        initiative: data.initiativeTitle,
        impactArea: data.impactArea,
        startDate: data.startDate ? data.startDate.toISOString() : null,
        completionDate: data.completionDate ? data.completionDate.toISOString() : null,
        problemDescription: data.problemDescription,
        solutionImplemented: data.solutionImplemented,
        costIncurred: Number(data.costIncurred) || 0,
        tangibleBenefits: data.tangibleBenefits,
        supportingattachmentuser: userAttachmentReference,
        mentoringObjectives: null,
        intellectualSupport: null,
        menteeFeedback: null,
        uId: null,
        vendorName: null,
        outstandingDeliverables: null,
        departmentImpact: null,
        teamName: null,
        projectTitle: null,
        projectDescription: null,
        projectCost: 0,
        teamMembers: [], // Individual nomination
        nominatedByEmpNo: data.nomineeEmployeeNo,
        nominatedByName: data.nomineeName,
        nominatedByDesignation: data.nomineeDesignation,
        approvedByEmpNo: data.hodEmployeeNo,
        approvedByName: data.hodName,
        approvedByDesignation: data.hodDesignation,
        hodRemarks: data.hodRecommendationRemarks,
        supportingattachmenthod: userAttachmentReferenceHOD,
        createdBy: Userid
      };

      const result = await submitNomination(payload);

      if (result.success) {
        resetFormFully(false); // Reset without showing "Form inputs cleared" toast
        showToast(result.message || "Nomination submitted successfully.", "success");
      } else {
        showToast(result.message || "Failed to process nomination.", "error");
      }
    } catch (error: any) {
      console.error(error);
      showToast(error.message || "Unable to submit nomination due to a server error.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formSections = [
    {
      title: '1. Employee Details',
      icon: <AccountBox fontSize="small" />,
      content: (
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              size="small"
              label="Employee No."
              fullWidth
              sx={compactFieldSx}
              error={!!errors.employeeNo}
              helperText={errors.employeeNo?.message}
              {...register('employeeNo', { required: 'Employee Number is required' })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              size="small"
              label="Name"
              fullWidth
              sx={compactFieldSx}
              error={!!errors.employeeName}
              helperText={errors.employeeName?.message}
              {...register('employeeName', { required: 'Employee Name is required' })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              size="small"
              label="Designation"
              fullWidth
              sx={compactFieldSx}
              error={!!errors.designation}
              helperText={errors.designation?.message}
              {...register('designation', { required: 'Designation is required' })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              size="small"
              label="Department"
              fullWidth
              sx={compactFieldSx}
              error={!!errors.department}
              helperText={errors.department?.message}
              {...register('department', { required: 'Department is required' })}
            />
          </Grid>
        </Grid>
      )
    },
    {
      title: '2. Detailed Description & Operational Matrix Metrics',
      icon: <Description fontSize="small" />,
      content: (
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                size="small"
                label="Initiative / Assignment for which award is recommended"
                fullWidth
                multiline
                rows={2}
                sx={compactFieldSx}
                error={!!errors.initiativeTitle}
                helperText={errors.initiativeTitle?.message}
                {...register('initiativeTitle', { required: 'Initiative context is required' })}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                select
                size="small"
                label="Impact Area"
                fullWidth
                defaultValue=""
                sx={compactFieldSx}
                error={!!errors.impactArea}
                helperText={errors.impactArea?.message}
                {...register('impactArea', { required: 'Impact area is required' })}
              >
                {IMPACT_AREAS.map((option) => (
                  <MenuItem key={option} value={option} sx={{ fontSize: '0.82rem' }}>
                    {option}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
        <Controller
          name="startDate"
          control={control}
          rules={{ required: 'Start date is required' }}
          render={({ field: { onChange, value, ...fieldProps } }) => (
            <DatePicker
              {...fieldProps}
              value={value}
              onChange={onChange}
              minDate={minDate}
              maxDate={maxDate}
              label="Start Date (dd-mm-yyyy)"
              format="DD-MM-YYYY"
              slotProps={{
                textField: {
                  size: 'small',
                  fullWidth: true,
                  sx: compactFieldSx,
                  error: !!errors.startDate,
                  helperText: errors.startDate?.message,
                },
              }}
            />
          )}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 6 }}>
        <Controller
          name="completionDate"
          control={control}
          rules={{ required: 'Completion date is required' }}
          render={({ field: { onChange, value, ...fieldProps } }) => {
            const startDateValue = control._formValues.startDate;
            // Completion date cannot be before startDate or before minDate
            const effectiveMinDate = startDateValue && dayjs(startDateValue).isValid() 
              ? dayjs(startDateValue) 
              : minDate;

            return (
              <DatePicker
                {...fieldProps}
                value={value}
                onChange={onChange}
                minDate={effectiveMinDate}
                maxDate={maxDate}
                label="Completion Date (dd-mm-yyyy)"
                format="DD-MM-YYYY"
                slotProps={{
                  textField: {
                    size: 'small',
                    fullWidth: true,
                    sx: compactFieldSx,
                    error: !!errors.completionDate,
                    helperText: errors.completionDate?.message,
                  },
                }}
              />
            );
          }}
        />
      </Grid>

            <Grid size={{ xs: 12 }}>
              <TextField
                size="small"
                label="Problem Description"
                multiline
                rows={3}
                fullWidth
                sx={compactFieldSx}
                error={!!errors.problemDescription}
                helperText={errors.problemDescription?.message}
                {...register('problemDescription', { required: 'Problem description is required' })}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                size="small"
                label="Solution Implemented"
                multiline
                rows={3}
                fullWidth
                sx={compactFieldSx}
                error={!!errors.solutionImplemented}
                helperText={errors.solutionImplemented?.message}
                {...register('solutionImplemented', { required: 'Solution details are required' })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                size="small"
                label="Cost incurred for Initiative (in Rs)"
                fullWidth
                sx={compactFieldSx}
                error={!!errors.costIncurred}
                helperText={errors.costIncurred?.message}
                {...register('costIncurred', { required: 'Cost incurred is required' })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                size="small"
                label="Tangible Benefits (Savings / Productivity / TAT / Revenue / CSAT)"
                fullWidth
                multiline
                rows={2}
                sx={compactFieldSx}
                error={!!errors.tangibleBenefits}
                helperText={errors.tangibleBenefits?.message}
                {...register('tangibleBenefits', { required: 'Tangible benefits are required' })}
              />
            </Grid>

            <Grid size={{ xs: 12 }} sx={{ mt: 1 }}>
              <Typography variant="caption" sx={sectionLabelSx}>
                Supporting Documents
              </Typography>
              <DocumentUploadArea key={`employee-upload-${resetKey}`} onFilesChanged={(files) => setUploadedFiles(files)} />
            </Grid>
          </Grid>
        </LocalizationProvider>
      )
    },
    {
      title: '3. Nominated By',
      icon: <AssignmentInd fontSize="small" />,
      content: (
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              size="small"
              label="Nominator Employee No."
              fullWidth
              sx={compactFieldSx}
              error={!!errors.nomineeEmployeeNo}
              helperText={errors.nomineeEmployeeNo?.message}
              {...register('nomineeEmployeeNo', { required: 'Nominator Employee ID is required' })}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              size="small"
              label="Nominator Name"
              fullWidth
              sx={compactFieldSx}
              error={!!errors.nomineeName}
              helperText={errors.nomineeName?.message}
              {...register('nomineeName', { required: 'Nominator Name is required' })}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              size="small"
              label="Nominator Designation"
              fullWidth
              sx={compactFieldSx}
              error={!!errors.nomineeDesignation}
              helperText={errors.nomineeDesignation?.message}
              {...register('nomineeDesignation', { required: 'Nominator Designation is required' })}
            />
          </Grid>
        </Grid>
      )
    },
    {
      title: '4. Approved by (HOD)',
      icon: <AssignmentInd fontSize="small" />,
      content: (
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              size="small"
              label="HOD Employee No."
              fullWidth
              sx={compactFieldSx}
              error={!!errors.hodEmployeeNo}
              helperText={errors.hodEmployeeNo?.message}
              {...register('hodEmployeeNo', { required: 'HOD Employee ID is required' })}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              size="small"
              label="HOD Name"
              fullWidth
              sx={compactFieldSx}
              error={!!errors.hodName}
              helperText={errors.hodName?.message}
              {...register('hodName', { required: 'HOD Name is required' })}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              size="small"
              label="HOD Designation"
              fullWidth
              sx={compactFieldSx}
              error={!!errors.hodDesignation}
              helperText={errors.hodDesignation?.message}
              {...register('hodDesignation', { required: 'HOD Designation is required' })}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              size="small"
              label="Recommendation Remarks by HOD"
              fullWidth
              multiline
              rows={2}
              sx={compactFieldSx}
              error={!!errors.hodRecommendationRemarks}
              helperText={errors.hodRecommendationRemarks?.message}
              {...register('hodRecommendationRemarks', { required: 'HOD recommendation remarks are required' })}
            />
          </Grid>
          <Grid size={{ xs: 12 }} sx={{ mt: 1 }}>
            <Typography variant="caption" sx={sectionLabelSx}>
              Supporting Documents (HOD)
            </Typography>
            <DocumentUploadArea key={`hod-upload-${resetKey}`} onFilesChanged={(files) => setHodUploadedFiles(files)} />
          </Grid>
        </Grid>
      )
    }
  ];

  return (
    <FormLayoutShell
      awardTitle="Shared Employee"
      awardIcon={<Star sx={{ fontSize: 26 }} />}
      sections={formSections}
      isDeclarationChecked={declarationChecked}
      onDeclarationChange={(checked) => setDeclarationChecked(checked)}
      onSaveDraft={() => showToast('Shared Employee Award progress saved to session draft.', 'info')}
      onReset={() => resetFormFully(true)}
      onCancel={() => window.history.back()}
      onSubmit={handleSubmit(
        (data) => {
          handleFormSubmission(data);
        },
        (validationErrors) => {
          console.error("Form Validation Failed! Blocked inputs:", validationErrors);
          showToast(`Please fill all mandatory fields: ${Object.keys(validationErrors).join(', ')}`, 'warning');
        }
      )}
    />
  );
};