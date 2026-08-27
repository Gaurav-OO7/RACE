import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Grid, TextField, Typography } from '@mui/material';
import { Group, AccountBox, School, AssignmentInd } from '@mui/icons-material';
import { FormLayoutShell } from '../Forms/FormLayoutShell';
import { DocumentUploadArea } from './DocumentUploadArea';
import { submitNomination, uploadFileToDMS } from "../../ApiService/awardApi";
import { useToast } from '../../components/ui/ToastContext';

interface PeopleExcellenceInputs {
  // Section 1: Employee Details
  employeeNo: string;
  employeeName: string;
  designation: string;
  department: string;

  // Section 2: Detailed Description Parameters
  mentoringObjectives: string;
  intellectualSupport: string;
  feedbackMentees: string;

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

export const PeopleExcellenceForm: React.FC = () => {
  const { showToast } = useToast();

  const [declarationChecked, setDeclarationChecked] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [hodUploadedFiles, setHodUploadedFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<PeopleExcellenceInputs>({
    defaultValues: {
      employeeNo: '',
      employeeName: '',
      designation: '',
      department: '',
      mentoringObjectives: '',
      intellectualSupport: '',
      feedbackMentees: '',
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

  const handleFormSubmission = async (data: PeopleExcellenceInputs) => {
    setIsSubmitting(true);
    try {
      // 1. Upload Employee / User Attachment to DMS if available
      let userAttachmentReference: string | null = null;
      if (uploadedFiles.length > 0) {
        const fileToUpload = uploadedFiles[0];
        const dmsResponse: any = await uploadFileToDMS(fileToUpload, data.employeeNo, "PEOPLE_EXCELLENCE Award");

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
        const hodDmsResponse: any = await uploadFileToDMS(hodFileToUpload, data.hodEmployeeNo, "PEOPLE_EXCELLENCE Award");

        if (hodDmsResponse?.data?.data) {
          userAttachmentReferenceHOD = String(hodDmsResponse.data.data);
        } else if (hodDmsResponse?.data && typeof hodDmsResponse.data === "string") {
          userAttachmentReferenceHOD = hodDmsResponse.data;
        }
      }

      // 3. Construct API Payload strictly matching backend schema
      const payload = {
        category: "PEOPLE_EXCELLENCE",
        employeeNo: data.employeeNo,
        employeeName: data.employeeName,
        designation: data.designation,
        department: data.department,
        email: "",
        contactNo: "",
        userId: data.employeeNo,
        fy: "2026-2027",
        quarter: "Q1",
        initiative: null,
        impactArea: null,
        startDate: null,
        completionDate: null,
        problemDescription: null,
        solutionImplemented: null,
        costIncurred: 0,
        tangibleBenefits: null,
        supportingattachmentuser: userAttachmentReference,
        mentoringObjectives: data.mentoringObjectives,
        intellectualSupport: data.intellectualSupport,
        menteeFeedback: data.feedbackMentees,
        uId: null,
        vendorName: null,
        outstandingDeliverables: null,
        departmentImpact: null,
        teamName: null,
        projectTitle: null,
        projectDescription: null,
        projectCost: 0,
        teamMembers: [],
        nominatedByEmpNo: data.nomineeEmployeeNo,
        nominatedByName: data.nomineeName,
        nominatedByDesignation: data.nomineeDesignation,
        approvedByEmpNo: data.hodEmployeeNo,
        approvedByName: data.hodName,
        approvedByDesignation: data.hodDesignation,
        hodRemarks: data.hodRecommendationRemarks,
        supportingattachmenthod: userAttachmentReferenceHOD,
        createdBy: data.employeeNo
      };

      // 4. Submit Nomination to Backend API
      const result = await submitNomination(payload);

      if (result.success) {
        resetFormFully(false);
        showToast(result.message || "People Excellence nomination submitted successfully!", "success");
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
      title: '1. Employee Details',
      icon: <AccountBox />,
      content: (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Employee No."
              fullWidth
              error={!!errors.employeeNo}
              helperText={errors.employeeNo?.message}
              {...register('employeeNo', { required: 'Employee Number is required' })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Name"
              fullWidth
              error={!!errors.employeeName}
              helperText={errors.employeeName?.message}
              {...register('employeeName', { required: 'Employee Name is required' })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Designation"
              fullWidth
              error={!!errors.designation}
              helperText={errors.designation?.message}
              {...register('designation', { required: 'Designation is required' })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Department"
              fullWidth
              error={!!errors.department}
              helperText={errors.department?.message}
              {...register('department', { required: 'Department allocation is required' })}
            />
          </Grid>
        </Grid>
      )
    },
    {
      title: '2. Detailed Description & Mentorship Matrix Metrics',
      icon: <School />,
      content: (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12 }}>
            <TextField
              label="Mentoring Objectives"
              placeholder="Describe specific career objectives achieved by individuals mentored. Include details such as Name of MENTEE, Career advancements, skills development, or any other relevant achievements."
              multiline
              rows={4}
              fullWidth
              error={!!errors.mentoringObjectives}
              helperText={errors.mentoringObjectives?.message}
              {...register('mentoringObjectives', { required: 'Mentoring objectives and mentee case validation data are required' })}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              label="Intellectual Support"
              placeholder="Highlight instances where the nominee shared knowledge, expertise, and guidance to help mentees develop intellectually. Include examples of mentorship in specific projects, skill development, or problem-solving."
              multiline
              rows={4}
              fullWidth
              error={!!errors.intellectualSupport}
              helperText={errors.intellectualSupport?.message}
              {...register('intellectualSupport', { required: 'Intellectual framework metrics context is required' })}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              label="Feedback from Mentees"
              placeholder="Include feedback from mentees, if available. This could be in the form of testimonials or quotes expressing the mentees' gratitude for the nominee's mentorship."
              multiline
              rows={4}
              fullWidth
              error={!!errors.feedbackMentees}
              helperText={errors.feedbackMentees?.message}
              {...register('feedbackMentees', { required: 'Mentee direct feedback tracking data is required' })}
            />
          </Grid>
          
          {/* User Supporting Documents */}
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
      title: '3. Nominated By',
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
      title: '4. Approved by (HOD)',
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
      awardTitle="People Excellence Award"
      awardIcon={<Group sx={{ fontSize: 36 }} />}
      sections={formSections}
      isDeclarationChecked={declarationChecked}
      onDeclarationChange={(checked) => setDeclarationChecked(checked)}
      onSaveDraft={() => showToast('People Excellence progress cached to active layout session.', 'info')}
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