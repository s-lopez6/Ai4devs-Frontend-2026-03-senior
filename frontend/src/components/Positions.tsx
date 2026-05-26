import React, { useEffect, useMemo, useState } from 'react';
import { Card, Container, Row, Col, Form, Button } from 'react-bootstrap';
import { getPositions, PositionListItem } from '../services/positionService';
import { useNavigate } from 'react-router-dom';

type Position = {
    id: number;
    title: string;
    manager: string;
    deadline: string;
    status: string;
};

const mapStatusToSpanish = (status: string): string => {
    const normalized = status.toLowerCase();
    if (normalized === 'open') return 'Abierto';
    if (normalized === 'filled') return 'Contratado';
    if (normalized === 'closed') return 'Cerrado';
    if (normalized === 'draft') return 'Borrador';
    return status;
};

const formatDeadline = (deadline: string | null): string => {
    if (!deadline) return 'Sin fecha';
    const date = new Date(deadline);
    if (Number.isNaN(date.getTime())) return 'Sin fecha';
    return date.toISOString().split('T')[0];
};

const mapPositionToViewModel = (position: PositionListItem): Position => ({
    id: position.id,
    title: position.title,
    manager: position.contactInfo || position.companyName || 'Sin asignar',
    deadline: formatDeadline(position.applicationDeadline),
    status: mapStatusToSpanish(position.status)
});

const Positions: React.FC = () => {
    const navigate = useNavigate();
    const [positions, setPositions] = useState<Position[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadPositions = async () => {
            try {
                setIsLoading(true);
                setError(null);
                const response = await getPositions();
                setPositions(response.map(mapPositionToViewModel));
            } catch (err) {
                setError('No se pudieron cargar las posiciones.');
            } finally {
                setIsLoading(false);
            }
        };

        loadPositions();
    }, []);

    const hasData = useMemo(() => positions.length > 0, [positions]);

    return (
        <Container className="mt-5">
            <h2 className="text-center mb-4">Posiciones</h2>
            <Row className="mb-4">
                <Col md={3}>
                    <Form.Control type="text" placeholder="Buscar por título" />
                </Col>
                <Col md={3}>
                    <Form.Control type="date" placeholder="Buscar por fecha" />
                </Col>
                <Col md={3}>
                    <Form.Control as="select">
                        <option value="">Estado</option>
                        <option value="open">Abierto</option>
                        <option value="filled">Contratado</option>
                        <option value="closed">Cerrado</option>
                        <option value="draft">Borrador</option>
                    </Form.Control>
                </Col>
                <Col md={3}>
                    <Form.Control as="select">
                        <option value="">Manager</option>
                        <option value="john_doe">John Doe</option>
                        <option value="jane_smith">Jane Smith</option>
                        <option value="alex_jones">Alex Jones</option>
                    </Form.Control>
                </Col>
            </Row>
            <Row>
                {isLoading && (
                    <Col md={12}>
                        <p className="text-center">Cargando posiciones...</p>
                    </Col>
                )}
                {!isLoading && error && (
                    <Col md={12}>
                        <p className="text-danger text-center">{error}</p>
                    </Col>
                )}
                {!isLoading && !error && !hasData && (
                    <Col md={12}>
                        <p className="text-center">No hay posiciones disponibles.</p>
                    </Col>
                )}
                {!isLoading && !error && positions.map((position) => (
                    <Col md={4} key={position.id} className="mb-4">
                        <Card className="shadow-sm">
                            <Card.Body>
                                <Card.Title>{position.title}</Card.Title>
                                <Card.Text>
                                    <strong>Manager:</strong> {position.manager}<br />
                                    <strong>Deadline:</strong> {position.deadline}
                                </Card.Text>
                                <span className={`badge ${position.status === 'Abierto' ? 'bg-warning' : position.status === 'Contratado' ? 'bg-success' : position.status === 'Borrador' ? 'bg-secondary' : 'bg-danger'} text-white`}>
                                    {position.status}
                                </span>
                                <div className="d-flex justify-content-between mt-3">
                                    <Button variant="primary" onClick={() => navigate(`/positions/${position.id}`)}>Ver proceso</Button>
                                    <Button variant="secondary">Editar</Button>
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                ))}
            </Row>
        </Container>
    );
};

export default Positions;