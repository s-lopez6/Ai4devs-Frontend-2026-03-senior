import React, { useEffect, useState } from 'react';
import { Alert, Button, Card, Container, Spinner } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';
import {
    getCandidatesByPosition,
    getInterviewFlowByPosition,
    InterviewStep,
    PositionCandidate,
    updateCandidateStage
} from '../services/positionService';
import './PositionDetail.css';

const MAX_SCORE_DOTS = 5;

const clampScoreToDots = (score: number): number => {
    const roundedScore = Math.round(score);
    if (roundedScore < 0) return 0;
    if (roundedScore > MAX_SCORE_DOTS) return MAX_SCORE_DOTS;
    return roundedScore;
};

const ScoreDots: React.FC<{ score: number }> = ({ score }) => {
    const filledDots = clampScoreToDots(score);

    return (
        <div className="score-dots" aria-label={`Puntuacion promedio ${score}`}>
            {Array.from({ length: MAX_SCORE_DOTS }).map((_, index) => (
                <span
                    key={`dot-${index}`}
                    className={`score-dot ${index < filledDots ? 'filled' : ''}`}
                />
            ))}
        </div>
    );
};

const PositionDetail: React.FC = () => {
    const navigate = useNavigate();
    const { positionId } = useParams();

    const [positionTitle, setPositionTitle] = useState<string>('');
    const [interviewSteps, setInterviewSteps] = useState<InterviewStep[]>([]);
    const [candidates, setCandidates] = useState<PositionCandidate[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedCandidateId, setSelectedCandidateId] = useState<number | null>(null);
    const [draggedCandidateId, setDraggedCandidateId] = useState<number | null>(null);
    const [dragOverStepId, setDragOverStepId] = useState<number | null>(null);
    const [savingCandidateIds, setSavingCandidateIds] = useState<number[]>([]);
    const [feedback, setFeedback] = useState<{ type: 'success' | 'danger'; message: string } | null>(null);

    useEffect(() => {
        const loadPosition = async () => {
            if (!positionId) {
                setError('Posicion no encontrada.');
                setIsLoading(false);
                return;
            }

            try {
                setIsLoading(true);
                setError(null);
                const [interviewFlowResponse, candidatesResponse] = await Promise.all([
                    getInterviewFlowByPosition(positionId),
                    getCandidatesByPosition(positionId)
                ]);

                setPositionTitle(interviewFlowResponse.interviewFlow.positionName);
                setInterviewSteps(
                    [...interviewFlowResponse.interviewFlow.interviewFlow.interviewSteps].sort(
                        (left, right) => left.orderIndex - right.orderIndex
                    )
                );
                setCandidates(candidatesResponse);
            } catch (err) {
                setError('No se pudo cargar el detalle de la posicion.');
            } finally {
                setIsLoading(false);
            }
        };

        loadPosition();
    }, [positionId]);

    const candidatesByStep = interviewSteps.map((step) => ({
        ...step,
        candidates: candidates.filter((candidate) => candidate.currentInterviewStep === step.name)
    }));

    const handleDropCandidate = async (targetStep: InterviewStep) => {
        if (!draggedCandidateId) {
            setDragOverStepId(null);
            return;
        }

        const candidateToMove = candidates.find((candidate) => candidate.id === draggedCandidateId);
        if (!candidateToMove) {
            setDragOverStepId(null);
            setDraggedCandidateId(null);
            return;
        }

        if (candidateToMove.currentInterviewStep === targetStep.name) {
            setDragOverStepId(null);
            setDraggedCandidateId(null);
            return;
        }

        const previousCandidates = candidates;

        setCandidates((currentCandidates) =>
            currentCandidates.map((candidate) =>
                candidate.id === candidateToMove.id
                    ? { ...candidate, currentInterviewStep: targetStep.name }
                    : candidate
            )
        );
        setSavingCandidateIds((current) => [...current, candidateToMove.id]);
        setFeedback(null);

        try {
            await updateCandidateStage(candidateToMove.id, {
                applicationId: candidateToMove.applicationId,
                currentInterviewStep: targetStep.id
            });
            setFeedback({
                type: 'success',
                message: `Etapa actualizada: ${candidateToMove.fullName} movido a ${targetStep.name}.`
            });
        } catch (updateError) {
            setCandidates(previousCandidates);
            setFeedback({
                type: 'danger',
                message: `No se pudo mover a ${candidateToMove.fullName}. Intentalo de nuevo.`
            });
        } finally {
            setSavingCandidateIds((current) => current.filter((candidateId) => candidateId !== candidateToMove.id));
            setDragOverStepId(null);
            setDraggedCandidateId(null);
        }
    };

    return (
        <Container className="mt-5">
            <Button variant="outline-secondary" onClick={() => navigate('/positions')}>
                Volver
            </Button>

            {isLoading && <p className="mt-4">Cargando detalle...</p>}
            {!isLoading && error && <p className="text-danger mt-4">{error}</p>}
            {!isLoading && !error && (
                <>
                    <h2 className="mt-4 mb-4">{positionTitle}</h2>

                    {feedback && (
                        <Alert
                            variant={feedback.type}
                            dismissible
                            onClose={() => setFeedback(null)}
                            className="feedback-alert"
                        >
                            {feedback.message}
                        </Alert>
                    )}

                    {savingCandidateIds.length > 0 && (
                        <div className="saving-feedback" role="status" aria-live="polite">
                            <Spinner animation="border" size="sm" /> Guardando cambios...
                        </div>
                    )}

                    {interviewSteps.length === 0 ? (
                        <p className="kanban-empty">No hay pasos de entrevista configurados para esta posicion.</p>
                    ) : (
                        <div className="kanban-board">
                            {candidatesByStep.map((step) => (
                                <section
                                    key={step.id}
                                    className={`kanban-column ${dragOverStepId === step.id ? 'drag-over' : ''}`}
                                    onDragOver={(event) => {
                                        event.preventDefault();
                                        setDragOverStepId(step.id);
                                    }}
                                    onDragLeave={() => setDragOverStepId((current) => (current === step.id ? null : current))}
                                    onDrop={async (event) => {
                                        event.preventDefault();
                                        await handleDropCandidate(step);
                                    }}
                                >
                                    <h3 className="kanban-column-title">{step.name}</h3>
                                    <div className="kanban-cards">
                                        {step.candidates.length === 0 && (
                                            <p className="kanban-empty">No hay candidatos</p>
                                        )}

                                        {step.candidates.map((candidate) => (
                                            <Card
                                                key={candidate.applicationId}
                                                className={`kanban-card ${selectedCandidateId === candidate.id ? 'selected' : ''} ${draggedCandidateId === candidate.id ? 'dragging' : ''}`}
                                                draggable={!savingCandidateIds.includes(candidate.id)}
                                                onDragStart={() => setDraggedCandidateId(candidate.id)}
                                                onDragEnd={() => {
                                                    setDraggedCandidateId(null);
                                                    setDragOverStepId(null);
                                                }}
                                                onClick={() => setSelectedCandidateId(candidate.id)}
                                            >
                                                <Card.Body>
                                                    <Card.Title className="candidate-name">{candidate.fullName}</Card.Title>
                                                    <Card.Text className="mb-0">
                                                        <strong>Score:</strong> {candidate.averageScore.toFixed(1)}
                                                    </Card.Text>
                                                    <ScoreDots score={candidate.averageScore} />
                                                    {savingCandidateIds.includes(candidate.id) && (
                                                        <p className="card-saving-message mb-0 mt-2">Actualizando etapa...</p>
                                                    )}
                                                </Card.Body>
                                            </Card>
                                        ))}
                                    </div>
                                </section>
                            ))}
                        </div>
                    )}
                </>
            )}
        </Container>
    );
};

export default PositionDetail;
