import '../../pages/studentHomepage/StudentHomepage.css';
import './StudentNavbar.css';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBars } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../context/authContext';
import { logOut } from '../../services/authService';

const STATUS_PAGES = {
    applied: '/applicant/application-status/under-review',
    rejected: '/applicant/application-status/rejected'
};

function StudentNavbar({ active }) {
    const [isOpen, setIsOpen] = useState(false);
    const { userData, setUserData } = useAuth();
    const navigate = useNavigate();

    const status = userData?.status;
    const isAccepted = userData?.isApplicant === false;
    const statusPage = status
        ? STATUS_PAGES[status] || '/applicant/application-status/accepted'
        : '/student/apply';

    const links = [
        { label: 'Homepage', path: '/student' },
        { label: 'Apply to Co-op', path: '/student/apply', hidden: isAccepted },
        { label: 'Co-op Reflection', path: '/student/reflection' },
        { label: 'Status', path: statusPage }
    ].filter((link) => !link.hidden);

    const handleLogOut = async () => {
        try {
            await logOut();
            setUserData(null);
            navigate('/login');
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div className='student-bars'>
            <div className='student-navbar-layout'>
                <button
                    type='button'
                    name='student-burger'
                    aria-label='Menu'
                    aria-expanded={isOpen}
                    onClick={() => setIsOpen((prev) => !prev)}
                >
                    <FontAwesomeIcon icon={faBars}/>
                </button>

                {links.map((link) => (
                    <button
                        key={link.label}
                        type='button'
                        className={link.label === active ? 'student-nav-active' : ''}
                        onClick={() => navigate(link.path)}
                    >
                        {link.label}
                    </button>
                ))}
                <button type='button' onClick={handleLogOut}>Log out</button>
            </div>

            <div className={`student-sidebar ${isOpen ? 'open' : ''}`}>
                {links.map((link) => (
                    <button key={link.label} type='button' onClick={() => navigate(link.path)}>{link.label}</button>
                ))}
                <button type='button' onClick={handleLogOut}>Logout</button>
            </div>
        </div>
    );
}

export default StudentNavbar;
