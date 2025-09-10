import React, { useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Switch,
  FormControlLabel,
  Divider,
  Grid,
  Alert,
} from '@mui/material';
import {
  Save as SaveIcon,
  Notifications as NotificationIcon,
  Security as SecurityIcon,
  Palette as ThemeIcon,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import { getNotificationPreferences, updateNotificationPreferences } from '../../store/slices/notificationSlice';

const Settings: React.FC = () => {
  const dispatch = useDispatch();
  const { preferences, isLoading, error } = useSelector((state: RootState) => state.notifications);

  useEffect(() => {
    dispatch(getNotificationPreferences());
  }, [dispatch]);

  const handlePreferenceChange = (key: string, value: boolean) => {
    if (preferences) {
      dispatch(updateNotificationPreferences({ [key]: value }));
    }
  };

  const handleSave = () => {
    // Preferences are automatically saved when changed
    // This could show a success message
  };

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 600, mb: 4 }}>
        Settings
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Notification Preferences */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <NotificationIcon sx={{ mr: 1, color: 'primary.main' }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Notification Preferences
                </Typography>
              </Box>

              <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600, mt: 2 }}>
                Email Notifications
              </Typography>
              
              <Box sx={{ pl: 2 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={preferences?.email_survey_assignments || false}
                      onChange={(e) => handlePreferenceChange('email_survey_assignments', e.target.checked)}
                      disabled={isLoading}
                    />
                  }
                  label="Survey Assignments"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={preferences?.email_survey_reminders || false}
                      onChange={(e) => handlePreferenceChange('email_survey_reminders', e.target.checked)}
                      disabled={isLoading}
                    />
                  }
                  label="Survey Reminders"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={preferences?.email_report_generated || false}
                      onChange={(e) => handlePreferenceChange('email_report_generated', e.target.checked)}
                      disabled={isLoading}
                    />
                  }
                  label="Report Generated"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={preferences?.email_system_announcements || false}
                      onChange={(e) => handlePreferenceChange('email_system_announcements', e.target.checked)}
                      disabled={isLoading}
                    />
                  }
                  label="System Announcements"
                />
              </Box>

              <Divider sx={{ my: 2 }} />

              <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600 }}>
                In-App Notifications
              </Typography>
              
              <Box sx={{ pl: 2 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={preferences?.in_app_survey_assignments || false}
                      onChange={(e) => handlePreferenceChange('in_app_survey_assignments', e.target.checked)}
                      disabled={isLoading}
                    />
                  }
                  label="Survey Assignments"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={preferences?.in_app_survey_reminders || false}
                      onChange={(e) => handlePreferenceChange('in_app_survey_reminders', e.target.checked)}
                      disabled={isLoading}
                    />
                  }
                  label="Survey Reminders"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={preferences?.in_app_report_generated || false}
                      onChange={(e) => handlePreferenceChange('in_app_report_generated', e.target.checked)}
                      disabled={isLoading}
                    />
                  }
                  label="Report Generated"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={preferences?.in_app_system_announcements || false}
                      onChange={(e) => handlePreferenceChange('in_app_system_announcements', e.target.checked)}
                      disabled={isLoading}
                    />
                  }
                  label="System Announcements"
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Security Settings */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <SecurityIcon sx={{ mr: 1, color: 'primary.main' }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Security Settings
                </Typography>
              </Box>

              <Typography variant="body2" color="text.secondary" gutterBottom>
                Manage your account security and privacy settings.
              </Typography>

              <Box sx={{ mt: 3 }}>
                <Button
                  variant="outlined"
                  fullWidth
                  sx={{ mb: 2 }}
                  onClick={() => window.location.href = '/profile'}
                >
                  Change Password
                </Button>
                
                <Button
                  variant="outlined"
                  fullWidth
                  sx={{ mb: 2 }}
                  onClick={() => window.location.href = '/profile'}
                >
                  Update Profile Information
                </Button>
                
                <Button
                  variant="outlined"
                  fullWidth
                  color="error"
                  onClick={() => {
                    // Handle account deletion
                    if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
                      // Implement account deletion
                    }
                  }}
                >
                  Delete Account
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Theme Settings */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <ThemeIcon sx={{ mr: 1, color: 'primary.main' }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Appearance
                </Typography>
              </Box>

              <Typography variant="body2" color="text.secondary" gutterBottom>
                Customize the appearance of your dashboard.
              </Typography>

              <Box sx={{ mt: 2 }}>
                <FormControlLabel
                  control={<Switch defaultChecked />}
                  label="Dark Mode (Coming Soon)"
                  disabled
                />
                <Typography variant="caption" color="text.secondary" display="block">
                  Dark mode will be available in a future update.
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Save Button */}
      <Box sx={{ mt: 4, display: 'flex', justifyContent: 'center' }}>
        <Button
          variant="contained"
          startIcon={<SaveIcon />}
          onClick={handleSave}
          disabled={isLoading}
        >
          Save Settings
        </Button>
      </Box>
    </Box>
  );
};

export default Settings;
