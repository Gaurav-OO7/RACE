import React, { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import {
  Grid,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Box,
  Typography
} from '@mui/material';
import {
  Groups,
  Add,
  Delete,
  Info,
  Hub,
  Task,
  AssignmentInd
} from '@mui/icons-material';
import { FormLayoutShell } from '../Forms/FormLayoutShell';
import { DocumentUploadArea } from './DocumentUploadArea';
import { submitNomination, uploadFileToDMS } from "../../ApiService/awardApi";
import { useToast } from '../../components/ui/ToastContext';

interface TeamMember {
  employeeNo: string;
  isOffRole: boolean;
  name: string;
  designation: string;
  department: string;
  contactNumber: string;
  email: string;
}

interface DreamTeamInputs {
  // Section 1: Core Team Identity
  teamName: string;
  projectTitle: string;
  impactArea: string;

  // Team Roster Matrix
  members: TeamMember[];

  // Section 2: Detailed Description Parameters
  problemStatement: string;
  solutionImplemented: string;
  projectCost: string;
  benefitsRealized: string;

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

export const DreamTeamForm: React.FC = () => {
  const { showToast } = useToast();

  const [declarationChecked, setDeclarationChecked] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [hodUploadedFiles, setHodUploadedFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors }
  } = useForm<DreamTeamInputs>({
    defaultValues: {
      teamName: '',
      projectTitle: '',
      impactArea: '',
      problemStatement: '',
      solutionImplemented: '',
      projectCost: '',
      benefitsRealized: '',
      members: [
        {
          employeeNo: '',
          isOffRole: false,
          name: '',
          designation: '',
          department: '',
          contactNumber: '',
          email: ''
        }
      ],
      nomineeEmployeeNo: '',
      nomineeName: '',
      nomineeDesignation: '',
      hodEmployeeNo: '',
      hodName: '',
      hodDesignation: '',
      hodRecommendationRemarks: ''
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'members'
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

  const handleFormSubmission = async (data: DreamTeamInputs) => {
    setIsSubmitting(true);
    try {
      // Primary Employee identifier derived from nominator or team lead
      const primaryEmployeeId = data.nomineeEmployeeNo || data.members[0]?.employeeNo || 'DREAM_TEAM_LEAD';

      // 1. Upload Employee / User Attachment to DMS if available
      let userAttachmentReference: string | null = null;
      if (uploadedFiles.length > 0) {
        const fileToUpload = uploadedFiles[0];
        const dmsResponse: any = await uploadFileToDMS(fileToUpload, primaryEmployeeId, "DREAM_TEAM Award");

        if (dmsResponse?.data?.data) {
          userAttachmentReference = String(dmsResponse.data.data);
        } else if (dmsResponse?.data && typeof dmsResponse.data === "string") {
          userAttachmentReference = dmsResponse.data;
        }
      }

      // 2. Upload HOD Attachment to DMS if available
      let userAttachmentReferenceHOD: string | null = null;
      if (hodUploadedFiles.length > 0) {
        const hodFileToUpload = hodUploadedFiles[0];
        const hodDmsResponse: any = await uploadFileToDMS(hodFileToUpload, data.hodEmployeeNo, "DREAM_TEAM Award");

        if (hodDmsResponse?.data?.data) {
          userAttachmentReferenceHOD = String(hodDmsResponse.data.data);
        } else if (hodDmsResponse?.data && typeof hodDmsResponse.data === "string") {
          userAttachmentReferenceHOD = hodDmsResponse.data;
        }
      }

      // 3. Map team members matrix array matching API expectations
      const mappedTeamMembers = data.members.map((member) => ({
        employeeNo: member.employeeNo,
        employeeName: member.name,
        designation: member.designation,
        department: member.department,
        email: member.email,
        contactNo: member.contactNumber
      }));

      // 4. Construct API Payload strictly matching backend schema
      const payload = {
        category: "DREAM_TEAM",
        employeeNo: primaryEmployeeId,
        employeeName: data.members[0]?.name || "",
        designation: data.members[0]?.designation || "",
        department: data.members[0]?.department || "",
        email: data.members[0]?.email || "",
        contactNo: data.members[0]?.contactNumber || "",
        userId: primaryEmployeeId,
        fy: "2026-2027",
        quarter: "Q1",
        initiative: null,
        impactArea: data.impactArea,
        startDate: null,
        completionDate: null,
        problemDescription: data.problemStatement,
        solutionImplemented: data.solutionImplemented,
        costIncurred: Number(data.projectCost) || 0,
        tangibleBenefits: data.benefitsRealized,
        supportingattachmentuser: userAttachmentReference,
        mentoringObjectives: null,
        intellectualSupport: null,
        menteeFeedback: null,
        uId: null,
        vendorName: null,
        outstandingDeliverables: null,
        departmentImpact: null,
        teamName: data.teamName,
        projectTitle: data.projectTitle,
        projectDescription: data.problemStatement,
        projectCost: Number(data.projectCost) || 0,
        teamMembers: mappedTeamMembers,
        nominatedByEmpNo: data.nomineeEmployeeNo,
        nominatedByName: data.nomineeName,
        nominatedByDesignation: data.nomineeDesignation,
        approvedByEmpNo: data.hodEmployeeNo,
        approvedByName: data.hodName,
        approvedByDesignation: data.hodDesignation,
        hodRemarks: data.hodRecommendationRemarks,
        supportingattachmenthod: userAttachmentReferenceHOD,
        createdBy: primaryEmployeeId
      };

      // 5. Submit Nomination to Backend API
      const result = await submitNomination(payload);

      if (result.success) {
        resetFormFully(false);
        showToast(result.message || "Dream Team Award nomination submitted successfully!", "success");
      } else {
        showToast(result.message || "Failed to submit nomination.", "error");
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
      title: '1. Group Cluster & Strategic Initiative Core Identity',
      icon: <Info />,
      content: (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="Nominated Cross-Functional Team Name"
              fullWidth
              error={!!errors.teamName}
              helperText={errors.teamName?.message}
              {...register('teamName', { required: 'Unified group identifier name is required' })}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="Core Joint Project Title"
              fullWidth
              error={!!errors.projectTitle}
              helperText={errors.projectTitle?.message}
              {...register('projectTitle', { required: 'Master program operational banner header is required' })}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="Primary Cross-Unit Impact Vector"
              placeholder="Choose from the orange highlighted list"
              fullWidth
              error={!!errors.impactArea}
              helperText={errors.impactArea?.message}
              {...register('impactArea', { required: 'Operational structural integration footprint label is required' })}
            />
          </Grid>
        </Grid>
      )
    },
    {
      title: '2. Dynamic Interdisciplinary Team Members Core Grid Matrix',
      icon: <Hub />,
      content: (
        <Box>
          <TableContainer component={Paper} variant="outlined" sx={{ mb: 2, overflowX: 'auto' }}>
            <Table size="small">
              <TableHead sx={{ bgcolor: 'background.default' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700, minWidth: 140 }}>Emp No / Partner UID</TableCell>
                  <TableCell sx={{ fontWeight: 700, minWidth: 160 }}>Resource Full Name</TableCell>
                  <TableCell sx={{ fontWeight: 700, minWidth: 150 }}>Designation</TableCell>
                  <TableCell sx={{ fontWeight: 700, minWidth: 140 }}>Department</TableCell>
                  <TableCell sx={{ fontWeight: 700, minWidth: 140 }}>Contact No</TableCell>
                  <TableCell sx={{ fontWeight: 700, minWidth: 180 }}>Corporate Email</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700, minWidth: 60 }}>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {fields.map((field, index) => (
                  <TableRow key={field.id}>
                    <TableCell>
                      <TextField
                        size="small"
                        fullWidth
                        variant="standard"
                        error={!!errors.members?.[index]?.employeeNo}
                        {...register(`members.${index}.employeeNo` as const, { required: true })}
                      />
                    </TableCell>
                    <TableCell>
                      <TextField
                        size="small"
                        fullWidth
                        variant="standard"
                        error={!!errors.members?.[index]?.name}
                        {...register(`members.${index}.name` as const, { required: true })}
                      />
                    </TableCell>
                    <TableCell>
                      <TextField
                        size="small"
                        fullWidth
                        variant="standard"
                        {...register(`members.${index}.designation` as const)}
                      />
                    </TableCell>
                    <TableCell>
                      <TextField
                        size="small"
                        fullWidth
                        variant="standard"
                        {...register(`members.${index}.department` as const)}
                      />
                    </TableCell>
                    <TableCell>
                      <TextField
                        size="small"
                        fullWidth
                        variant="standard"
                        {...register(`members.${index}.contactNumber` as const)}
                      />
                    </TableCell>
                    <TableCell>
                      <TextField
                        size="small"
                        fullWidth
                        variant="standard"
                        error={!!errors.members?.[index]?.email}
                        {...register(`members.${index}.email` as const, { required: true })}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <IconButton onClick={() => remove(index)} disabled={fields.length === 1}>
                        <Delete color="error" fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <Button
            variant="outlined"
            startIcon={<Add />}
            onClick={() =>
              append({
                employeeNo: '',
                isOffRole: false,
                name: '',
                designation: '',
                department: '',
                contactNumber: '',
                email: ''
              })
            }
          >
            Add Team Members Details
          </Button>
        </Box>
      )
    },
    {
      title: '3. Detailed Description of Project Concluded in FY 2025-2026 Q2',
      icon: <Task />,
      content: (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12 }}>
            <TextField
              label="Root Conflict / Systemic Problem Statement Context"
              placeholder="Provide problem description details concluded during the Q2 cycle."
              multiline
              rows={3}
              fullWidth
              error={!!errors.problemStatement}
              helperText={errors.problemStatement?.message}
              {...register('problemStatement', { required: 'Detailed process optimization requirement case analysis is required' })}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              label="Integrated Collaborative Solution Architecture Framework"
              placeholder="Detail the solutions implemented to resolve the operational blockages."
              multiline
              rows={3}
              fullWidth
              error={!!errors.solutionImplemented}
              helperText={errors.solutionImplemented?.message}
              {...register('solutionImplemented', { required: 'Cross-functional engineering system outcome summary is required' })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Cost Incurred for the Project (in Rs)"
              fullWidth
              error={!!errors.projectCost}
              helperText={errors.projectCost?.message}
              {...register('projectCost', { required: 'Consolidated engineering cost valuation auditing metrics are required' })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Tangible Benefits (Savings / Productivity / TAT / Additional Revenue / CSAT Score / etc)"
              fullWidth
              error={!!errors.benefitsRealized}
              helperText={errors.benefitsRealized?.message}
              {...register('benefitsRealized', { required: 'Enterprise integration value verification parameters are required' })}
            />
          </Grid>

          {/* User Supporting Documents Target Block */}
          <Grid size={{ xs: 12 }} sx={{ mt: 2 }}>
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1, fontWeight: 600 }}>
              Supporting Documents (Share the attachment separately via corporate email channel)
            </Typography>
            <DocumentUploadArea key={`employee-upload-${resetKey}`} onFilesChanged={(files) => setUploadedFiles(files)} />
          </Grid>
        </Grid>
      )
    },
    {
      title: '4. Nominated By',
      icon: <AssignmentInd />,
      content: (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="Nominator Employee No."
              fullWidth
              error={!!errors.nomineeEmployeeNo}
              helperText={errors.nomineeEmployeeNo?.message}
              {...register('nomineeEmployeeNo', { required: 'Nominator identity index tracking is required' })}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="Nominator Name"
              fullWidth
              error={!!errors.nomineeName}
              helperText={errors.nomineeName?.message}
              {...register('nomineeName', { required: 'Nominator validation profile name is required' })}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="Nominator Designation"
              fullWidth
              error={!!errors.nomineeDesignation}
              helperText={errors.nomineeDesignation?.message}
              {...register('nomineeDesignation', { required: 'Nominator functional title designation is required' })}
            />
          </Grid>
        </Grid>
      )
    },
    {
      title: '5. Approved by (HOD)',
      icon: <AssignmentInd />,
      content: (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="HOD Employee No."
              fullWidth
              error={!!errors.hodEmployeeNo}
              helperText={errors.hodEmployeeNo?.message}
              {...register('hodEmployeeNo', { required: 'HOD authority workflow clearance ID is required' })}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="HOD Name"
              fullWidth
              error={!!errors.hodName}
              helperText={errors.hodName?.message}
              {...register('hodName', { required: 'HOD corporate name layout is required' })}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              label="HOD Designation"
              fullWidth
              error={!!errors.hodDesignation}
              helperText={errors.hodDesignation?.message}
              {...register('hodDesignation', { required: 'HOD structural tracking designation is required' })}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              label="Recommendation Remarks by HOD"
              fullWidth
              multiline
              rows={3}
              error={!!errors.hodRecommendationRemarks}
              helperText={errors.hodRecommendationRemarks?.message}
              {...register('hodRecommendationRemarks', { required: 'HOD structural authorization remarks are mandatory' })}
            />
          </Grid>
          {/* HOD Supporting Documents */}
          <Grid size={{ xs: 12 }} sx={{ mt: 2 }}>
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1, fontWeight: 600 }}>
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
      awardTitle="Dream Team Award"
      awardDescription="Celebrating dynamic cross-functional team synergy, operational alignment integration, and scalable joint initiative victories."
      awardIcon={<Groups sx={{ fontSize: 36 }} />}
      sections={formSections}
      isDeclarationChecked={declarationChecked}
      onDeclarationChange={(checked) => setDeclarationChecked(checked)}
      onSaveDraft={() => showToast('Dynamic Team Allocation Record Stack Cached.', 'info')}
      onReset={() => resetFormFully(true)}
      onSubmit={handleSubmit(
        (data) => {
          handleFormSubmission(data);
        },
        (validationErrors) => {
          console.error("Form Validation Failed! Blocked inputs:", validationErrors);
          showToast(`Please fill all mandatory fields: ${Object.keys(validationErrors).join(', ')}`, 'warning');
        }
      )}
      onCancel={() => window.history.back()}
    />
  );
};