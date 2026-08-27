import React from 'react';
import { Box, Card, CardContent, CardActions, Button, Typography, Avatar } from '@mui/material';
import { AutoAwesome, Group, EmojiEvents, WorkspacePremium, Favorite, ArrowForward } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

interface AwardItem {
  title: string;
  icon: React.ReactNode;
  path: string;
  eligibility: string;
  description: string;
  borderColor: string;
  iconBg: string;
}

const AWARDS: AwardItem[] = [
  { 
    title: 'Star Award', 
    icon: <AutoAwesome sx={{ fontSize: 24, color: '#FFFFFF' }} />, 
    path: '/forms/star',
    eligibility: 'On-role employees',
    description: "Recognize individuals who consistently deliver outstanding performance and set a benchmark for excellence.",
    borderColor: '#C8102E',
    iconBg: 'linear-gradient(135deg, #E11D48 0%, #9F1239 100%)'
  },
  { 
    title: 'People Excellence', 
    icon: <Group sx={{ fontSize: 24, color: '#FFFFFF' }} />, 
    path: '/forms/people',
    eligibility: 'On-role GM & above',
    description: "Celebrate leaders who inspire, mentor and elevate the people around them through empathy and impact.",
    borderColor: '#1E3A8A',
    iconBg: 'linear-gradient(135deg, #2563EB 0%, #1E3A8A 100%)'
  },
  { 
    title: 'ACE Award', 
    icon: <EmojiEvents sx={{ fontSize: 24, color: '#FFFFFF' }} />, 
    path: '/forms/ace',
    eligibility: 'Off-role employees',
    description: "Honor employees who demonstrate Accountability, Creativity and Excellence in every engagement.",
    borderColor: '#C8102E',
    iconBg: 'linear-gradient(135deg, #475569 0%, #0F172A 100%)'
  },
  { 
    title: 'Dream Team', 
    icon: <WorkspacePremium sx={{ fontSize: 24, color: '#FFFFFF' }} />, 
    path: '/forms/dream-team',
    eligibility: 'Mix Team (Max 7-8 members)',
    description: "Acknowledge teams that collaborate seamlessly to deliver results beyond expectations.",
    borderColor: '#1E3A8A',
    iconBg: 'linear-gradient(135deg, #4F46E5 0%, #312E81 100%)'
  },
  { 
    title: 'Sheroes Award', 
    icon: <Favorite sx={{ fontSize: 24, color: '#FFFFFF' }} />, 
    path: '/forms/sheroes',
    eligibility: 'Female employees category',
    description: "Champion women who drive change, break barriers and lead with courage and commitment.",
    borderColor: '#C8102E',
    iconBg: 'linear-gradient(135deg, #DB2777 0%, #831843 100%)'
  },
];

interface NewNominationProps {
  setIsSidebarExpanded?: (expanded: boolean) => void;
}

export const NewNomination: React.FC<NewNominationProps> = ({ setIsSidebarExpanded }) => {
  const navigate = useNavigate();

  const handleAwardSelection = (path: string) => {
    if (setIsSidebarExpanded) {
      setIsSidebarExpanded(false);
    }
    navigate(path);
  };

  return (
    <Box 
      sx={{ 
        width: '100%',
        minHeight: '100%',
        display: 'flex', 
        flexDirection: 'column',
        p: { xs: 2, sm: 3, md: 4 },
        boxSizing: 'border-box',
      }}
    >
      {/* Branding Header */}
      <Box sx={{ mb: 3, flexShrink: 0 }}>
        <Typography variant="h5" sx={{ fontWeight: 800, color: '#0F172A', mb: 0.5, letterSpacing: '-0.02em' }}>
          Choose an award category
        </Typography>
        <Typography variant="body2" sx={{ color: '#64748B', fontWeight: 500 }}>
          Pick the award that best celebrates your nominee's contribution.
        </Typography>
      </Box>
      
      {/* CSS Grid Layout */}
      <Box 
        sx={{ 
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            lg: 'repeat(3, 1fr)',
          },
          gap: 3,
          alignItems: 'stretch',
        }}
      >
        {AWARDS.map((award) => (
          <Card 
            key={award.title}
            onClick={() => handleAwardSelection(award.path)}
            sx={{ 
              width: '100%',
              display: 'flex', 
              flexDirection: 'column',
              borderRadius: 3,
              border: '1px solid #E2E8F0',
              borderTop: `4px solid ${award.borderColor}`, 
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
              transition: 'all 0.2s ease-in-out', 
              cursor: 'pointer',
              bgcolor: '#FFFFFF',
              '&:hover': { 
                transform: 'translateY(-4px)',
                boxShadow: '0 12px 20px -5px rgba(0, 0, 0, 0.08), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                borderColor: award.borderColor,
                '& .arrow-icon': {
                  transform: 'translateX(4px)',
                }
              } 
            }}
          >
            <CardContent sx={{ flexGrow: 1, p: 3, display: 'flex', flexDirection: 'column' }}>
              <Box 
                sx={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: 2, 
                  mb: 2,
                  width: '100%' 
                }}
              >
                {/* Gradient Icon Sphere */}
                <Avatar 
                  sx={{ 
                    background: award.iconBg, 
                    width: 46, 
                    height: 46, 
                    borderRadius: 2.5,
                    boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
                    flexShrink: 0
                  }}
                >
                  {award.icon}
                </Avatar>
                
                {/* Award Title */}
                <Typography 
                  variant="h6" 
                  sx={{ 
                    fontWeight: 700, 
                    color: '#0F172A', 
                    fontSize: '1.05rem',
                    lineHeight: 1.2
                  }}
                >
                  {award.title}
                </Typography>
              </Box>

              {/* Description */}
              <Typography 
                variant="body2" 
                sx={{ 
                  color: '#475569', 
                  fontSize: '0.85rem', 
                  lineHeight: 1.5,
                  mb: 2,
                  flexGrow: 1
                }}
              >
                {award.description}
              </Typography>

              {/* Eligibility Text */}
              <Typography 
                variant="caption" 
                sx={{
                  color: '#64748B',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  fontSize: '0.7rem',
                  display: 'block',
                  bgcolor: '#F8FAFC',
                  p: 1,
                  borderRadius: 1.5,
                  border: '1px solid #F1F5F9'
                }}
              >
                Eligibility: {award.eligibility}
              </Typography>
            </CardContent>

            {/* Start Nomination Link */}
            <CardActions sx={{ px: 3, pb: 2.5, pt: 0, justifyContent: 'flex-start' }}>
              <Button 
                variant="text" 
                disableRipple
                sx={{ 
                  p: 0,
                  minWidth: 'auto',
                  textTransform: 'none',
                  fontWeight: 700,
                  color: award.borderColor,
                  fontSize: '0.875rem',
                  '&:hover': {
                    backgroundColor: 'transparent',
                  },
                }}
              >
                Start nomination
                <ArrowForward className="arrow-icon" sx={{ fontSize: '1rem', ml: 0.75, transition: 'transform 0.2s ease' }} />
              </Button>
            </CardActions>
          </Card>
        ))}
      </Box>
    </Box>
  );
};