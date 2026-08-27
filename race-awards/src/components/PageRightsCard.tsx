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

interface PageRightsCardProps {
  pages: MasterOption[];
  selectedIds: number[];
  onChange: (selectedIds: number[]) => void;
  error?: string;
}

export const PageRightsCard: React.FC<PageRightsCardProps> = ({
  pages = [],
  selectedIds = [],
  onChange,
  error,
}) => {
  // Extract numerical ID from MasterOption (supports id or numeric value)
  const getPageId = (page: MasterOption): number => {
    if (page.id !== undefined && page.id !== null) return Number(page.id);
    if (page.value !== undefined && !isNaN(Number(page.value))) return Number(page.value);
    return 0;
  };

  // Extract human-readable TEXT label instead of raw ID/value
  const getPageLabel = (page: MasterOption): string => {
    return page.displayText || page.name || page.value || `Page ${getPageId(page)}`;
  };

  const handleToggle = (id: number) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((item) => item !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  const handleSelectAll = () => {
    const allIds = pages.map((p) => getPageId(p)).filter((id) => id > 0);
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
        title="Page Rights"
        titleTypographyProps={{ variant: 'subtitle1', fontWeight: 600, color: 'text.primary' }}
        action={
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button size="small" onClick={handleSelectAll} disabled={pages.length === 0}>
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
        {pages.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic', py: 1 }}>
            No page rights available.
          </Typography>
        ) : (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' },
              gap: 1,
            }}
          >
            {pages.map((page, index) => {
              const pageId = getPageId(page);
              const labelText = getPageLabel(page); // Displays text label
              const isChecked = selectedIds.includes(pageId);

              return (
                <FormControlLabel
                  key={pageId || index}
                  control={
                    <Checkbox
                      checked={isChecked}
                      onChange={() => handleToggle(pageId)}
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