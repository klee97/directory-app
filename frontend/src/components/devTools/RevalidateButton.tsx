'use client';

import { useRef, useState } from 'react';
import Button, { ButtonProps } from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import RefreshIcon from '@mui/icons-material/Refresh';
import CheckIcon from '@mui/icons-material/Check';
import ErrorIcon from '@mui/icons-material/Error';

type Status = 'ready' | 'refreshing' | 'refreshed' | 'error';

interface Props extends Omit<ButtonProps, 'onClick'> {
  label: string;
  onRevalidate: () => Promise<void>;
}

export default function RevalidateButton({ label, onRevalidate, ...rest }: Props) {
  const [status, setStatus] = useState<Status>('ready');
  const resetTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const handleClick = async () => {
    clearTimeout(resetTimer.current);
    setStatus('refreshing');
    try {
      await onRevalidate();
      setStatus('refreshed');
    } catch (e) {
      console.error('Revalidation failed:', e);
      setStatus('error');
    }
    resetTimer.current = setTimeout(() => setStatus('ready'), 2000);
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
      {...rest}
      disabled={status === 'refreshing' || rest.disabled}
      {...content}
    />
  );
}