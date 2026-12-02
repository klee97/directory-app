'use client';

import { useState } from 'react';
import Button, { ButtonProps } from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import RefreshIcon from '@mui/icons-material/Refresh';
import CheckIcon from '@mui/icons-material/Check';
import ErrorIcon from '@mui/icons-material/Error';

type Status = 'ready' | 'refreshing' | 'refreshed' | 'error';

interface Props extends Omit<ButtonProps, 'onClick'> {
  label: string;
  action: () => Promise<void>;
}

export default function RevalidateButton({ label, action, ...rest }: Props) {
  const [status, setStatus] = useState<Status>('ready');

  const handleClick = async () => {
    setStatus('refreshing');
    try {
      await action();
      setStatus('refreshed');
    } catch (e) {
      console.error('Revalidation failed:', e);
      setStatus('error');
    }
    setTimeout(() => setStatus('ready'), 2000);
  };

  const content = {
    ready: { children: label, startIcon: <RefreshIcon /> },
    refreshing: { children: 'Refreshing...', startIcon: <CircularProgress size={16} /> },
    refreshed: { children: 'Refreshed!', startIcon: <CheckIcon /> },
    error: { children: 'Error', startIcon: <ErrorIcon /> },
  }[status];

  return (
    <Button
      variant="outlined"
      size="small"
      onClick={handleClick}
      disabled={status === 'refreshing' || rest.disabled}
      {...rest}
      {...content}
    />
  );
}