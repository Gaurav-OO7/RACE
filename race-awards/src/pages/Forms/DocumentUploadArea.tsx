import React, { useState, useRef } from 'react';
import { Box, Typography, Paper, List, ListItem, ListItemText, ListItemAvatar, Avatar, IconButton } from '@mui/material';
import { CloudUpload, Delete, InsertDriveFile } from '@mui/icons-material';

interface DocumentUploadAreaProps {
  onFilesChanged: (files: File[]) => void;
  maxSizeMB?: number;
}

export const DocumentUploadArea: React.FC<DocumentUploadAreaProps> = ({ onFilesChanged, maxSizeMB = 10 }) => {
  const [attachments, setAttachments] = useState<File[]>([]);
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFiles = (incomingFiles: FileList | null) => {
    if (!incomingFiles) return;
    const validFiles: File[] = [];
    const maxBytes = maxSizeMB * 1024 * 1024;

    for (let i = 0; i < incomingFiles.length; i++) {
      if (incomingFiles[i].size <= maxBytes) {
        validFiles.push(incomingFiles[i]);
      } else {
        alert(`File ${incomingFiles[i].name} exceeds maximum size window limit of ${maxSizeMB}MB.`);
      }
    }

    const updated = [...attachments, ...validFiles];
    setAttachments(updated);
    onFilesChanged(updated);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    processFiles(e.dataTransfer.files);
  };

  const removeFile = (index: number) => {
    const updated = attachments.filter((_, i) => i !== index);
    setAttachments(updated);
    onFilesChanged(updated);
  };

  return (
    <Box>
      <Paper
        variant="outlined"
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        sx={{
          p: 4,
          textAlign: 'center',
          cursor: 'pointer',
          borderRadius: 3,
          borderStyle: 'dashed',
          borderWidth: 2,
          borderColor: isDragActive ? 'primary.main' : 'divider',
          backgroundColor: isDragActive ? 'rgba(200, 16, 46, 0.02)' : 'background.default',
          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': { borderColor: 'primary.main', backgroundColor: 'rgba(200, 16, 46, 0.01)' }
        }}
      >
        <input ref={fileInputRef} type="file" multiple hidden onChange={(e) => processFiles(e.target.files)} />
        <CloudUpload color="primary" sx={{ fontSize: 48, mb: 1.5 }} />
        <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
  Drag and drop supporting evidence here, or click to browse local files
</Typography>
        <Typography variant="body2" color="text.secondary">
          Supported Formats: PDF, DOCX, XLSX, PPTX (Max size: {maxSizeMB}MB per file)
        </Typography>
      </Paper>

      {attachments.length > 0 && (
        <List sx={{ mt: 2, border: '1px solid #E2E8F0', borderRadius: 2, backgroundColor: '#FFFFFF' }}>
          {attachments.map((file, idx) => (
            <ListItem
              key={idx}
              secondaryAction={
                <IconButton edge="end" aria-label="delete" onClick={() => removeFile(idx)}>
                  <Delete color="error" />
                </IconButton>
              }
            >
              <ListItemAvatar>
                <Avatar sx={{ bgcolor: 'rgba(30, 58, 138, 0.08)', color: 'secondary.main' }}>
                  <InsertDriveFile />
                </Avatar>
              </ListItemAvatar>
              <ListItemText
  primary={
    <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
      {file.name}
    </Typography>
  }
  secondary={`${(file.size / (1024 * 1024)).toFixed(2)} MB`}
/>
            </ListItem>
          ))}
        </List>
      )}
    </Box>
  );
};