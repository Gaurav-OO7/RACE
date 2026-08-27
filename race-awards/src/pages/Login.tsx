import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  IconButton,
  InputAdornment,
  CircularProgress,
  Alert,
  Fade,
  Link,
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import BannerImage from '../assets/BANNER.jpg';
import Logo from '../assets/logo.png';

type LoginValues = { employeeNo: string; password: string };

export function LoginPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    defaultValues: { employeeNo: '', password: '' },
  });

const onSubmit = handleSubmit(async (values) => {
  setApiError(null);

  try {
    const response = await fetch('https://localhost:7179/api/AUTH/Login', {
      method: 'POST',
      headers: {
        accept: '*/*',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(values),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok || !data || !data.success) {
      throw new Error(data?.message || 'Authentication failed. Please verify credentials.');
    }

    if (data.user) {
      localStorage.setItem('employee_name', data.user.employeeName);
      localStorage.setItem('employee_initial', data.user.employeeName.charAt(0).toUpperCase());
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('pageRights', JSON.stringify(data.pageRights || []));
      if (data.token) {
        localStorage.setItem('auth_token', data.token);
      }
    }

    // Navigate to the first page in pageRights, falling back to /dashboard
    const pageRights: { pageName: string; pageUrl: string }[] = Array.isArray(data.pageRights)
      ? data.pageRights
      : [];

    const landingPage = pageRights[0]?.pageUrl || '/dashboard';

    navigate(landingPage);
  } catch (error: any) {
    console.error('API Error during authentication:', error);
    setApiError(error.message || 'Network connectivity issue. Please try again.');
  }
});

  return (
    <Box
      sx={{
        width: '100%',
        maxWidth: 2000,
        minHeight: '116vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FFFFFF',
        p: { xs: 2, sm: 4, md: 6 },
        boxSizing: 'border-box',
      }}
    >
      <Box
        sx={{
          width: '100%',
          maxWidth: 2500,
          height:'auto',
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: { xs: 4, md: 6 },
        }}
      >
        {/* Left Side: Banner Image (RACE AWARD PORTAL branding) */}
        <Box
          sx={{
            flex: 1,
            // width: '100%',
            maxWidth: 1560,
            maxHeight:2000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Box
            component="img"
            src={BannerImage}
            alt="Race Award Portal"
            sx={{
              width: '100%',
              maxWidth: 2060,
              height: '00%',
              // maxHeight:2000,
              borderRadius: 3,
              // boxShadow: '0 20px 40px -15px rgba(0, 51, 102, 0.12)',
              display: 'block',
            }}
          />
        </Box>

        {/* Right Side: Login Card */}
        <Paper
          elevation={0}
          sx={{
            width: '100%',
            maxWidth: 460,
            maxHeight: 805,
            p: { xs: 3, sm: 4.5 },
            borderRadius: 3,
            backgroundColor: '#FFFFFF',
            boxShadow: '0 20px 40px -15px rgba(0, 51, 102, 0.12), 0 0 0 1px rgba(226, 232, 240, 0.8)',
            // display: 'flex',
            // flexDirection: 'column',
          }}
        >
          {/* Top Organization Header / Logo */}
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
            <Box
              component="img"
              src={Logo}
              alt="Logo"
              sx={{
                height: 64,
                width: 'auto',
                objectFit: 'contain',
              }}
            />
          </Box>

          {/* Form Title */}
          <Typography
            variant="h5"
            sx={{
              fontWeight: 800,
              color: '#0F172A',
              mb: 3,
              fontSize: '1.65rem',
            }}
          >
            Log in
          </Typography>

          {/* Form Controls */}
          <Box component="form" onSubmit={onSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {/* API Error Toast Alert */}
            {apiError && (
              <Fade in={Boolean(apiError)}>
                <Alert
                  severity="error"
                  sx={{
                    borderRadius: 2,
                    fontSize: '0.85rem',
                  }}
                >
                  {apiError}
                </Alert>
              </Fade>
            )}

            {/* Username / Employee No */}
            <Box>
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 700,
                  color: '#0F172A',
                  mb: 0.75,
                  fontSize: '0.875rem',
                }}
              >
                Username
              </Typography>
              <TextField
                fullWidth
                variant="outlined"
                placeholder="Enter username"
                error={!!errors.employeeNo}
                helperText={errors.employeeNo?.message}
                {...register('employeeNo', { required: 'Username is required' })}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#F4F5F7',
                    borderRadius: 1.5,
                    fontSize: '0.95rem',
                    color: '#0F172A',
                    '& fieldset': { borderColor: 'transparent' },
                    '&:hover fieldset': { borderColor: '#CBD5E1' },
                    '&.Mui-focused fieldset': { borderColor: '#0A3B82' },
                  },
                  '& .MuiFormHelperText-root': { ml: 0, mt: 0.5 },
                }}
              />
            </Box>

            {/* Password */}
            <Box>
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 700,
                  color: '#0F172A',
                  mb: 0.75,
                  fontSize: '0.875rem',
                }}
              >
                Password
              </Typography>
              <TextField
                type={showPassword ? 'text' : 'password'}
                fullWidth
                variant="outlined"
                placeholder="Enter password"
                error={!!errors.password}
                helperText={errors.password?.message}
                {...register('password', { required: 'Password is required' })}
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowPassword((v) => !v)}
                          edge="end"
                          size="small"
                          sx={{ color: '#64748B' }}
                        >
                          {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#F4F5F7',
                    borderRadius: 1.5,
                    fontSize: '0.95rem',
                    color: '#0F172A',
                    '& fieldset': { borderColor: 'transparent' },
                    '&:hover fieldset': { borderColor: '#CBD5E1' },
                    '&.Mui-focused fieldset': { borderColor: '#0A3B82' },
                  },
                  '& .MuiFormHelperText-root': { ml: 0, mt: 0.5 },
                }}
              />
            </Box>

            {/* Submit Button */}
            <Button
              type="submit"
              variant="contained"
              disabled={isSubmitting}
              sx={{
                mt: 1,
                py: 1.35,
                fontSize: '0.95rem',
                fontWeight: 700,
                borderRadius: 1.5,
                backgroundColor: '#0A3B82',
                color: '#FFFFFF',
                textTransform: 'none',
                boxShadow: 'none',
                '&:hover': {
                  backgroundColor: '#072A66',
                  boxShadow: 'none',
                },
                '&.Mui-disabled': {
                  backgroundColor: '#94A3B8',
                  color: '#FFFFFF',
                },
              }}
            >
              {isSubmitting ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CircularProgress size={18} sx={{ color: '#FFFFFF' }} />
                  <span>Log In...</span>
                </Box>
              ) : (
                'Log In'
              )}
            </Button>

            {/* Footer Action Links */}
            {/* <Box
              sx={{
                display: 'flex',
                justify: 'space-between',
                alignItems: 'center',
                mt: 1,
              }}
            >
              <Link
                component="button"
                type="button"
                variant="body2"
                underline="hover"
                sx={{
                  color: '#0A3B82',
                  fontSize: '0.825rem',
                  fontWeight: 600,
                  textTransform: 'none',
                }}
              >
                Forgot Password
              </Link>

              <Link
                component="button"
                type="button"
                variant="body2"
                underline="hover"
                sx={{
                  color: '#0A3B82',
                  fontSize: '0.825rem',
                  fontWeight: 600,
                  textTransform: 'none',
                }}
              >
                Reset Password
              </Link>
            </Box> */}
          </Box>
        </Paper>
      </Box>
    </Box>
  );
}