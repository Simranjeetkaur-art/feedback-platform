import React, { useEffect, useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Avatar,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Person as PersonIcon,
  Assessment as SurveyIcon,
  TrendingUp as ProgressIcon,
  Assignment as TaskIcon,
  Group as TeamIcon,
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { getUsers } from '../../store/slices/userSlice';
import { getMySurveys } from '../../store/slices/surveySlice';

interface TeamMember {
  id: number;
  full_name: string;
  email: string;
  role: string;
  department: string;
  surveys_assigned: number;
  surveys_completed: number;
  last_activity: string;
  performance_score?: number;
}

const TeamManagement: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { users } = useAppSelector((state) => state.users);
  const { mySurveys } = useAppSelector((state) => state.surveys);
  
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [feedbackDialogOpen, setFeedbackDialogOpen] = useState(false);
  const [developmentDialogOpen, setDevelopmentDialogOpen] = useState(false);

  useEffect(() => {
    dispatch(getUsers({}));
    dispatch(getMySurveys());
  }, [dispatch]);

  // Filter team members (direct reports)
  const teamMembers: TeamMember[] = users
    .filter(u => u.manager === user?.id)
    .map(member => ({
      id: member.id,
      full_name: member.full_name,
      email: member.email,
      role: member.role,
      department: member.department,
      surveys_assigned: Math.floor(Math.random() * 5) + 1, // Mock data
      surveys_completed: Math.floor(Math.random() * 3),    // Mock data
      last_activity: new Date().toLocaleDateString(),
      performance_score: Math.floor(Math.random() * 40) + 60, // Mock score 60-100
    }));

  const getPerformanceColor = (score: number) => {
    if (score >= 90) return 'success';
    if (score >= 75) return 'primary';
    if (score >= 60) return 'warning';
    return 'error';
  };

  const handleAssignSurvey = (member: TeamMember) => {
    // Navigate to survey assignment page
    console.log('Assigning survey to:', member.full_name);
  };

  const handleProvideFeedback = (member: TeamMember) => {
    setSelectedMember(member);
    setFeedbackDialogOpen(true);
  };

  const handleDevelopmentPlanning = (member: TeamMember) => {
    setSelectedMember(member);
    setDevelopmentDialogOpen(true);
  };

  const handleSubmitFeedback = () => {
    setFeedbackDialogOpen(false);
    setSelectedMember(null);
  };

  const handleSubmitDevelopment = () => {
    setDevelopmentDialogOpen(false);
    setSelectedMember(null);
  };

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 600, mb: 4 }}>
        Team Management
      </Typography>

      {/* Team Overview Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
                  <TeamIcon />
                </Avatar>
                <Box>
                  <Typography variant="h4">{teamMembers.length}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Team Members
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'success.main', mr: 2 }}>
                  <SurveyIcon />
                </Avatar>
                <Box>
                  <Typography variant="h4">
                    {teamMembers.reduce((sum, member) => sum + member.surveys_completed, 0)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Surveys Completed
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'warning.main', mr: 2 }}>
                  <TaskIcon />
                </Avatar>
                <Box>
                  <Typography variant="h4">
                    {teamMembers.reduce((sum, member) => sum + (member.surveys_assigned - member.surveys_completed), 0)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Pending Reviews
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'info.main', mr: 2 }}>
                  <ProgressIcon />
                </Avatar>
                <Box>
                  <Typography variant="h4">
                    {Math.round(teamMembers.reduce((sum, member) => sum + (member.performance_score || 0), 0) / teamMembers.length)}%
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Avg Performance
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Team Members Table */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Team Members
          </Typography>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell>Department</TableCell>
                  <TableCell>Surveys</TableCell>
                  <TableCell>Performance</TableCell>
                  <TableCell>Last Activity</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {teamMembers.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Avatar sx={{ mr: 2 }}>
                          <PersonIcon />
                        </Avatar>
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {member.full_name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {member.email}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip label={member.role} size="small" />
                    </TableCell>
                    <TableCell>{member.department}</TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="body2">
                          {member.surveys_completed}/{member.surveys_assigned}
                        </Typography>
                        <LinearProgress
                          variant="determinate"
                          value={(member.surveys_completed / member.surveys_assigned) * 100}
                          sx={{ mt: 1 }}
                        />
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={`${member.performance_score}%`}
                        color={getPerformanceColor(member.performance_score || 0) as any}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>{member.last_activity}</TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Button
                          size="small"
                          onClick={() => handleAssignSurvey(member)}
                        >
                          Assign Survey
                        </Button>
                        <Button
                          size="small"
                          onClick={() => handleProvideFeedback(member)}
                        >
                          Feedback
                        </Button>
                        <Button
                          size="small"
                          onClick={() => handleDevelopmentPlanning(member)}
                        >
                          Development
                        </Button>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Feedback Dialog */}
      <Dialog open={feedbackDialogOpen} onClose={() => setFeedbackDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Provide Feedback for {selectedMember?.full_name}</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <TextField
              fullWidth
              label="Strengths"
              multiline
              rows={3}
              sx={{ mb: 3 }}
              placeholder="What are this person's key strengths?"
            />
            <TextField
              fullWidth
              label="Areas for Development"
              multiline
              rows={3}
              sx={{ mb: 3 }}
              placeholder="What areas should this person focus on developing?"
            />
            <TextField
              fullWidth
              label="Specific Examples"
              multiline
              rows={3}
              placeholder="Provide specific examples of behaviors or achievements"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFeedbackDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSubmitFeedback} variant="contained">Submit Feedback</Button>
        </DialogActions>
      </Dialog>

      {/* Development Planning Dialog */}
      <Dialog open={developmentDialogOpen} onClose={() => setDevelopmentDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Development Planning for {selectedMember?.full_name}</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <FormControl fullWidth sx={{ mb: 3 }}>
              <InputLabel>Development Priority</InputLabel>
              <Select label="Development Priority">
                <MenuItem value="leadership">Leadership Skills</MenuItem>
                <MenuItem value="technical">Technical Skills</MenuItem>
                <MenuItem value="communication">Communication</MenuItem>
                <MenuItem value="collaboration">Collaboration</MenuItem>
              </Select>
            </FormControl>
            <TextField
              fullWidth
              label="Development Goals"
              multiline
              rows={3}
              sx={{ mb: 3 }}
              placeholder="What specific goals should this person work toward?"
            />
            <TextField
              fullWidth
              label="Action Plan"
              multiline
              rows={3}
              sx={{ mb: 3 }}
              placeholder="What specific actions will support their development?"
            />
            <TextField
              fullWidth
              label="Success Metrics"
              multiline
              rows={2}
              placeholder="How will we measure progress?"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDevelopmentDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSubmitDevelopment} variant="contained">Save Plan</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default TeamManagement;
