import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import {  Grid, TextField, Typography } from '@mui/material';
import { Woman, AccountBox, Task, AssignmentInd } from '@mui/icons-material';
import { FormLayoutShell } from './FormLayoutShell';
import { DocumentUploadArea } from './DocumentUploadArea';

// Form input contract matching the specific criteria for the female category
interface SheroesAwardInputs {
  // Section 1: Employee Details
  employeeNo: string;
  employeeName: string;
  designation: string;
  department: string;

  // Section 2: Detailed Description Parameters
  initiativeTitle: string;
  outstandingContribution: string;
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

export const SheroesAwardForm: React.FC = () => {
  const [declarationChecked, setDeclarationChecked] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<SheroesAwardInputs>({
    defaultValues: {
      employeeNo: 'EMP-SHERO-3042',
      employeeName: 'Priya Nair',
      designation: 'Senior Manager Operations Management',
      department: 'Network Automation & Infrastructure Control',
      initiativeTitle: '',
      outstandingContribution: '',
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

  const handleFormSubmission = (data: SheroesAwardInputs) => {
    const payload = {
      ...data,
      supportingAttachmentsCount: uploadedFiles.length
    };
    console.log('Sheroes Award Performance Logged:', payload);
    alert('Sheroes Award Nomination Record Logged Successfully.');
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
              slotProps={{ input: { readOnly: true } }}
              variant="filled"
              {...register('employeeNo')}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Name"
              fullWidth
              slotProps={{ input: { readOnly: true } }}
              variant="filled"
              {...register('employeeName')}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Designation"
              fullWidth
              slotProps={{ input: { readOnly: true } }}
              variant="filled"
              {...register('designation')}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Department"
              fullWidth
              slotProps={{ input: { readOnly: true } }}
              variant="filled"
              {...register('department')}
            />
          </Grid>
        </Grid>
      )
    },
    {
      title: '2. Detailed Description & Leadership Contributions',
      icon: <Task />,
      content: (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12 }}>
            <TextField
              label="Initiative / Core Assignment Title"
              fullWidth
              error={!!errors.initiativeTitle}
              helperText={errors.initiativeTitle?.message}
              {...register('initiativeTitle', { required: 'Initiative assignment context is required' })}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              label="Outstanding Contribution Narrative"
              placeholder="Provide a detailed analysis highlighting how the nominee drives change, breaks structural barriers, and demonstrates impactful leadership within the organization."
              multiline
              rows={4}
              fullWidth
              error={!!errors.outstandingContribution}
              helperText={errors.outstandingContribution?.message}
              {...register('outstandingContribution', { required: 'Outstanding contribution narrative is required' })}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              label="Qualitative / Quantitative Departmental Impact"
              placeholder="Highlight explicit operational achievements, workflow value added, or cultural progress introduced to the team dynamic."
              multiline
              rows={4}
              fullWidth
              error={!!errors.departmentImpact}
              helperText={errors.departmentImpact?.message}
              {...register('departmentImpact', { required: 'Department functioning processing metrics evaluation is required' })}
            />
          </Grid>
          
          {/* Supporting Documents Block */}
          <Grid size={{ xs: 12 }} sx={{ mt: 2 }}>
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1, fontWeight: 600 }}>
              Supporting Documents (Share the attachment separately via corporate email channel)
            </Typography>
            <DocumentUploadArea onFilesChanged={(files) => setUploadedFiles(files)} />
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
              helperText={errors.hodRecommendationRemarks?.message || 'MANDATORY FIELD'}
              {...register('hodRecommendationRemarks', { required: 'HOD structural authorization remarks are mandatory' })}
            />
          </Grid>
        </Grid>
      )
    }
  ];

  return (
    <FormLayoutShell
      awardTitle="Sheroes Award"
      awardIcon={<Woman sx={{ fontSize: 36 }} />}
      sections={formSections}
      isDeclarationChecked={declarationChecked}
      onDeclarationChange={(checked) => setDeclarationChecked(checked)}
      onSaveDraft={() => alert('Sheroes Award progress cached successfully.')}
      onReset={() => { reset(); setUploadedFiles([]); setDeclarationChecked(false); }}
      onSubmit={handleSubmit(handleFormSubmission)}
      onCancel={() => window.history.back()}
    />
  );
};