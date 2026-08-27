import React from 'react';
import {
  Card,
  CardHeader,
  CardContent,
  Checkbox,
  FormControlLabel,
  Box,
  Button,
  Divider,
  Typography,
} from '@mui/material';
import type { MasterOption } from '../../src/ApiService/axios';

interface DepartmentRightsCardProps {
  departments: MasterOption[];
  selectedIds: number[];
  onChange: (selectedIds: number[]) => void;
  error?: string;
}

export const DepartmentRightsCard: React.FC<DepartmentRightsCardProps> = ({
  departments = [],
  selectedIds = [],
  onChange,
  error,
}) => {
  // Extract numerical ID from MasterOption (supports id or numeric value)
  const getDepartmentId = (dept: MasterOption): number => {
    if (dept.id !== undefined && dept.id !== null) return Number(dept.id);
    if (dept.value !== undefined && !isNaN(Number(dept.value))) return Number(dept.value);
    return 0;
  };

  // Extract human-readable TEXT label instead of raw ID/value
  const getDepartmentLabel = (dept: MasterOption): string => {
    return dept.text || dept.name || dept.value || `Department ${getDepartmentId(dept)}`;
  };

  const handleToggle = (id: number) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((item) => item !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  const handleSelectAll = () => {
    const allIds = departments.map((d) => getDepartmentId(d)).filter((id) => id > 0);
    onChange(Array.from(new Set(allIds)));
  };

  const handleClearAll = () => {
    onChange([]);
  };

  return (
    <Card
      variant="outlined"
      sx={{
        borderRadius: 2,
        borderColor: error ? 'error.main' : 'divider',
        bgcolor: '#FFFFFF',
      }}
    >
      <CardHeader
        title="Department Rights"
        titleTypographyProps={{ variant: 'subtitle1', fontWeight: 600, color: 'text.primary' }}
        action={
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button size="small" onClick={handleSelectAll} disabled={departments.length === 0}>
              Select All
            </Button>
            <Button size="small" color="inherit" onClick={handleClearAll} disabled={selectedIds.length === 0}>
              Clear All
            </Button>
          </Box>
        }
      />
      <Divider />
      <CardContent>
        {departments.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic', py: 1 }}>
            No department rights available.
          </Typography>
        ) : (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' },
              gap: 1,
            }}
          >
            {departments.map((dept, index) => {
              const deptId = getDepartmentId(dept);
              const labelText = getDepartmentLabel(dept); // Displays text label
              const isChecked = selectedIds.includes(deptId);

              return (
                <FormControlLabel
                  key={deptId || index}
                  control={
                    <Checkbox
                      checked={isChecked}
                      onChange={() => handleToggle(deptId)}
                      size="small"
                      color="primary"
                    />
                  }
                  label={
                    <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                      {labelText}
                    </Typography>
                  }
                />
              );
            })}
          </Box>
        )}
      </CardContent>
    </Card>
  );
};