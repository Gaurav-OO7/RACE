import React, { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Button } from '@mui/material';
import { LoadingButton } from '@mui/lab';
import type { User } from '../../src/ApiService/axios';

interface ConfirmStatusDialogProps {
  open: boolean;
  user: User | null;
  onClose: () => void;
  // Handler accepts targetStatus ("Y" or "N") and employeeNo
  onConfirm: (userId: number, targetStatus: 'Y' | 'N', employeeNo: string) => Promise<void>;
}

export const ConfirmStatusDialog: React.FC<ConfirmStatusDialogProps> = ({ open, user, onClose, onConfirm }) => {
  const [loading, setLoading] = useState(false);

  if (!user) return null;

  // Determine current active state
  const isCurrentlyActive = String(user.isActive).toUpperCase() === 'Y';
  
  // Calculate target state to send to API ("N" if active, "Y" if inactive)
  const targetStatus: 'Y' | 'N' = isCurrentlyActive ? 'N' : 'Y';
  const targetActionLabel = isCurrentlyActive ? 'Deactivate' : 'Activate';
  const userId = user.userId ?? user.id ?? 0;
  const employeeNo = user.employeeNo ?? user.employeeName ?? "ADMIN";

  const handleConfirm = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      // Added missing employeeNo parameter here
      await onConfirm(userId, targetStatus, employeeNo);
      onClose();
    } catch (error) {
      console.error('Error changing status:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>{targetActionLabel} User</DialogTitle>
      <DialogContent>
        <DialogContentText>
          Are you sure you want to {targetActionLabel.toLowerCase()} <strong>{user.employeeName}</strong> ({user.employeeNo})?
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>
        <LoadingButton
          onClick={handleConfirm}
          color={isCurrentlyActive ? 'error' : 'success'}
          variant="contained"
          loading={loading}
        >
          {targetActionLabel}
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
};