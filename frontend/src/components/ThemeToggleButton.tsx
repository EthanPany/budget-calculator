import React, { useContext } from 'react';
import { ToggleButton, ToggleButtonGroup } from '@mui/material';
import { ThemeContext } from '../contexts/ThemeContext';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import SettingsBrightnessIcon from '@mui/icons-material/SettingsBrightness';

const ThemeToggleButton: React.FC = () => {
  const { mode, setMode } = useContext(ThemeContext);

  const handleModeChange = (
    _event: React.MouseEvent<HTMLElement>,
    newMode: 'light' | 'dark' | 'system' | null,
  ) => {
    if (newMode !== null) {
      setMode(newMode);
    }
  };

  return (
    <ToggleButtonGroup
      value={mode}
      exclusive
      onChange={handleModeChange}
      aria-label="theme mode"
    >
      <ToggleButton value="light" aria-label="light mode">
        <LightModeIcon />
      </ToggleButton>
      <ToggleButton value="dark" aria-label="dark mode">
        <DarkModeIcon />
      </ToggleButton>
      <ToggleButton value="system" aria-label="system default">
        <SettingsBrightnessIcon />
      </ToggleButton>
    </ToggleButtonGroup>
  );
};

export default ThemeToggleButton; 