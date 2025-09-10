import React, { useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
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
  Chip,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Divider,
  Tabs,
  Tab,
  Paper,
} from '@mui/material';
import {
  TrendingUp as ProgressIcon,
  Assignment as GoalIcon,
  School as LearningIcon,
  Star as SkillIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  CheckCircle as CompleteIcon,
} from '@mui/icons-material';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface DevelopmentGoal {
  id: number;
  title: string;
  description: string;
  category: 'technical' | 'leadership' | 'communication' | 'collaboration';
  priority: 'high' | 'medium' | 'low';
  target_date: string;
  progress: number;
  status: 'active' | 'completed' | 'paused';
  milestones: string[];
  resources: string[];
}

interface SkillAssessment {
  skill: string;
  current_level: number;
  target_level: number;
  progress: number;
}

const MyDevelopment: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [goalDialogOpen, setGoalDialogOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<DevelopmentGoal | null>(null);

  // Mock development goals
  const developmentGoals: DevelopmentGoal[] = [
    {
      id: 1,
      title: 'Improve Public Speaking',
      description: 'Develop confidence and skills in presenting to large groups',
      category: 'communication',
      priority: 'high',
      target_date: '2025-06-30',
      progress: 65,
      status: 'active',
      milestones: ['Complete presentation skills course', 'Give 3 team presentations', 'Present at all-hands meeting'],
      resources: ['Toastmasters club', 'Online presentation course', 'Manager mentoring'],
    },
    {
      id: 2,
      title: 'Master React Native',
      description: 'Become proficient in mobile app development with React Native',
      category: 'technical',
      priority: 'medium',
      target_date: '2025-09-15',
      progress: 30,
      status: 'active',
      milestones: ['Complete React Native fundamentals', 'Build personal project', 'Contribute to team mobile app'],
      resources: ['React Native documentation', 'Udemy course', 'Mobile development team mentoring'],
    },
  ];

  // Mock skill assessments
  const skillAssessments: SkillAssessment[] = [
    { skill: 'JavaScript', current_level: 4, target_level: 5, progress: 80 },
    { skill: 'Leadership', current_level: 2, target_level: 4, progress: 25 },
    { skill: 'Communication', current_level: 3, target_level: 4, progress: 50 },
    { skill: 'Project Management', current_level: 2, target_level: 3, progress: 40 },
  ];

  // Mock progress data for chart
  const progressData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Overall Development Score',
        data: [65, 68, 72, 75, 78, 82],
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        tension: 0.1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Development Progress Over Time',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
      },
    },
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'technical': return 'primary';
      case 'leadership': return 'secondary';
      case 'communication': return 'success';
      case 'collaboration': return 'info';
      default: return 'default';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'error';
      case 'medium': return 'warning';
      case 'low': return 'success';
      default: return 'default';
    }
  };

  const handleAddGoal = () => {
    setSelectedGoal(null);
    setGoalDialogOpen(true);
  };

  const handleEditGoal = (goal: DevelopmentGoal) => {
    setSelectedGoal(goal);
    setGoalDialogOpen(true);
  };

  const handleSubmitGoal = () => {
    setGoalDialogOpen(false);
    setSelectedGoal(null);
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const TabPanel = ({ children, value, index }: any) => (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 600, mb: 4 }}>
        My Development
      </Typography>

      {/* Development Overview Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
                  <GoalIcon />
                </Avatar>
                <Box>
                  <Typography variant="h4">{developmentGoals.length}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Active Goals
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
                  <CompleteIcon />
                </Avatar>
                <Box>
                  <Typography variant="h4">
                    {Math.round(developmentGoals.reduce((sum, goal) => sum + goal.progress, 0) / developmentGoals.length)}%
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Avg Progress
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
                  <SkillIcon />
                </Avatar>
                <Box>
                  <Typography variant="h4">{skillAssessments.length}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Skills Tracked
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
                  <LearningIcon />
                </Avatar>
                <Box>
                  <Typography variant="h4">3</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Learning Resources
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange}>
          <Tab label="Development Goals" />
          <Tab label="Skills Assessment" />
          <Tab label="Progress Tracking" />
          <Tab label="Learning Resources" />
        </Tabs>
      </Paper>

      {/* Development Goals Tab */}
      <TabPanel value={activeTab} index={0}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h6">Development Goals</Typography>
          <Button variant="contained" startIcon={<AddIcon />} onClick={handleAddGoal}>
            Add Goal
          </Button>
        </Box>

        <Grid container spacing={3}>
          {developmentGoals.map((goal) => (
            <Grid item xs={12} md={6} key={goal.id}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Typography variant="h6">{goal.title}</Typography>
                    <Box>
                      <Chip
                        label={goal.category}
                        color={getCategoryColor(goal.category) as any}
                        size="small"
                        sx={{ mr: 1 }}
                      />
                      <Chip
                        label={goal.priority}
                        color={getPriorityColor(goal.priority) as any}
                        size="small"
                      />
                    </Box>
                  </Box>
                  
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {goal.description}
                  </Typography>
                  
                  <Box sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">Progress</Typography>
                      <Typography variant="body2">{goal.progress}%</Typography>
                    </Box>
                    <LinearProgress variant="determinate" value={goal.progress} />
                  </Box>
                  
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Target Date: {new Date(goal.target_date).toLocaleDateString()}
                  </Typography>
                  
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Button size="small" onClick={() => handleEditGoal(goal)}>
                      View Details
                    </Button>
                    <IconButton size="small" onClick={() => handleEditGoal(goal)}>
                      <EditIcon />
                    </IconButton>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </TabPanel>

      {/* Skills Assessment Tab */}
      <TabPanel value={activeTab} index={1}>
        <Typography variant="h6" gutterBottom>
          Skills Assessment
        </Typography>
        <Grid container spacing={3}>
          {skillAssessments.map((skill, index) => (
            <Grid item xs={12} md={6} key={index}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    {skill.skill}
                  </Typography>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" gutterBottom>
                      Current Level: {skill.current_level}/5 → Target: {skill.target_level}/5
                    </Typography>
                    <LinearProgress variant="determinate" value={skill.progress} />
                    <Typography variant="caption" color="text.secondary">
                      {skill.progress}% progress to target
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </TabPanel>

      {/* Progress Tracking Tab */}
      <TabPanel value={activeTab} index={2}>
        <Typography variant="h6" gutterBottom>
          Progress Tracking
        </Typography>
        <Card>
          <CardContent>
            <Line data={progressData} options={chartOptions} />
          </CardContent>
        </Card>
      </TabPanel>

      {/* Learning Resources Tab */}
      <TabPanel value={activeTab} index={3}>
        <Typography variant="h6" gutterBottom>
          Learning Resources
        </Typography>
        <Card>
          <CardContent>
            <List>
              <ListItem>
                <ListItemText
                  primary="Complete React Native Course"
                  secondary="Udemy - React Native Development"
                />
                <Chip label="In Progress" color="info" size="small" />
              </ListItem>
              <Divider />
              <ListItem>
                <ListItemText
                  primary="Leadership Fundamentals"
                  secondary="LinkedIn Learning - Leadership Foundations"
                />
                <Chip label="Planned" color="warning" size="small" />
              </ListItem>
              <Divider />
              <ListItem>
                <ListItemText
                  primary="Public Speaking Workshop"
                  secondary="Toastmasters International"
                />
                <Chip label="Completed" color="success" size="small" />
              </ListItem>
            </List>
          </CardContent>
        </Card>
      </TabPanel>

      {/* Goal Dialog */}
      <Dialog open={goalDialogOpen} onClose={() => setGoalDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {selectedGoal ? 'Edit Development Goal' : 'Add Development Goal'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <TextField
              fullWidth
              label="Goal Title"
              defaultValue={selectedGoal?.title || ''}
              sx={{ mb: 3 }}
            />
            <TextField
              fullWidth
              label="Description"
              multiline
              rows={3}
              defaultValue={selectedGoal?.description || ''}
              sx={{ mb: 3 }}
            />
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Category</InputLabel>
                  <Select label="Category" defaultValue={selectedGoal?.category || 'technical'}>
                    <MenuItem value="technical">Technical</MenuItem>
                    <MenuItem value="leadership">Leadership</MenuItem>
                    <MenuItem value="communication">Communication</MenuItem>
                    <MenuItem value="collaboration">Collaboration</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Priority</InputLabel>
                  <Select label="Priority" defaultValue={selectedGoal?.priority || 'medium'}>
                    <MenuItem value="high">High</MenuItem>
                    <MenuItem value="medium">Medium</MenuItem>
                    <MenuItem value="low">Low</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
            <TextField
              fullWidth
              label="Target Date"
              type="date"
              defaultValue={selectedGoal?.target_date || ''}
              InputLabelProps={{ shrink: true }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setGoalDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSubmitGoal} variant="contained">
            {selectedGoal ? 'Update Goal' : 'Add Goal'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default MyDevelopment;
