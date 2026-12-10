'use client';

import { useEffect, useRef, useState } from 'react';
import Button, { ButtonProps } from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Tooltip from '@mui/material/Tooltip';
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
  const [errorMessage, setErrorMessage] = useState<string>();
  const resetTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(resetTimer.current), []);

  const handleClick = async () => {
    clearTimeout(resetTimer.current);
    setErrorMessage(undefined);
    setStatus('refreshing');
    try {
      await onRevalidate();
      setStatus('refreshed');
      resetTimer.current = setTimeout(() => setStatus('ready'), 2000);
    } catch (e) {
      console.error('Revalidation failed:', e);
      setErrorMessage(e instanceof Error ? e.message : 'Revalidation failed');
      setStatus('error');
      resetTimer.current = setTimeout(() => setStatus('ready'), 5000);
    }
  };

  const content = {
    ready: { children: label, startIcon: <RefreshIcon /> },
    refreshing: { children: 'Refreshing...', startIcon: <CircularProgress size={16} /> },
    refreshed: { children: 'Refreshed!', startIcon: <CheckIcon /> },
    error: { children: 'Failed. Retry?', startIcon: <ErrorIcon /> },
  }[status];

  return (
    <Tooltip title={status === 'error' ? errorMessage : ''} arrow>
      <span aria-live="polite">
        <Button
          variant="outlined"
          size="small"
          onClick={handleClick}
          {...rest}
          color={status === 'error' ? 'error' : rest.color}
          disabled={status === 'refreshing' || rest.disabled}
          {...content}
        />
      </span>
    </Tooltip>
  );
}