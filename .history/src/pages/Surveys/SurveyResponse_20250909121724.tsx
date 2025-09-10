import React, { useEffect, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Radio,
  RadioGroup,
  FormControlLabel,
  Checkbox,
  FormGroup,
  TextField,
  Slider,
  LinearProgress,
  Alert,
  Stepper,
  Step,
  StepLabel,
} from '@mui/material';
import {
  Save as SaveIcon,
  Send as SubmitIcon,
  ArrowBack as BackIcon,
  ArrowForward as NextIcon,
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { RootState } from '../../store/store';
import { getResponses, createResponse, updateResponse, completeAssignment } from '../../store/slices/surveySlice';
import LoadingSpinner from '../../components/Common/LoadingSpinner';

interface ResponseFormData {
  [key: string]: any;
}

const SurveyResponse: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { assignmentId } = useParams();
  const { responses, currentAssignment, isLoading, error } = useSelector((state: RootState) => state.surveys);

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ResponseFormData>({
    defaultValues: {},
  });

  useEffect(() => {
    if (assignmentId) {
      dispatch(getResponses(parseInt(assignmentId)));
    }
  }, [dispatch, assignmentId]);

  useEffect(() => {
    // Pre-populate form with existing responses
    responses.forEach((response) => {
      setValue(`question_${response.question.id}`, response.answer_value || response.answer_text);
    });
  }, [responses, setValue]);

  const questions = currentAssignment?.survey.questions || [];
  const currentQuestion = questions[currentQuestionIndex];

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handleBack = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSaveResponse = async (questionId: number, value: any) => {
    try {
      const existingResponse = responses.find(r => r.question.id === questionId);
      const responseData = {
        question: questionId,
        answer_value: typeof value === 'string' ? null : value,
        answer_text: typeof value === 'string' ? value : null,
      };

      if (existingResponse) {
        await dispatch(updateResponse({
          assignmentId: parseInt(assignmentId!),
          responseId: existingResponse.id,
          data: responseData,
        })).unwrap();
      } else {
        await dispatch(createResponse({
          assignmentId: parseInt(assignmentId!),
          data: responseData,
        })).unwrap();
      }
    } catch (error) {
      console.error('Failed to save response:', error);
    }
  };

  const onSubmit = async () => {
    setIsSubmitting(true);
    try {
      await dispatch(completeAssignment(parseInt(assignmentId!))).unwrap();
      navigate('/my-surveys');
    } catch (error) {
      console.error('Failed to complete survey:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderQuestion = (question: any) => {
    const questionKey = `question_${question.id}`;
    const currentValue = watch(questionKey);

    const handleValueChange = (value: any) => {
      setValue(questionKey, value);
      handleSaveResponse(question.id, value);
    };

    switch (question.question_type) {
      case 'multiple_choice_single':
        return (
          <Controller
            name={questionKey}
            control={control}
            rules={{ required: question.is_required }}
            render={({ field }) => (
              <RadioGroup
                {...field}
                value={currentValue || ''}
                onChange={(e) => handleValueChange(e.target.value)}
              >
                {question.options.map((option: string, index: number) => (
                  <FormControlLabel
                    key={index}
                    value={option}
                    control={<Radio />}
                    label={option}
                  />
                ))}
              </RadioGroup>
            )}
          />
        );

      case 'multiple_choice_multiple':
        return (
          <Controller
            name={questionKey}
            control={control}
            render={({ field }) => (
              <FormGroup>
                {question.options.map((option: string, index: number) => (
                  <FormControlLabel
                    key={index}
                    control={
                      <Checkbox
                        checked={(currentValue || []).includes(option)}
                        onChange={(e) => {
                          const newValue = e.target.checked
                            ? [...(currentValue || []), option]
                            : (currentValue || []).filter((v: string) => v !== option);
                          handleValueChange(newValue);
                        }}
                      />
                    }
                    label={option}
                  />
                ))}
              </FormGroup>
            )}
          />
        );

      case 'likert_scale':
        return (
          <Controller
            name={questionKey}
            control={control}
            rules={{ required: question.is_required }}
            render={({ field }) => (
              <Box>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  {question.options[0]} ← → {question.options[question.options.length - 1]}
                </Typography>
                <RadioGroup
                  {...field}
                  value={currentValue || ''}
                  onChange={(e) => handleValueChange(parseInt(e.target.value))}
                  row
                >
                  {question.options.map((option: string, index: number) => (
                    <FormControlLabel
                      key={index}
                      value={index + 1}
                      control={<Radio />}
                      label={option}
                      labelPlacement="bottom"
                    />
                  ))}
                </RadioGroup>
              </Box>
            )}
          />
        );

      case 'rating_scale':
        return (
          <Controller
            name={questionKey}
            control={control}
            rules={{ required: question.is_required }}
            render={({ field }) => (
              <Box sx={{ px: 2 }}>
                <Slider
                  {...field}
                  value={currentValue || 1}
                  onChange={(_, value) => handleValueChange(value)}
                  min={1}
                  max={10}
                  step={1}
                  marks
                  valueLabelDisplay="on"
                />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                  <Typography variant="caption">1 (Poor)</Typography>
                  <Typography variant="caption">10 (Excellent)</Typography>
                </Box>
              </Box>
            )}
          />
        );

      case 'open_text_short':
        return (
          <Controller
            name={questionKey}
            control={control}
            rules={{ required: question.is_required }}
            render={({ field }) => (
              <TextField
                {...field}
                value={currentValue || ''}
                onChange={(e) => handleValueChange(e.target.value)}
                fullWidth
                multiline
                rows={3}
                placeholder="Enter your response..."
              />
            )}
          />
        );

      case 'open_text_long':
        return (
          <Controller
            name={questionKey}
            control={control}
            rules={{ required: question.is_required }}
            render={({ field }) => (
              <TextField
                {...field}
                value={currentValue || ''}
                onChange={(e) => handleValueChange(e.target.value)}
                fullWidth
                multiline
                rows={6}
                placeholder="Enter your detailed response..."
              />
            )}
          />
        );

      case 'yes_no':
        return (
          <Controller
            name={questionKey}
            control={control}
            rules={{ required: question.is_required }}
            render={({ field }) => (
              <RadioGroup
                {...field}
                value={currentValue || ''}
                onChange={(e) => handleValueChange(e.target.value === 'true')}
                row
              >
                <FormControlLabel value="true" control={<Radio />} label="Yes" />
                <FormControlLabel value="false" control={<Radio />} label="No" />
              </RadioGroup>
            )}
          />
        );

      case 'numerical':
        return (
          <Controller
            name={questionKey}
            control={control}
            rules={{ required: question.is_required }}
            render={({ field }) => (
              <TextField
                {...field}
                value={currentValue || ''}
                onChange={(e) => handleValueChange(parseFloat(e.target.value) || 0)}
                type="number"
                fullWidth
                placeholder="Enter a number..."
              />
            )}
          />
        );

      default:
        return <Typography>Unsupported question type</Typography>;
    }
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!currentAssignment || !currentQuestion) {
    return (
      <Alert severity="error">
        Survey not found or you don't have permission to access it.
      </Alert>
    );
  }

  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
  const isLastQuestion = currentQuestionIndex === questions.length - 1;

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 600 }}>
          {currentAssignment.survey.title}
        </Typography>
        <Typography variant="body1" color="text.secondary" gutterBottom>
          Providing feedback for: <strong>{currentAssignment.reviewee.full_name}</strong>
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Relationship: {currentAssignment.relationship_type.replace('_', ' ').toUpperCase()}
        </Typography>
      </Box>

      {/* Progress */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
          <Typography variant="body2" color="text.secondary">
            Question {currentQuestionIndex + 1} of {questions.length}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {Math.round(progress)}% Complete
          </Typography>
        </Box>
        <LinearProgress variant="determinate" value={progress} sx={{ height: 8, borderRadius: 4 }} />
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Question */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
            {currentQuestion.question_text}
            {currentQuestion.is_required && (
              <Typography component="span" color="error" sx={{ ml: 1 }}>
                *
              </Typography>
            )}
          </Typography>

          {currentQuestion.help_text && (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              {currentQuestion.help_text}
            </Typography>
          )}

          {renderQuestion(currentQuestion)}

          {errors[`question_${currentQuestion.id}`] && (
            <Alert severity="error" sx={{ mt: 2 }}>
              This question is required.
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
        <Button
          startIcon={<BackIcon />}
          onClick={handleBack}
          disabled={currentQuestionIndex === 0}
        >
          Previous
        </Button>

        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            startIcon={<SaveIcon />}
            onClick={() => {
              // Auto-save is handled by handleSaveResponse
            }}
          >
            Save Progress
          </Button>

          {isLastQuestion ? (
            <Button
              variant="contained"
              startIcon={<SubmitIcon />}
              onClick={onSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Submitting...' : 'Complete Survey'}
            </Button>
          ) : (
            <Button
              variant="contained"
              endIcon={<NextIcon />}
              onClick={handleNext}
            >
              Next
            </Button>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default SurveyResponse;
