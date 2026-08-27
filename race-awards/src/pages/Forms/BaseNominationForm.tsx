import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Grid, Card, CardContent, Typography, TextField, Button, Box } from '@mui/material';
import { CloudUpload, Save, Send, ArrowBack } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

interface FormInputs {
  employeeId: string;
  employeeName: string;
  department: string;
  justification: string;
  impactMetric: string;
}

interface BaseFormProps {
  awardTitle: string;
}

export const BaseNominationForm: React.FC<BaseFormProps> = ({ awardTitle }) => {
  const navigate = useNavigate();
  const { control, handleSubmit } = useForm<FormInputs>({
    defaultValues: { employeeId: '', employeeName: '', department: '', justification: '', impactMetric: '' }
  });

  const onSubmitForm = (data: FormInputs) => {
    console.log(`Submitting nomination for ${awardTitle}:`, data);
    navigate('/dashboard');
  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmitForm)} sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <Box>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/new-nomination')} color="secondary" sx={{ mb: 2 }}>
          Back to Categories
        </Button>
      </Box>

      {/* Employee Context Matrix */}
      <Card>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }} color="secondary">1. Employee Details</Typography>
          <Grid container spacing={3}>
  {/* Row 1: Employee ID & Name */}
  <Grid size={{ xs: 12, sm: 6 }}>
    <Controller name="employeeId" control={control} rules={{ required: true }} render={({ field }) => (
      <TextField {...field} label="Nominee Employee ID" fullWidth required />
    )} />
  </Grid>
  
  <Grid size={{ xs: 12, sm: 6 }}>
    <Controller name="employeeName" control={control} rules={{ required: true }} render={({ field }) => (
      <TextField {...field} label="Nominee Full Name" fullWidth required />
    )} />
  </Grid>
  
  {/* Row 2: Department */}
  <Grid size={{ xs: 12 }}>
    <Controller name="department" control={control} rules={{ required: true }} render={({ field }) => (
      <TextField {...field} label="Department / Business Unit" fullWidth required />
    )} />
  </Grid>
</Grid>
        </CardContent>
      </Card>

      {/* Strategic Justification Metrics */}
      <Card>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }} color="secondary">2. Award Justification & Details</Typography>
          <Grid container spacing={3}>
  <Grid size={{ xs: 12 }}>
    <Controller name="justification" control={control} rules={{ required: true }} render={({ field }) => (
      <TextField {...field} label={`Why do they deserve the ${awardTitle}?`} multiline rows={4} fullWidth required />
    )} />
  </Grid>
  <Grid size={{ xs: 12 }}>
    <Controller name="impactMetric" control={control} rules={{ required: true }} render={({ field }) => (
      <TextField {...field} label="Key Business Performance Metrics Impacted" multiline rows={2} fullWidth required />
    )} />
  </Grid>
</Grid>
        </CardContent>
      </Card>

      {/* Supporting Content Asset Blocks */}
      <Card>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }} color="secondary">3. Supporting Documentation</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Upload PDFs, case studies, or slide decks proving performance excellence metrics.
          </Typography>
          <Button variant="outlined" component="label" startIcon={<CloudUpload />} color="secondary">
            Upload Performance Artifacts
            <input type="file" hidden multiple />
          </Button>
        </CardContent>
      </Card>

      {/* Action Dispatch Triggers */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
        <Button variant="outlined" color="secondary" startIcon={<Save />} size="large" onClick={() => navigate('/dashboard')}>
          Save Draft
        </Button>
        <Button variant="contained" color="primary" type="submit" startIcon={<Send />} size="large">
          Submit Nomination
        </Button>
      </Box>
    </Box>
  );
};