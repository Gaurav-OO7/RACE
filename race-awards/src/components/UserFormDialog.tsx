import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  TextField,
  MenuItem,
  FormControlLabel,
  Switch,
  Box,
  Avatar,
  Typography,
  IconButton,
  Stack,
  FormHelperText,
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import { PhotoCamera, Close as CloseIcon } from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { User, MasterOption, CreateUserPayload } from '../../src/ApiService/axios';

import { PageRightsCard } from './PageRightsCard';
import { DepartmentRightsCard } from './DepartmentRightsCard';

const userSchema = z
  .object({
    employeeNo: z.string().min(1, 'Employee No is required'),
    employeeName: z.string().min(1, 'Employee Name is required'),
    email: z.string().email('Invalid email address'),
    mobileNo: z.string().optional(),
    password: z.string().optional(),
    confirmPassword: z.string().optional(),
    role: z.string().min(1, 'Role is required'),
    department: z.string().min(1, 'Department is required'),
    designation: z.string().optional(),
    company: z.string().optional(),
    employeeType: z.string().optional(),
    profileImage: z.string().optional(),
    isActive: z.boolean(),
    pageIds: z.array(z.number()).min(1, 'At least one page right must be selected'),
    departmentIds: z.array(z.number()).min(1, 'At least one department right must be selected'),
  })
  .superRefine((data, ctx) => {
    // Validate password when provided or during user creation
    if (data.password || data.confirmPassword) {
      if (!data.password || data.password.length < 8) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['password'],
          message: 'Password must be at least 8 characters',
        });
      }
      if (data.password !== data.confirmPassword) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['confirmPassword'],
          message: 'Passwords do not match',
        });
      }
    }
  });

type UserFormData = z.infer<typeof userSchema>;

interface UserFormDialogProps {
  open: boolean;
  user?: User | null;
  onClose: () => void;
  onSubmit: (data: CreateUserPayload) => Promise<void>;
  pagesMaster: MasterOption[];
  departmentsMaster: MasterOption[];
  rolesMaster: MasterOption[];
  companiesMaster: MasterOption[];
}

export const UserFormDialog: React.FC<UserFormDialogProps> = ({
  open,
  user,
  onClose,
  onSubmit,
  pagesMaster,
  departmentsMaster,
  rolesMaster,
  companiesMaster,
}) => {
  const [submitting, setSubmitting] = useState(false);
  const isEdit = Boolean(user);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<UserFormData>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      employeeNo: '',
      employeeName: '',
      email: '',
      mobileNo: '',
      password: '',
      confirmPassword: '',
      role: '',
      department: '',
      designation: '',
      company: '',
      employeeType: '',
      profileImage: '',
      isActive: true,
      pageIds: [],
      departmentIds: [],
    },
  });

  useEffect(() => {
    if (user && open) {
      // Normalize isActive value whether it comes as string "Y"/"N" or boolean
      const activeStatus =
        typeof user.isActive === 'string'
          ? (user.isActive as string).toUpperCase() === 'Y'
          : Boolean(user.isActive);

      reset({
        employeeNo: user.employeeNo || '',
        employeeName: user.employeeName || '',
        email: user.email || '',
        mobileNo: user.mobileNo || '',
        role: user.role || '',
        department: user.department || '',
        designation: user.designation || '',
        company: user.company || '',
        employeeType: user.employeeType || '',
        profileImage: user.profileImage || '',
        isActive: activeStatus,
        pageIds: user.pageIds || [],
        departmentIds: user.departmentIds || [],
        password: '',
        confirmPassword: '',
      });
    } else if (open) {
      reset({
        employeeNo: '',
        employeeName: '',
        email: '',
        mobileNo: '',
        password: '',
        confirmPassword: '',
        role: '',
        department: '',
        designation: '',
        company: '',
        employeeType: '',
        profileImage: '',
        isActive: true,
        pageIds: [],
        departmentIds: [],
      });
    }
  }, [user, reset, open]);

  const profileImage = watch('profileImage');

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setValue('profileImage', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFormSubmit = async (data: UserFormData) => {
    setSubmitting(true);
    try {
      const payload: CreateUserPayload = {
        ...data,
        isActive: data.isActive,
      } as unknown as CreateUserPayload;

      await onSubmit(payload);
      onClose();
    } catch (error) {
      console.error('Error saving user:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const getOptionLabel = (option: MasterOption) =>
    option.displayText || option.name || option.value || '';

  const getOptionValue = (option: MasterOption) =>
    option.value || option.name || option.displayText || '';

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ m: 0, p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          {isEdit ? 'Edit User' : 'Create User'}
        </Typography>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        <Box component="form" id="user-form" onSubmit={handleSubmit(handleFormSubmit)}>
          <Grid container spacing={2}>
            {/* Avatar Upload Header */}
            <Grid size={{ xs: 12 }} sx={{ display: 'flex', justifyContent: 'center' }}>
              <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                <Avatar src={profileImage} sx={{ width: 80, height: 80 }} />
                <Button variant="outlined" component="label" startIcon={<PhotoCamera />}>
                  Upload
                  <input hidden accept="image/*" type="file" onChange={handleImageUpload} />
                </Button>
              </Stack>
            </Grid>

            {/* Employee No */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="employeeNo"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Employee No"
                    fullWidth
                    error={!!errors.employeeNo}
                    helperText={errors.employeeNo?.message}
                    disabled={isEdit}
                  />
                )}
              />
            </Grid>

            {/* Employee Name */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="employeeName"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Employee Name"
                    fullWidth
                    error={!!errors.employeeName}
                    helperText={errors.employeeName?.message}
                  />
                )}
              />
            </Grid>

            {/* Email */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="email"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Email"
                    fullWidth
                    error={!!errors.email}
                    helperText={errors.email?.message}
                  />
                )}
              />
            </Grid>

            {/* Mobile No */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="mobileNo"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Mobile No"
                    fullWidth
                    error={!!errors.mobileNo}
                    helperText={errors.mobileNo?.message}
                  />
                )}
              />
            </Grid>

            {/* Passwords (Create Mode Only) */}
            {!isEdit && (
              <>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name="password"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        type="password"
                        label="Password"
                        fullWidth
                        error={!!errors.password}
                        helperText={errors.password?.message}
                      />
                    )}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name="confirmPassword"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        type="password"
                        label="Confirm Password"
                        fullWidth
                        error={!!errors.confirmPassword}
                        helperText={errors.confirmPassword?.message}
                      />
                    )}
                  />
                </Grid>
              </>
            )}

            {/* Role */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="role"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    select
                    label="Role"
                    fullWidth
                    error={!!errors.role}
                    helperText={errors.role?.message}
                  >
                    {rolesMaster.map((r) => (
                      <MenuItem key={r.id} value={getOptionValue(r)}>
                        {getOptionLabel(r)}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Grid>

            {/* Department */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="department"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    select
                    label="Department"
                    fullWidth
                    error={!!errors.department}
                    helperText={errors.department?.message}
                  >
                    {departmentsMaster.map((d) => (
                      <MenuItem key={d.id} value={getOptionValue(d)}>
                        {getOptionLabel(d)}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Grid>

            {/* Designation */}
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="designation"
                control={control}
                render={({ field }) => <TextField {...field} label="Designation" fullWidth />}
              />
            </Grid>

            {/* Company */}
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="company"
                control={control}
                render={({ field }) => (
                  <TextField {...field} select label="Company" fullWidth>
                    {companiesMaster.map((c) => (
                      <MenuItem key={c.id} value={getOptionValue(c)}>
                        {getOptionLabel(c)}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Grid>

            {/* Employee Type */}
            <Grid size={{ xs: 12, sm: 4 }}>
              <Controller
                name="employeeType"
                control={control}
                render={({ field }) => (
                  <TextField {...field} select label="Employee Type" fullWidth>
                    <MenuItem value="Permanent">Permanent</MenuItem>
                    <MenuItem value="Contractual">Contractual</MenuItem>
                    <MenuItem value="Intern">Intern</MenuItem>
                  </TextField>
                )}
              />
            </Grid>

            {/* Is Active */}
            <Grid size={{ xs: 12 }}>
              <Controller
                name="isActive"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={<Switch checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />}
                    label="Active Status"
                  />
                )}
              />
            </Grid>

            {/* Page Rights */}
            <Grid size={{ xs: 12 }}>
              <Controller
                name="pageIds"
                control={control}
                render={({ field }) => (
                  <PageRightsCard
                    pages={pagesMaster}
                    selectedIds={field.value}
                    onChange={field.onChange}
                    error={errors.pageIds?.message}
                  />
                )}
              />
              {errors.pageIds && <FormHelperText error>{errors.pageIds.message}</FormHelperText>}
            </Grid>

            {/* Department Rights */}
            <Grid size={{ xs: 12 }}>
              <Controller
                name="departmentIds"
                control={control}
                render={({ field }) => (
                  <DepartmentRightsCard
                    departments={departmentsMaster}
                    selectedIds={field.value}
                    onChange={field.onChange}
                    error={errors.departmentIds?.message}
                  />
                )}
              />
              {errors.departmentIds && <FormHelperText error>{errors.departmentIds.message}</FormHelperText>}
            </Grid>
          </Grid>
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>
        <LoadingButton type="submit" form="user-form" variant="contained" loading={submitting}>
          {isEdit ? 'Update' : 'Save'}
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
};