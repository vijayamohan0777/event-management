import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';

export default function Navbar() {
    const { user, logoutUser } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logoutUser();
        navigate('/');
    };

    if (!user) return null;

    return (
        <nav className="navbar glass-pane">
            <div className="nav-brand">
                🎓 <span>College Events</span>
            </div>

            <div className="nav-links">
                {user.role === 'admin' ? (
                    <NavLink to="/admin" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                        Dashboard
                    </NavLink>
                ) : (
                    <>
                        <NavLink to="/events" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                            Browse Events
                        </NavLink>
                        <NavLink to="/my-events" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                            My Registrations
                        </NavLink>
                    </>
                )}
            </div>

            <div className="nav-user">
                <span className="user-info">
                    Hi, <b>{user.name}</b> ({user.role})
                </span>
                <button className="btn btn-outline" onClick={handleLogout}>
                    Logout
                </button>
            </div>
        </nav>
    );
}
