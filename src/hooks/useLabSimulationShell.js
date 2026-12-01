import { useCallback, useState } from 'react';

export function useLabSimulationShell(lab, { completedLabs = [], markLabCompleted } = {}) {
  const [currentStep, setCurrentStep] = useState(0);
  const [inspectedApparatus, setInspectedApparatus] = useState(() => new Set());
  const [selectedPrediction, setSelectedPrediction] = useState(null);
  const [predictionLocked, setPredictionLocked] = useState(false);
  const [completedProtocolSteps, setCompletedProtocolSteps] = useState(() => new Set());
  const [protocolHint, setProtocolHint] = useState('');
  const [observations, setObservations] = useState([]);
  const [reflectionAnswers, setReflectionAnswers] = useState({});
  const [isLabCompleted, setIsLabCompleted] = useState(() => completedLabs.includes(lab?.id));
  const [isFullScale, setIsFullScale] = useState(false);
  const openFullScale = useCallback(() => setIsFullScale(true), []);
  const closeFullScale = useCallback(() => setIsFullScale(false), []);
  const toggleFullScale = useCallback(() => setIsFullScale((value) => !value), []);

  const goToStep = useCallback((step) => {
    const next = Math.max(0, Math.min(5, Number(step) || 0));
    setCurrentStep(next);
    setProtocolHint(lab?.protocolSteps?.[next]?.hint ?? '');
  }, [lab]);

  const toggleApparatus = useCallback((apparatusId) => {
    setInspectedApparatus((current) => {
      const next = new Set(current);
      if (next.has(apparatusId)) next.delete(apparatusId);
      else next.add(apparatusId);
      return next;
    });
  }, []);

  const lockPrediction = useCallback((prediction = selectedPrediction) => {
    if (prediction == null) return false;
    setSelectedPrediction(prediction);
    setPredictionLocked(true);
    return true;
  }, [selectedPrediction]);

  const completeProtocolStep = useCallback((stepId) => {
    const step = typeof stepId === 'number' ? lab?.protocolSteps?.[stepId] : null;
    const id = step?.id ?? stepId ?? lab?.protocolSteps?.[currentStep]?.id;
    if (!id) return;
    setCompletedProtocolSteps((current) => new Set(current).add(id));
    setProtocolHint('');
  }, [currentStep, lab]);

  const logObservation = useCallback((observation) => {
    if (observation == null) return;
    setObservations((current) => [...current, { ...observation, id: observation.id ?? `observation-${current.length + 1}` }]);
  }, []);

  const resetTrial = useCallback(() => {
    setCurrentStep(0);
    setInspectedApparatus(new Set());
    setSelectedPrediction(null);
    setPredictionLocked(false);
    setCompletedProtocolSteps(new Set());
    setProtocolHint(lab?.protocolSteps?.[0]?.hint ?? '');
    setObservations([]);
    setReflectionAnswers({});
    setIsLabCompleted(completedLabs.includes(lab?.id));
    setIsFullScale(false);
  }, [completedLabs, lab]);

  const submitReflectionAnswer = useCallback((questionId, answer) => {
    setReflectionAnswers((current) => ({ ...current, [questionId]: answer }));
  }, []);

  const finishLab = useCallback(() => {
    if (!isLabCompleted) markLabCompleted?.(lab?.id);
    setIsLabCompleted(true);
  }, [isLabCompleted, lab, markLabCompleted]);

  return {
    currentStep,
    inspectedApparatus,
    selectedPrediction,
    setSelectedPrediction,
    predictionLocked,
    completedProtocolSteps,
    protocolHint,
    observations,
    reflectionAnswers,
    isLabCompleted,
    isFullScale,
    openFullScale,
    closeFullScale,
    toggleFullScale,
    goToStep,
    toggleApparatus,
    lockPrediction,
    completeProtocolStep,
    logObservation,
    resetTrial,
    submitReflectionAnswer,
    finishLab,
  };
}
