import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';

const Navbar = () => {
    const { user, logout } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const [notificationError, setNotificationError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate();

    const fetchUnreadCount = useCallback(async () => {
        try {
            const res = await axios.get('/api/notifications/unread-count');
            setUnreadCount(res.data.count);
        } catch (error) {
            console.error('Could not load unread notification count:', error);
        }
    }, []);

    const fetchNotifications = useCallback(async () => {
        try {
            const res = await axios.get('/api/notifications');
            setNotifications(res.data);
            setNotificationError('');
        } catch (error) {
            console.error('Could not load notifications:', error);
            setNotificationError('Notifications could not be loaded. Please try again.');
        }
    }, []);

    useEffect(() => {
        if (!user) {
            setNotifications([]);
            setUnreadCount(0);
            return undefined;
        }

        fetchUnreadCount();
        fetchNotifications();

        const intervalId = window.setInterval(fetchUnreadCount, 30000);

        return () => window.clearInterval(intervalId);
    }, [user, fetchUnreadCount, fetchNotifications]);

    const toggleNotifications = () => {
        const willShowNotifications = !showNotifications;
        setShowNotifications(willShowNotifications);

        if (willShowNotifications) {
            fetchNotifications();
            fetchUnreadCount();
        }
    };

    const markNotificationAsRead = async (notification) => {
        if (notification.is_read) {
            return;
        }

        try {
            await axios.post(`/api/notifications/${notification.id}/read`);
            setNotifications((current) => current.map((item) => (
                item.id === notification.id ? { ...item, is_read: true } : item
            )));
            setUnreadCount((current) => Math.max(0, current - 1));
        } catch (error) {
            console.error('Could not mark notification as read:', error);
            setNotificationError('This notification could not be marked as read.');
        }
    };

    const markAllNotificationsAsRead = async () => {
        try {
            await axios.post('/api/notifications/read-all');
            setNotifications((current) => current.map((notification) => ({ ...notification, is_read: true })));
            setUnreadCount(0);
        } catch (error) {
            console.error('Could not mark notifications as read:', error);
            setNotificationError('Notifications could not be marked as read.');
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const handleSearch = (e) => {
        e.preventDefault();
        if (!searchTerm.trim()) return;
        navigate(`/search?q=${encodeURIComponent(searchTerm)}`);
        setSearchTerm('');
    };

    return (
        <nav
            className="navbar navbar-expand-lg navbar-dark sticky-top"
            style={{
                background: 'radial-gradient(circle, rgba(153,104,123,1) 0%, rgba(89,100,117,1) 100%)'
            }}
        >
            <div className="container">

                {/* BRAND */}
                <Link className="navbar-brand fw-bold d-flex align-items-center" to="/">
                    <i className="bi bi-qr-code-scan me-2"></i>
                    QR Finder
                </Link>

                <button
                    className="navbar-toggler"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#navbarContent"
                >
                    <span className="navbar-toggler-icon"></span>
                </button>

                <div className="collapse navbar-collapse" id="navbarContent">

                    {/* LEFT NAV */}
                    <ul className="navbar-nav me-3 align-items-lg-center">
                        <li className="nav-item">
                            <Link className="nav-link" to="/">
                                <i className="bi bi-house me-1"></i> Home
                            </Link>
                        </li>

                        {user?.role === 'agent' && (
                            <li className="nav-item">
                                <Link className="nav-link" to="/dashboard">
                                    <i className="bi bi-speedometer2 me-1"></i> Dashboard
                                </Link>
                            </li>
                        )}

                        {user?.role === 'admin' && (
                            <>
                                <li className="nav-item">
                                    <Link className="nav-link" to="/dashboard">
                                        <i className="bi bi-speedometer2 me-1"></i> Dashboard
                                    </Link>
                                </li>
                                <li className="nav-item">
                                    <Link className="nav-link" to="/admin">
                                        <i className="bi bi-shield-lock me-1"></i> Admin Panel
                                    </Link>
                                </li>
                            </>
                        )}

                        {user?.role === 'user' && (
                            <>
                                <li className="nav-item">
                                    <Link className="nav-link" to="/dashboard">
                                        <i className="bi bi-speedometer2 me-1"></i> Dashboard
                                    </Link>
                                </li>
                                <li className="nav-item">
                                    <Link className="nav-link" to="/my-items">
                                        <i className="bi bi-grid me-1"></i> My Items
                                    </Link>
                                </li>
                                <li className="nav-item">
                                    <Link className="nav-link" to="/my-card">
                                        <i className="bi bi-person-vcard me-1"></i> My Card
                                    </Link>
                                </li>
                            </>
                        )}

                        <li className="nav-item">
                            <Link className="nav-link" to="/about">
                                <i className="bi bi-info-circle me-1"></i> About
                            </Link>
                        </li>

                        <li className="nav-item">
                            <Link className="nav-link" to="/contact">
                                <i className="bi bi-envelope me-1"></i> Contact
                            </Link>
                        </li>
                        
                    </ul>
                    {/* Search bar */}
                    <form
                        className="d-none d-lg-flex mx-auto"
                        style={{ maxWidth: 260 }}
                        onSubmit={handleSearch}
                    >
                        <div className="input-group input-group-sm">
                            <input
                                className="form-control"
                                placeholder="Search..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                            <button className="btn btn-outline-light">
                                <i className="bi bi-search"></i>
                            </button>
                        </div>
                    </form>

                    {/* RIGHT SIDE */}
                    <div className="d-flex align-items-center gap-3 ms-lg-3">

                        {/* NOTIFICATIONS */}
                        {user && (
                            <div className="dropdown">
                                <button
                                    type="button"
                                    className="btn btn-sm btn-outline-light position-relative"
                                    onClick={toggleNotifications}
                                    aria-label="Notifications"
                                    aria-expanded={showNotifications}
                                >
                                    <i className="bi bi-bell"></i>
                                    {unreadCount > 0 && (
                                        <span className="badge bg-danger position-absolute top-0 start-100 translate-middle">
                                            {unreadCount}
                                        </span>
                                    )}
                                </button>
                                {showNotifications && (
                                    <div
                                        className="dropdown-menu dropdown-menu-end show shadow p-0"
                                        style={{ display: 'block', width: 'min(90vw, 360px)', maxHeight: '70vh', overflowY: 'auto' }}
                                    >
                                        <div className="d-flex align-items-center justify-content-between gap-2 border-bottom px-3 py-2">
                                            <strong>Notifications</strong>
                                            {unreadCount > 0 && (
                                                <button type="button" className="btn btn-sm btn-link p-0" onClick={markAllNotificationsAsRead}>
                                                    Mark all read
                                                </button>
                                            )}
                                        </div>
                                        {notificationError && <p className="alert alert-danger m-2 p-2 small">{notificationError}</p>}
                                        {notifications.length === 0 ? (
                                            <p className="text-muted small p-3 mb-0">No notifications yet.</p>
                                        ) : (
                                            notifications.map((notification) => (
                                                <button
                                                    key={notification.id}
                                                    type="button"
                                                    className={`dropdown-item text-wrap text-start px-3 py-2 ${notification.is_read ? '' : 'bg-light'}`}
                                                    onClick={() => markNotificationAsRead(notification)}
                                                >
                                                    <strong className="d-block">{notification.title}</strong>
                                                    <span className="small">{notification.message}</span>
                                                    <time className="d-block text-muted mt-1" dateTime={notification.created_at}>
                                                        {new Date(notification.created_at).toLocaleString()}
                                                    </time>
                                                </button>
                                            ))
                                        )}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* USER */}
                        {user ? (
                            <div className="dropdown">
                                <button
                                    className="btn btn-sm btn-light dropdown-toggle d-flex align-items-center"
                                    data-bs-toggle="dropdown"
                                >
                                    {user.profile_image ? (
                                        <img
                                            src={user.profile_image.startsWith('http') ? user.profile_image : `/storage/${user.profile_image}`}
                                            alt=""
                                            className="rounded-circle me-2"
                                            width="28"
                                            height="28"
                                            style={{ objectFit: 'cover' }}
                                        />
                                    ) : (
                                        <i className="bi bi-person-circle me-2"></i>
                                    )}
                                    <span className="d-none d-md-inline">{user.name}</span>
                                </button>

                                <ul className="dropdown-menu dropdown-menu-end text-center shadow dropdown-fit">
                                    <li>
                                        <Link className="dropdown-item px-2" to="/profile">
                                            <i className="bi bi-person-gear me-1"></i>
                                            Edit Profile
                                        </Link>
                                    </li>
                                    <li><hr className="dropdown-divider my-1" /></li>
                                    <li>
                                        <button className="dropdown-item text-danger px-2" onClick={handleLogout}>
                                            <i className="bi bi-box-arrow-right me-1"></i>
                                            Logout
                                        </button>
                                    </li>
                                </ul>
                            </div>
                        ) : (
                            <div className="d-flex gap-2">
                                <Link to="/login" className="btn btn-sm btn-outline-light">
                                    <i className="bi bi-box-arrow-in-right me-1"></i> Login
                                </Link>
                                <Link to="/register" className="btn btn-sm btn-light">
                                    <i className="bi bi-person-plus me-1"></i> Sign Up
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;