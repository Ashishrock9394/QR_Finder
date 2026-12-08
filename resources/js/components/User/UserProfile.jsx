// resources/js/components/User/UserProfile.jsx
import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';

const storageUrl = (path) => (path?.startsWith('http') ? path : `/storage/${path}`);

const UserProfile = () => {
    const { user, updateUser } = useAuth();
    const [profileImage, setProfileImage] = useState(null);
    const [profileImagePreview, setProfileImagePreview] = useState('');
    const [profileErrors, setProfileErrors] = useState({});
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        mobile: '',
        current_password: '',
        new_password: '',
        new_password_confirmation: ''
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name,
                email: user.email,
                mobile: user.mobile || '',
                current_password: '',
                new_password: '',
                new_password_confirmation: ''
            });
        }
    }, [user]);

    useEffect(() => {
        if (!profileImage) {
            setProfileImagePreview(user?.profile_image ? storageUrl(user.profile_image) : '');
            return undefined;
        }

        const previewUrl = URL.createObjectURL(profileImage);
        setProfileImagePreview(previewUrl);

        return () => URL.revokeObjectURL(previewUrl);
    }, [profileImage, user?.profile_image]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        setProfileErrors((current) => ({ ...current, [e.target.name]: undefined }));
    };

    const handleProfileImageChange = (event) => {
        const file = event.target.files?.[0] || null;
        event.target.value = '';
        setProfileImage(file);
        setProfileErrors((current) => ({ ...current, profile_image: undefined }));
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        setLoading(true);
        setProfileErrors({});

        try {
            const profileData = new FormData();
            profileData.append('_method', 'PUT');
            profileData.append('name', formData.name);
            profileData.append('email', formData.email);
            profileData.append('mobile', formData.mobile);

            if (profileImage) {
                profileData.append('profile_image', profileImage);
            }

            const { data } = await axios.post('/api/user/profile', profileData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            updateUser(data.user);
            setProfileImage(null);

            Swal.fire({
                icon: 'success',
                title: 'Profile Updated',
                text: 'Profile updated successfully!',
                showConfirmButton: true,
                timer: 2000,
                allowOutsideClick: false
            });

        } catch (error) {
            const validationErrors = error.response?.data?.errors || {};
            setProfileErrors(validationErrors);
            Swal.fire({
                icon: 'error',
                title: 'Oops...',
                text: Object.values(validationErrors).flat().join('\n')
                    || error.response?.data?.message
                    || 'Error updating profile. Please try again.',
                showConfirmButton: true,
                timer: 2000,
                allowOutsideClick: false
            });
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordUpdate = async (e) => {
        e.preventDefault();
        setLoading(true);

        if (formData.new_password !== formData.new_password_confirmation) {
            Swal.fire({
                icon: 'warning',
                title: 'Password Mismatch',
                text: 'New passwords do not match.',
                showConfirmButton: true,
                timer: 2000,
                allowOutsideClick: false
            });
            setLoading(false);
            return;
        }

        try {
            await axios.put('/api/user/password', {
                current_password: formData.current_password,
                new_password: formData.new_password,
                new_password_confirmation: formData.new_password_confirmation
            });

            Swal.fire({
                icon: 'success',
                title: 'Password Changed',
                text: 'Password updated successfully!',
                showConfirmButton: true,
                timer: 2000,
                allowOutsideClick: false

            });

            setFormData(prev => ({
                ...prev,
                current_password: '',
                new_password: '',
                new_password_confirmation: ''
            }));

        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Error updating password. Please check your current password.',
                showConfirmButton: true
            });
        } finally {
            setLoading(false);
        }
    };

    if (!user) {
        return (
            <div className="container mt-4">
                <div className="d-flex justify-content-center">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="container mt-4">
            <div className="row">
                <div className="col-12">
                    <h2 className="fw-bold mb-4">
                        <i className="bi bi-person-circle me-2"></i>
                        My Profile
                    </h2>
                </div>
            </div>

            <div className="row">
                <div className="col-lg-6">
                    <div className="card mb-4">
                        <div className="card-header">
                            <h5 className="card-title mb-0">Profile Information</h5>
                        </div>
                        <div className="card-body">
                            <form onSubmit={handleProfileUpdate}>
                                <div className="d-flex align-items-center gap-3 mb-4">
                                    {profileImagePreview ? (
                                        <img
                                            src={profileImagePreview}
                                            alt="Profile preview"
                                            className="rounded-circle border"
                                            width="96"
                                            height="96"
                                            style={{ objectFit: 'cover' }}
                                        />
                                    ) : (
                                        <div
                                            className="rounded-circle bg-light border d-flex align-items-center justify-content-center"
                                            style={{ width: 96, height: 96 }}
                                        >
                                            <i className="bi bi-person fs-1 text-secondary" />
                                        </div>
                                    )}
                                    <div className="flex-grow-1">
                                        <label htmlFor="profile-image" className="form-label">Profile photo</label>
                                        <input
                                            id="profile-image"
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            className={`form-control ${profileErrors.profile_image ? 'is-invalid' : ''}`}
                                            onChange={handleProfileImageChange}
                                        />
                                        <div className="form-text">JPG, PNG, or WEBP up to 2 MB.</div>
                                        {profileErrors.profile_image && <div className="invalid-feedback d-block">{profileErrors.profile_image[0]}</div>}
                                    </div>
                                </div>
                                <div className="mb-3">
                                    <label htmlFor="profile-name" className="form-label">Full Name</label>
                                    <input 
                                        id="profile-name"
                                        type="text" 
                                        className={`form-control ${profileErrors.name ? 'is-invalid' : ''}`}
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                    />
                                    {profileErrors.name && <div className="invalid-feedback">{profileErrors.name[0]}</div>}
                                </div>
                                <div className="mb-3">
                                    <label htmlFor="profile-email" className="form-label">Email Address</label>
                                    <input 
                                        id="profile-email"
                                        type="email" 
                                        className={`form-control ${profileErrors.email ? 'is-invalid' : ''}`}
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                    />
                                    {profileErrors.email && <div className="invalid-feedback">{profileErrors.email[0]}</div>}
                                </div>
                                <div className="mb-4">
                                    <label htmlFor="profile-mobile" className="form-label">Mobile Number</label>
                                    <input 
                                        id="profile-mobile"
                                        type="tel" 
                                        className={`form-control ${profileErrors.mobile ? 'is-invalid' : ''}`}
                                        name="mobile"
                                        value={formData.mobile}
                                        onChange={handleChange}
                                        placeholder="Optional"
                                    />
                                    {profileErrors.mobile && <div className="invalid-feedback">{profileErrors.mobile[0]}</div>}
                                </div>
                                <button 
                                    type="submit" 
                                    className="btn btn-primary"
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2"></span>
                                            Updating...
                                        </>
                                    ) : (
                                        'Update Profile'
                                    )}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>

                <div className="col-lg-6">
                    <div className="card">
                        <div className="card-header">
                            <h5 className="card-title mb-0">Change Password</h5>
                        </div>
                        <div className="card-body">
                            <form onSubmit={handlePasswordUpdate}>
                                <div className="mb-3">
                                    <label className="form-label">Current Password</label>
                                    <input 
                                        type="password" 
                                        className="form-control"
                                        name="current_password"
                                        value={formData.current_password}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">New Password</label>
                                    <input 
                                        type="password" 
                                        className="form-control"
                                        name="new_password"
                                        value={formData.new_password}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="mb-4">
                                    <label className="form-label">Confirm New Password</label>
                                    <input 
                                        type="password" 
                                        className="form-control"
                                        name="new_password_confirmation"
                                        value={formData.new_password_confirmation}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <button 
                                    type="submit" 
                                    className="btn btn-warning"
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2"></span>
                                            Updating...
                                        </>
                                    ) : (
                                        'Change Password'
                                    )}
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Account Info */}
                    <div className="card mt-4">
                        <div className="card-header">
                            <h5 className="card-title mb-0">Account Information</h5>
                        </div>
                        <div className="card-body">
                            <div className="mb-3">
                                <strong>Account Type:</strong>
                                <span className={`badge ms-2 ${
                                    user.role === 'admin' ? 'bg-danger' :
                                    user.role === 'agent' ? 'bg-primary' : 'bg-secondary'
                                }`}>
                                    {user.role}
                                </span>
                            </div>
                            <div className="mb-3">
                                <strong>Member Since:</strong>
                                <span className="ms-2">
                                    {new Date(user.created_at).toLocaleDateString()}
                                </span>
                            </div>
                            <div className="mb-3">
                                <strong>Email Verified:</strong>
                                <span className={`badge ms-2 ${user.email_verified_at ? 'bg-success' : 'bg-warning'}`}>
                                    {user.email_verified_at ? 'Verified' : 'Pending'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        
    );
};

export default UserProfile;
