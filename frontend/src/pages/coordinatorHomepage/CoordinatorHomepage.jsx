import '../landingPage/LandingPage.css';
import '../studentHomepage/StudentHomepage.css';
import './CoordinatorHomepage.css';
import { useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBars } from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/authContext';
import { Chart as ChartJS, ArcElement, Tooltip } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { logOut } from '../../services/authService';

ChartJS.register(ArcElement, Tooltip);

function CoordinatorHomepage() {
    const [isPinned, setIsPinned] = useState(false);
    const [isOnDashboard, setIsOnDashboard] = useState(false);
    const pageRef = useRef(null);
    const dashboardRef = useRef(null);
    const navigate = useNavigate();
    const { userData, setUserData, currentTerm } = useAuth();
    const isSidebarVisible = isPinned;

    const totalStudents = userData?.totalStudents || 0;
    const totalActive = userData?.totalActive || 0;
    const totalPendingApproval = userData?.totalPendingApproval || 0;
    const totalSeeking = userData?.totalSeeking || 0;
    const totalInterviewing = userData?.totalInterviewing || 0;
    const totalPlaced = userData?.totalPlaced || 0;
    const totalNotEligible = Math.max(0, totalStudents - totalSeeking - totalInterviewing - totalPlaced);

    const pendingText = totalPendingApproval === 1
        ? '1 application is waiting for your review.'
        : `${totalPendingApproval} applications are waiting for your review.`;
    const message = totalPendingApproval > 0
        ? `${pendingText} Open Applicant List to accept or reject.`
        : 'No applications are waiting for your review.';

    const stages = [
        { title: 'Applied', count: totalPendingApproval, text: totalPendingApproval > 0 ? `${totalPendingApproval} waiting for your review` : 'Nothing to review' },
        { title: 'Seeking', count: totalSeeking, text: 'Looking for a position' },
        { title: 'Interviewing', count: totalInterviewing, text: 'Meeting with employers' },
        { title: 'Placed', count: totalPlaced, text: 'Have a placement' }
    ];

    const chartItems = [
        { label: 'Seeking', value: totalSeeking, color: '#4790FF' },
        { label: 'Interviewing', value: totalInterviewing, color: '#0C49A6' },
        { label: 'Placed', value: totalPlaced, color: '#F2B632' },
        { label: 'Not Eligible', value: totalNotEligible, color: '#B7CAE9' }
    ];
    const hasData = chartItems.some((item) => item.value > 0);

    const chartData = {
        labels: hasData ? chartItems.map((item) => item.label) : ['No data'],
        datasets: [{
            data: hasData ? chartItems.map((item) => item.value) : [1],
            backgroundColor: hasData ? chartItems.map((item) => item.color) : ['rgba(159, 159, 159, 0.35)'],
            hoverOffset: hasData ? 5 : 0
        }]
    };

    const chartOptions = {
        animation: { duration: 1000, easing: 'easeInOutExpo' },
        maintainAspectRatio: false,
        responsive: true,
        cutout: '70%',
        layout: { padding: 6 },
        plugins: {
            legend: { display: false },
            tooltip: { enabled: hasData }
        },
        elements: {
            arc: { borderWidth: hasData ? 2 : 0, borderColor: '#fff' }
        }
    };

    const handleScroll = () => {
        const halfway = dashboardRef.current.offsetTop / 2;
        setIsOnDashboard(pageRef.current.scrollTop > halfway);
    };

    const scrollToDashboard = () => {
        dashboardRef.current.scrollIntoView({ behavior: 'smooth' });
    };

    const handleClick = async (e) => {
        const option = e.currentTarget.name;
        console.log(`Clicked on ${option}`);

        if (option === 'coordinator-burger') {
            setIsPinned(prev => !prev);
            return;
        }

        if (option === 'coordinator-homepage' || option === 'coordinator-homepage-sidebar') {
            setIsPinned(false);
            pageRef.current.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }

        if (option === 'coordinator-student-list' || option === 'coordinator-student-list-sidebar') {
            navigate('/coordinator/student-list');
            return;
        }

        if (option === 'coordinator-applicant-list' || option === 'coordinator-applicant-list-sidebar') {
            navigate('/coordinator/applicant-list');
            return;
        }

        if (option === 'coordinator-supervisor-list' || option === 'coordinator-supervisor-list-sidebar') {
            navigate('/coordinator/supervisor-list');
            return;
        }

        if (option === 'coordinator-logout' || option === 'coordinator-logout-sidebar') {
            const response = await logOut();
            if (response.status == 200 || response) {
                setUserData(null);
                navigate('/login');
                console.log('Log out successful');
            }
            return;
        }
    };

    return (
        <div className='student-homepage-container' ref={pageRef} onScroll={handleScroll}>

            <div className={`student-bars ${isOnDashboard ? 'on-dashboard' : ''}`}>

                <div className='student-navbar-layout'>
                    <button name='coordinator-burger' aria-label='Menu' onClick={handleClick}>
                        <FontAwesomeIcon icon={faBars}/>
                    </button>

                    <button name='coordinator-homepage' onClick={handleClick}>Homepage</button>
                    <button name='coordinator-applicant-list' onClick={handleClick}>Applicant List</button>
                    <button name='coordinator-student-list' onClick={handleClick}>Student List</button>
                    <button name='coordinator-supervisor-list' onClick={handleClick}>Supervisor List</button>
                    <button name='coordinator-logout' onClick={handleClick}>Log out</button>
                </div>

                <div className={`student-sidebar ${isSidebarVisible ? 'open' : ''}`}>
                    <button name='coordinator-homepage-sidebar' onClick={handleClick}>Homepage</button>
                    <button name='coordinator-applicant-list-sidebar' onClick={handleClick}>Applicant List</button>
                    <button name='coordinator-student-list-sidebar' onClick={handleClick}>Student List</button>
                    <button name='coordinator-supervisor-list-sidebar' onClick={handleClick}>Supervisor List</button>
                    <button name='coordinator-logout-sidebar' onClick={handleClick}>Logout</button>
                </div>
            </div>

            <section className='student-welcome'>
                <div className='student-hero'>
                    <div className='student-hero-left'>
                        <video className='student-video' src='/welcome.mp4' autoPlay muted loop playsInline aria-hidden='true'></video>

                        <div className='student-hero-text'>
                            <h1>Welcome back,<br/>{userData?.firstName}</h1>
                            <p>{message}</p>
                            <button onClick={scrollToDashboard}>View overview</button>
                        </div>
                    </div>

                    <div className='student-hero-right'>
                        <div className='landing-card'>
                            <h2>Your students</h2>

                            <ol className='landing-steps coordinator-stages'>
                                {stages.map((stage, index) => {
                                    const isReview = index === 0;
                                    const state = stage.count === 0 ? 'next' : isReview ? 'current' : 'done';

                                    return (
                                        <li key={stage.title} className={`landing-step ${state}`}>
                                            <span className='landing-dot'>{state === 'done' && stage.count}</span>
                                            <div>
                                                <h3>{stage.title}</h3>
                                                <p>{stage.text}</p>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ol>
                        </div>
                    </div>
                </div>

                <div className='student-strip'>
                    <div className='student-strip-group'>
                        {chartItems.slice(0, 3).map((item) => (
                            <div key={item.label} className='student-strip-number'>
                                <strong>{item.value}</strong>
                                <span>{item.label}</span>
                            </div>
                        ))}
                    </div>

                    <div className='student-strip-group'>
                        <div className='student-strip-text'>
                            <span>Term</span>
                            <strong>{currentTerm}</strong>
                        </div>
                        <div className='student-strip-text'>
                            <span>Total students</span>
                            <strong>{totalStudents}</strong>
                        </div>
                        <div className='student-strip-text'>
                            <span>Pending approvals</span>
                            <strong>{totalPendingApproval}</strong>
                        </div>
                    </div>
                </div>
            </section>

            <section className='student-dashboard' ref={dashboardRef}>
                <div className='student-dashboard-top'>
                    <h2>Welcome back, {userData?.firstName}</h2>
                    <span className='student-term'>Term: {currentTerm}</span>
                </div>

                <div className='student-dashboard-grid'>
                    <div className='student-panel student-overview'>
                        <h3>Student Status Overview</h3>

                        <div className='student-chart-container'>
                            <Doughnut data={chartData} options={chartOptions}/>
                            <div className='student-chart-center'>
                                <strong>{totalStudents}</strong>
                                <span>students</span>
                            </div>
                        </div>

                        <ul className='student-legend'>
                            {chartItems.map((item) => (
                                <li key={item.label}>
                                    <i style={{ backgroundColor: hasData ? item.color : '#C9CDD3' }}></i>
                                    {item.label}: {item.value}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className='student-stats'>
                        <div className='student-panel'>
                            <h3>Total Students</h3>
                            <strong>{totalStudents}</strong>
                        </div>
                        <div className='student-panel'>
                            <h3>Active Students</h3>
                            <strong>{totalActive}</strong>
                        </div>
                        <div className='student-panel'>
                            <h3>Pending Approvals</h3>
                            <strong>{totalPendingApproval}</strong>
                        </div>
                        <div className='student-panel'>
                            <h3>Placed Students</h3>
                            <strong>{totalPlaced}</strong>
                        </div>
                    </div>

                    <div className='student-panel student-record'>
                        <h3>Co-op Summary</h3>

                        <dl>
                            <div><dt>Total students</dt><dd>{totalStudents}</dd></div>
                            <div><dt>Active students</dt><dd>{totalActive}</dd></div>
                            <div><dt>Pending approvals</dt><dd>{totalPendingApproval}</dd></div>
                            <div><dt>Seeking</dt><dd>{totalSeeking}</dd></div>
                            <div><dt>Interviewing</dt><dd>{totalInterviewing}</dd></div>
                            <div><dt>Placed</dt><dd>{totalPlaced}</dd></div>
                        </dl>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default CoordinatorHomepage;
