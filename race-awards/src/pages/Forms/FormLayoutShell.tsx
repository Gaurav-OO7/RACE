import React from 'react';
import { Box, Typography, Card, Accordion, AccordionSummary, AccordionDetails, Divider, Button, Paper } from '@mui/material';
import { ExpandMore, Save, Send, Close } from '@mui/icons-material';

interface FormSection {
  title: string;
  icon: React.ReactNode;
  content: React.ReactNode;
}

interface FormLayoutShellProps {
  awardTitle: string;
  awardDescription?: string;
  awardIcon: React.ReactNode;
  sections: FormSection[];
  activeStep?: number;
  stepsList?: string[];
  isDeclarationChecked: boolean;
  onDeclarationChange?: (checked: boolean) => void;
  onSaveDraft: () => void;
  onReset?: () => void;
  onPreview?: () => void;
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void> | void;
  onCancel: () => void;
}

export const FormLayoutShell: React.FC<FormLayoutShellProps> = ({
  awardTitle,
  awardIcon,
  sections,
  onSaveDraft,
  onSubmit,
  onCancel
}) => {
  return (
    <Box 
      component="form"
      onSubmit={onSubmit}
      noValidate
      sx={{ 
        maxWidth: 1100, 
        mx: 'auto', 
        pt: 1.5, 
        pb: 8, // Reduced bottom padding for tighter vertical scroll clearance
        px: { xs: 1.5, md: 2.5 } 
      }}
    >
      
      {/* Compact Top Workspace Identity Area */}
      <Box sx={{ mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box 
            sx={{ 
              p: 1, 
              bgcolor: 'rgba(200, 16, 46, 0.06)', 
              color: 'primary.main', 
              borderRadius: 2, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center' 
            }}
          >
            {awardIcon}
          </Box>
          <Typography variant="h6" sx={{ fontWeight: 700, letterSpacing: '-0.01em', color: 'text.primary' }}>
            {awardTitle}
          </Typography>
        </Box>
      </Box>

      {/* Dense Form Content Block Stack */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        {sections.map((section, idx) => (
          <Card 
            key={idx} 
            sx={{ 
              borderRadius: 2, 
              border: '1px solid #E2E8F0', 
              boxShadow: '0 1px 2px rgba(0,0,0,0.03)' 
            }}
          >
            <Accordion defaultExpanded disableGutters sx={{ boxShadow: 'none', '&:before': { display: 'none' } }}>
              <AccordionSummary 
                expandIcon={<ExpandMore sx={{ color: 'text.secondary', fontSize: '1.2rem' }} />}
                sx={{ minHeight: 44, py: 0, px: 2, '& .MuiAccordionSummary-content': { my: 1 } }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                  <Box sx={{ display: 'flex', color: 'primary.main', '& .MuiSvgIcon-root': { fontSize: '1.25rem' } }}>
                    {section.icon}
                  </Box>
                  <Typography variant="subtitle1" sx={{ color: 'secondary.main', fontWeight: 700, fontSize: '0.925rem' }}>
                    {section.title}
                  </Typography>
                </Box>
              </AccordionSummary>
              <Divider sx={{ mx: 2 }} />
              <AccordionDetails sx={{ pt: 1.5, pb: 2, px: 2 }}>
                {section.content}
              </AccordionDetails>
            </Accordion>
          </Card>
        ))} 
      </Box>

      {/* Tight Sticky Execution Control Panel Footer */}
      <Paper 
        elevation={3} 
        sx={{
          position: 'fixed', 
          bottom: 0, 
          left: 0, 
          right: 0, 
          zIndex: 1000,
          py: 1.25, 
          px: 3,
          bgcolor: '#FFFFFF', 
          borderTop: '1px solid #E2E8F0',
          display: 'flex', 
          justifyContent: 'flex-end', 
          alignItems: 'center',
          gap: 1.25,
        }}
      >
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          <Button 
            type="button" 
            variant="outlined" 
            color="error" 
            size="small"
            startIcon={<Close fontSize="small" />} 
            onClick={onCancel} 
            sx={{ px: 2, py: 0.5, fontSize: '0.825rem', textTransform: 'none', fontWeight: 600 }}
          >
            Cancel
          </Button>
          <Button 
            type="button"
            variant="outlined" 
            color="secondary" 
            size="small"
            startIcon={<Save fontSize="small" />} 
            onClick={onSaveDraft}
            sx={{ px: 2, py: 0.5, fontSize: '0.825rem', textTransform: 'none', fontWeight: 600 }}
          >
            Save Draft
          </Button>
          <Button 
            type="submit" 
            variant="contained" 
            color="primary" 
            size="small"
            startIcon={<Send fontSize="small" />} 
            sx={{ 
              px: 3, 
              py: 0.5, 
              fontSize: '0.825rem', 
              textTransform: 'none', 
              fontWeight: 700, 
              bgcolor: '#C8102E', 
              '&:hover': { bgcolor: '#8C0B20' } 
            }}
          >
            Submit Nomination
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};