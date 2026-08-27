import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Grid, TextField, Typography } from '@mui/material';
import { EmojiEvents, AccountBox, Task, AssignmentInd } from '@mui/icons-material';
import { FormLayoutShell } from '../Forms/FormLayoutShell';
import { DocumentUploadArea } from './DocumentUploadArea';
import { submitNomination, uploadFileToDMS } from "../../ApiService/awardApi";
import { useToast } from '../../components/ui/ToastContext';

interface AceAwardInputs {
  // Section 1: Employee Details
  employeeNo: string; // Used for UID (Unique ID)
  employeeName: string;
  designation: string;
  department: string;
  contactNumber: string;
  vendorName: string;

  // Section 2: Detailed Description Parameters
  outstandingDeliverables: string;
  departmentImpact: string;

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

export const AceAwardForm: React.FC = () => {
  const { showToast } = useToast();

  const [declarationChecked, setDeclarationChecked] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [hodUploadedFiles, setHodUploadedFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<AceAwardInputs>({
    defaultValues: {
      employeeNo: '',
      employeeName: '',
      designation: '',
      department: '',
      contactNumber: '',
      vendorName: '',
      outstandingDeliverables: '',
      departmentImpact: '',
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

  const handleFormSubmission = async (data: AceAwardInputs) => {
    setIsSubmitting(true);
    try {
      // 1. Upload Employee Attachment to DMS if available
      let userAttachmentReference: string | null = null;
      if (uploadedFiles.length > 0) {
        const fileToUpload = uploadedFiles[0];
        const dmsResponse: any = await uploadFileToDMS(fileToUpload, data.employeeNo, "ACE Award");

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
        const hodDmsResponse: any = await uploadFileToDMS(hodFileToUpload, data.hodEmployeeNo, "ACE Award");

        if (hodDmsResponse?.data?.data) {
          userAttachmentReferenceHOD = String(hodDmsResponse.data.data);
        } else if (hodDmsResponse?.data && typeof hodDmsResponse.data === "string") {
          userAttachmentReferenceHOD = hodDmsResponse.data;
        }
      }

      // 3. Construct API Payload matching backend schema
      const payload = {
        category: "ACE",
        employeeNo: data.employeeNo,
        employeeName: data.employeeName,
        designation: data.designation,
        department: data.department,
        email: "",
        contactNo: data.contactNumber,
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
        mentoringObjectives: null,
        intellectualSupport: null,
        menteeFeedback: null,
        uId: data.employeeNo,
        vendorName: data.vendorName,
        outstandingDeliverables: data.outstandingDeliverables,
        departmentImpact: data.departmentImpact,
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

      // 4. Send API request
      const result = await submitNomination(payload);

      if (result.success) {
        resetFormFully(false);
        showToast(result.message || "ACE Nomination submitted successfully!", "success");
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
              label="UID (Unique ID)"
              fullWidth
              error={!!errors.employeeNo}
              helperText={errors.employeeNo?.message}
              {...register('employeeNo', { required: 'UID is required' })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Name"
              fullWidth
              error={!!errors.employeeName}
              helperText={errors.employeeName?.message}
              {...register('employeeName', { required: 'Name is required' })}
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
              {...register('department', { required: 'Department is required' })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Contact No"
              fullWidth
              error={!!errors.contactNumber}
              helperText={errors.contactNumber?.message}
              {...register('contactNumber', { required: 'Contact number is required' })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Vendor Name"
              fullWidth
              error={!!errors.vendorName}
              helperText={errors.vendorName?.message}
              {...register('vendorName', { required: 'Vendor name is required' })}
            />
          </Grid>
        </Grid>
      )
    },
    {
      title: '2. Detailed Description & Deliverables Analysis',
      icon: <Task />,
      content: (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12 }}>
            <TextField
              label="Outstanding Deliverables during Q3"
              placeholder="Provide a detailed list and analysis of outstanding target milestones, deliverables, and system execution footprints completed during the Q3 processing cycle."
              multiline
              rows={4}
              fullWidth
              error={!!errors.outstandingDeliverables}
              helperText={errors.outstandingDeliverables?.message}
              {...register('outstandingDeliverables', { required: 'Q3 outstanding deliverables context tracking data is required' })}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              label="Impact to the departmental functioning (Qualitative / Quantitative)"
              placeholder="Highlight distinct service level optimizations, performance enhancements, productivity multipliers, or operational value added to the departmental unit."
              multiline
              rows={4}
              fullWidth
              error={!!errors.departmentImpact}
              helperText={errors.departmentImpact?.message}
              {...register('departmentImpact', { required: 'Department functioning processing metrics evaluation is required' })}
            />
          </Grid>
          
          {/* Employee Attachment */}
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
          {/* HOD Attachment */}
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
      awardTitle="ACE Award"
      awardIcon={<EmojiEvents sx={{ fontSize: 36 }} />}
      sections={formSections}
      isDeclarationChecked={declarationChecked}
      onDeclarationChange={(checked) => setDeclarationChecked(checked)}
      onSaveDraft={() => showToast('ACE Partner progress cached to active layout session.', 'info')}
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