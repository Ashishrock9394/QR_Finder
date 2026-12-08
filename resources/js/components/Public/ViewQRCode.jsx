import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import Loader from '../Layout/Loader';

const ViewQRCode = () => {
    const { qrCode } = useParams();
    const [qrData, setQrData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [recoveryForm, setRecoveryForm] = useState({ name: '', contact_phone: '', details: '' });
    const [recoveryErrors, setRecoveryErrors] = useState({});
    const [recoverySubmitting, setRecoverySubmitting] = useState(false);
    const [recoverySubmitted, setRecoverySubmitted] = useState(false);
    const [recoveryConfirmation, setRecoveryConfirmation] = useState('');

    useEffect(() => {
        setLoading(true);
        setError(null);
        setRecoverySubmitted(false);
        setRecoveryConfirmation('');
        setRecoveryErrors({});
        fetchQRData();
    }, [qrCode]);

    const fetchQRData = async () => {
        try {
            const response = await axios.get(`/api/qr-codes/public/view/${encodeURIComponent(qrCode)}`);
            setQrData(response.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Item not found');
            console.error('Error fetching QR data:', err);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        const colors = {
            active: 'success',
            inactive: 'secondary',
            found: 'warning'
        };
        return colors[status] || 'secondary';
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleString();
    };

    const submitRecoveryLog = async (event) => {
        event.preventDefault();
        setRecoverySubmitting(true);
        setRecoveryErrors({});

        try {
            const { data } = await axios.post(
                `/api/qr-codes/public/${encodeURIComponent(qrCode)}/recovery-logs`,
                recoveryForm
            );
            setRecoveryConfirmation(data.message);
            setRecoverySubmitted(true);
            setRecoveryForm({ name: '', contact_phone: '', details: '' });
        } catch (submitError) {
            if (submitError.response?.data?.errors) {
                setRecoveryErrors(submitError.response.data.errors);
            } else {
                console.error('Could not submit item recovery report:', submitError);
                setRecoveryErrors({
                    form: submitError.response?.data?.message || 'Could not send your recovery information. Please try again.',
                });
            }
        } finally {
            setRecoverySubmitting(false);
        }
    };

    if (loading) {
        return <Loader />;
    }

    if (error) {
        return (
            <div className="container mt-5">
                <div className="row justify-content-center">
                    <div className="col-md-6">
                        <div className="card text-center py-5">
                            <div className="card-body">
                                <i className="bi bi-exclamation-triangle display-1 text-danger"></i>
                                <h5 className="card-title mt-3">Item Not Found</h5>
                                <p className="card-text text-muted">{error}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!qrData) {
        return <Loader />;
    }

    return (
        <div className="container mt-4 mb-4">
            <div className="row justify-content-center">
                <div className="col-lg-8">
                    {/* Status Banner */}
                    <div className={`alert alert-${getStatusColor(qrData.status)} alert-dismissible fade show`} role="alert">
                        <i className={`bi ${qrData.status === 'found' ? 'bi-check-circle' : 'bi-info-circle'} me-2`}></i>
                        <strong>Status: </strong>
                        <span className="text-capitalize">{qrData.status}</span>
                        {qrData.status === 'active' && ' - This item is actively registered'}
                        {qrData.status === 'inactive' && ' - This item is no longer active'}
                        {qrData.status === 'found' && ' - This item has been found!'}
                    </div>

                    {/* Item Information Card */}
                   
                    <div className="card mb-4">
                        <div className="card-header bg-primary text-white">
                            <h4 className="mb-0">
                                <i className="bi bi-box-seam me-2"></i>
                                Item Information
                            </h4>
                        </div>

                        <div className="card-body">
                            <div className="row g-4 align-items-start">

                                {/* Left Column: Item Details */}
                                <div className="col-md-6">
                                    <h5 className="mb-2">{qrData.item_name}</h5>

                                    {qrData.category && (
                                        <span className="badge bg-primary mb-3">
                                            {qrData.category}
                                        </span>
                                    )}

                                    {qrData.item_image_path && (
                                        <div className="mb-3">
                                            <img
                                                src={`/storage/${qrData.item_image_path}`}
                                                alt={qrData.item_name}
                                                className="img-fluid rounded"
                                                style={{
                                                    maxHeight: '250px',
                                                    maxWidth: '100%',
                                                    objectFit: 'cover',
                                                    display: 'block'
                                                }}
                                            />
                                        </div>
                                    )}

                                    <h6 className="text-muted mb-2">Description</h6>

                                    {qrData.item_description ? (
                                        <div className="alert alert-warning mb-0">
                                            <p className="mb-0">
                                                {qrData.item_description}
                                            </p>
                                        </div>
                                    ) : (
                                        <p className="text-muted mb-0">
                                            No description available.
                                        </p>
                                    )}
                                </div>

                                {/* Right Column: QR Code and Owner Message */}
                                <div className="col-md-6 d-flex flex-column">
                                    <h6 className="text-muted mb-3">Item QR Code</h6>

                                    <div className="mb-4 d-flex justify-content-center justify-content-md-start">
                                        {qrData.qr_code_image_path ? (
                                            <div className="border rounded bg-white p-2">
                                                <img
                                                    src={`/storage/${qrData.qr_code_image_path}`}
                                                    alt={`QR code for ${qrData.item_name}`}
                                                    width="150"
                                                    height="150"
                                                    className="img-fluid"
                                                    style={{ objectFit: 'contain' }}
                                                />
                                            </div>
                                        ) : (
                                            <code className="bg-light p-2 rounded text-break">
                                                {qrData.qr_code}
                                            </code>
                                        )}
                                    </div>

                                    <h6 className="text-muted mb-2">Message from the owner</h6>

                                    {qrData.emergency_message ? (
                                        <div className="alert alert-warning mb-0">
                                            <p className="mb-0">
                                                {qrData.emergency_message}
                                            </p>
                                        </div>
                                    ) : (
                                        <p className="text-muted mb-0">
                                            No message available.
                                        </p>
                                    )}
                                </div>

                            </div>
                        </div>
                    </div>


                    {/* Owner Information Card */}
                    <div className="card mb-4">
                        <div className="card-header bg-success text-white">
                            <h4 className="mb-0">
                                <i className="bi bi-person-circle me-2"></i>
                                Owner Information
                            </h4>
                        </div>
                        <div className="card-body">
                            <div className="row">
                                <div className="col-md-4 text-center">
                                    {qrData.user_image_path ? (
                                        <img
                                            src={`/storage/${qrData.user_image_path}`}
                                            alt={qrData.contact_name}
                                            className="rounded-circle mb-3"
                                            style={{ width: '150px', height: '150px', objectFit: 'cover', border: '3px solid #198754' }}
                                        />
                                    ) : (
                                        <div
                                            className="rounded-circle mb-3 d-flex align-items-center justify-content-center"
                                            style={{ width: '150px', height: '150px', backgroundColor: '#e9ecef', border: '3px solid #198754' }}
                                        >
                                            <i className="bi bi-person" style={{ fontSize: '48px', color: '#6c757d' }}></i>
                                        </div>
                                    )}
                                </div>
                                <div className="col-md-8">
                                    <h5>{qrData.contact_name}</h5>
                                    <div className="mb-3">
                                        <h6 className="text-muted">Email</h6>
                                        <a href={`mailto:${qrData.contact_email}`} className="text-decoration-none">
                                            <i className="bi bi-envelope me-2"></i>
                                            {qrData.contact_email}
                                        </a>
                                    </div>
                                    <div className="mb-3">
                                        <h6 className="text-muted">Phone</h6>
                                        <a href={`tel:${qrData.contact_phone}`} className="text-decoration-none">
                                            <i className="bi bi-telephone me-2"></i>
                                            {qrData.contact_phone}
                                        </a>
                                    </div>
                                    {qrData.address && (
                                        <div className="mb-3">
                                            <h6 className="text-muted">Address</h6>
                                            <p>
                                                <i className="bi bi-geo-alt me-2"></i>
                                                {qrData.address}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Registration Details Card */}
                    <div className="card mb-4">
                        <div className="card-header bg-info text-white">
                            <h5 className="mb-0">
                                <i className="bi bi-clock-history me-2"></i>
                                Registration Details
                            </h5>
                        </div>
                        <div className="card-body">
                            <div className="row">
                                <div className="col-md-6">
                                    <h6 className="text-muted">Registered By Agent</h6>
                                    <p className="mb-3">{qrData.agent?.name || 'Unknown Agent'}</p>

                                    <h6 className="text-muted">Registration Date</h6>
                                    <p className="mb-3">
                                        <i className="bi bi-calendar me-2"></i>
                                        {formatDate(qrData.created_at)}
                                    </p>
                                </div>
                                <div className="col-md-6">
                                    <h6 className="text-muted">Item Registration Timestamp</h6>
                                    <p className="mb-3">
                                        <i className="bi bi-calendar-check me-2"></i>
                                        {qrData.registration_timestamp ? formatDate(qrData.registration_timestamp) : 'Not set'}
                                    </p>

                                    <h6 className="text-muted">Current Status</h6>
                                    <p>
                                        <span className={`badge bg-${getStatusColor(qrData.status)} text-capitalize`}>
                                            {qrData.status}
                                        </span>
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="card bg-light border-0">
                        <div className="card-body">
                            <h5 className="card-title mb-3">
                                <i className="bi bi-hand-thumbs-up me-2"></i>
                                Found This Item?
                            </h5>
                            <p className="text-muted mb-3">
                                If you found this item, please contact the owner immediately using the email or phone number above.
                            </p>
                            <div className="d-flex gap-2">
                                <a
                                    href={`mailto:${qrData.contact_email}?subject=I found your ${qrData.item_name}`}
                                    className="btn btn-success"
                                >
                                    <i className="bi bi-envelope me-2"></i>
                                    Send Email
                                </a>
                                <a
                                    href={`tel:${qrData.contact_phone}`}
                                    className="btn btn-primary"
                                >
                                    <i className="bi bi-telephone me-2"></i>
                                    Call Now
                                </a>
                                <button
                                    className="btn btn-outline-secondary"
                                    onClick={() => window.print()}
                                >
                                    <i className="bi bi-printer me-2"></i>
                                    Print Details
                                </button>
                            </div>
                        </div>
                    </div>

                    {!qrData.is_owner && (
                        <section className="card mt-4 border-primary-subtle">
                            <div className="card-header bg-primary-subtle">
                                <h5 className="mb-1"><i className="bi bi-arrow-return-left me-2" />Help return this item</h5>
                                <p className="small text-muted mb-0">Share your contact details and how you found the item so the owner can get in touch.</p>
                            </div>
                            <div className="card-body">
                                {recoverySubmitted ? (
                                    <div className="alert alert-success mb-0" role="status">
                                        <i className="bi bi-check-circle me-2" />
                                        {recoveryConfirmation}
                                    </div>
                                ) : (
                                    <form onSubmit={submitRecoveryLog}>
                                        {recoveryErrors.form && <div className="alert alert-danger" role="alert">{recoveryErrors.form}</div>}
                                        <div className="row g-3">
                                            <div className="col-md-4">
                                                <label htmlFor="recovery-name" className="form-label">Your name *</label>
                                                <input
                                                    id="recovery-name"
                                                    name="name"
                                                    className={`form-control ${recoveryErrors.name ? 'is-invalid' : ''}`}
                                                    value={recoveryForm.name}
                                                    onChange={(event) => setRecoveryForm((current) => ({ ...current, name: event.target.value }))}
                                                    maxLength={255}
                                                    required
                                                />
                                                {recoveryErrors.name && <div className="invalid-feedback">{recoveryErrors.name[0]}</div>}
                                            </div>
                                            <div className="col-md-4">
                                                <label htmlFor="recovery-phone" className="form-label">Contact number *</label>
                                                <input
                                                    id="recovery-phone"
                                                    name="contact_phone"
                                                    type="tel"
                                                    className={`form-control ${recoveryErrors.contact_phone ? 'is-invalid' : ''}`}
                                                    value={recoveryForm.contact_phone}
                                                    onChange={(event) => setRecoveryForm((current) => ({ ...current, contact_phone: event.target.value }))}
                                                    maxLength={30}
                                                    required
                                                />
                                                {recoveryErrors.contact_phone && <div className="invalid-feedback">{recoveryErrors.contact_phone[0]}</div>}
                                            </div>
                                            <div className="col-md-4">
                                                <label htmlFor="recovery-details" className="form-label">Where/how did you find it? *</label>
                                                <textarea
                                                    id="recovery-details"
                                                    name="details"
                                                    className={`form-control ${recoveryErrors.details ? 'is-invalid' : ''}`}
                                                    value={recoveryForm.details}
                                                    onChange={(event) => setRecoveryForm((current) => ({ ...current, details: event.target.value }))}
                                                    rows="3"
                                                    maxLength={3000}
                                                    required
                                                />
                                                {recoveryErrors.details && <div className="invalid-feedback">{recoveryErrors.details[0]}</div>}
                                            </div>
                                            <div className="col-12 d-flex flex-wrap align-items-center justify-content-between gap-2">
                                                <small className="text-muted"><i className="bi bi-shield-lock me-1" />Your IP address is recorded with this recovery report.</small>
                                                <button type="submit" className="btn btn-primary" disabled={recoverySubmitting}>
                                                    {recoverySubmitting ? 'Sending…' : 'Send recovery details'}
                                                </button>
                                            </div>
                                        </div>
                                    </form>
                                )}
                            </div>
                        </section>
                    )}

                    {/* Security Notice */}
                    <div className="alert alert-warning mt-4" role="alert">
                        <i className="bi bi-shield-exclamation me-2"></i>
                        <strong>Privacy & Security Note:</strong> This page displays the owner's information and photo that were provided during item registration. This information is shared to help return lost items. Please use it responsibly.
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ViewQRCode;
