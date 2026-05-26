export type PositionListItem = {
    id: number;
    title: string;
    status: string;
    applicationDeadline: string | null;
    contactInfo: string | null;
    companyName: string;
};

export type InterviewStep = {
    id: number;
    interviewFlowId: number;
    interviewTypeId: number;
    name: string;
    orderIndex: number;
};

export type PositionInterviewFlowResponse = {
    interviewFlow: {
        positionName: string;
        interviewFlow: {
            id: number;
            description: string | null;
            interviewSteps: InterviewStep[];
        };
    };
};

export type PositionCandidate = {
    id: number;
    applicationId: number;
    fullName: string;
    currentInterviewStep: string;
    averageScore: number;
};

type UpdateCandidateStagePayload = {
    applicationId: number;
    currentInterviewStep: number;
};

const API_BASE_URL = 'http://localhost:3010';

export const getPositions = async (): Promise<PositionListItem[]> => {
    const response = await fetch(`${API_BASE_URL}/positions`);

    if (!response.ok) {
        throw new Error('Error loading positions');
    }

    return response.json();
};

export const getPositionById = async (positionId: string): Promise<PositionListItem> => {
    const positions = await getPositions();
    const position = positions.find((item) => item.id === Number(positionId));

    if (!position) {
        throw new Error('Position not found');
    }

    return position;
};

export const getInterviewFlowByPosition = async (positionId: string): Promise<PositionInterviewFlowResponse> => {
    const response = await fetch(`${API_BASE_URL}/positions/${positionId}/interviewflow`);

    if (!response.ok) {
        throw new Error('Error loading interview flow');
    }

    return response.json();
};

export const getCandidatesByPosition = async (positionId: string): Promise<PositionCandidate[]> => {
    const response = await fetch(`${API_BASE_URL}/positions/${positionId}/candidates`);

    if (!response.ok) {
        throw new Error('Error loading candidates');
    }

    return response.json();
};

export const updateCandidateStage = async (
    candidateId: number,
    payload: UpdateCandidateStagePayload
): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/candidates/${candidateId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        throw new Error('Error updating candidate stage');
    }
};
