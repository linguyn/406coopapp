import '../landingPage/LandingPage.css';
import './StudentHomepage.css';
import { useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBars } from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/authContext'; 
import { Chart as ChartJS, ArcElement, Tooltip } from 'chart.js'; 
import { Doughnut } from 'react-chartjs-2';
import { logOut } from '../../services/authService';

ChartJS.register(ArcElement, Tooltip);

const STEPS = [
    { title: 'Applied', text: 'Send your application', doneText: 'Your form was received' },
    { title: 'Accepted', text: 'Your coordinator reviews it', doneText: 'You are in the program' },
    { title: 'Interviewing', text: 'Meeting with employers', doneText: 'You met with employers' },
    { title: 'Placed', text: 'Your work term begins', doneText: 'You have a placement' }
];

const STEPS_DONE = { applied: 1, rejected: 1, accepted: 2, searching: 2, interviewing: 2, placed: 4 };

const MESSAGES = {
    applied: 'Your application is under review. Your coordinator will update your status.',
    accepted: 'You are in the co-op program. Interviews with employers come next.',
    searching: 'You are in the co-op program. Interviews with employers come next.',
    interviewing: 'You are interviewing with employers. Your coordinator updates this page after each step.',
    placed: 'You have a placement. Write your Co-op Reflection when your work term ends.',
    rejected: 'Your application was not accepted. Open Status for details.'
};

const NO_STATUS_MESSAGE = 'You have not applied yet. Choose Apply to Co-op to send your form.';

function StudentHomepage() {
    const [isPinned, setIsPinned] = useState(false);
    const [isOnDashboard, setIsOnDashboard] = useState(false);
    const pageRef = useRef(null);
    const dashboardRef = useRef(null);
    const navigate = useNavigate();
    const { userData, setUserData } = useAuth();
    const { currentTerm } = useAuth(); 
    const isSidebarVisible = isPinned;

    //homepage student info
    const activity = userData?.termActivity;
    const applications = activity?.applications || 0;
    const applied = applications
    const shortlisted = activity?.shortlisted || 0;
    const interviewed = activity?.interviewed || 0;
    const interviews = interviewed;
    const workTerms = activity?.workTerms || 0;
    const startTerm = activity?.startTerm;
    const newPostings = userData?.newPostings || 0;
    const createdAt = userData?.createdAt?.slice(0, 10);
    const coordinators = userData?.support?.coordinators;
    const facultyAdvisor = userData?.support?.facultyAdvisor;
    const status = userData?.status;
    const isAccepted = userData?.isApplicant === false; 

    const stepsDone = STEPS_DONE[status] || 0;
    const message = MESSAGES[status] || NO_STATUS_MESSAGE;

    const chartItems = [
        { label: 'Applied', value: applied, color: '#4790FF' },
        { label: 'Shortlisted', value: shortlisted, color: '#0C49A6' },
        { label: 'Interviewed', value: interviewed, color: '#F2B632' }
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

        if (option === 'student-burger') {
            setIsPinned(prev => !prev);
            return;
        }

        if (option === 'student-homepage' || option === 'student-homepage-sidebar') {
            setIsPinned(false);
            pageRef.current.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }

        if (option === 'student-apply' || option === 'student-apply-sidebar') {
            navigate('/student/apply');
            return;
        }

        if (option === 'student-reflection' || option === 'student-reflection-sidebar') {
            navigate('/student/reflection');
            return;
        }

        if (option === 'student-status' || option === 'student-status-sidebar') {
            if (!status) navigate('/student/apply'); 
            else if (status === 'applied') navigate('/applicant/application-status/under-review');
            else if (status === 'rejected') navigate('/applicant/application-status/rejected');
            else navigate('/applicant/application-status/accepted');
            return;
        }

        if (option === 'student-logout' || option === 'student-logout-sidebar') {
            const response = await logOut(); 
            if (response.status == 200 || response) {
                setUserData(null);
                navigate('/login');
                console.log('Log out successful')
            }
            return;
        }
    };

    return (
        <div className='student-homepage-container' ref={pageRef} onScroll={handleScroll}>

            <div className={`student-bars ${isOnDashboard ? 'on-dashboard' : ''}`}>

                <div className='student-navbar-layout'>
                    <button name='student-burger' aria-label='Menu' onClick={handleClick}>
                        <FontAwesomeIcon icon={faBars}/>
                    </button>

                    <button name='student-homepage' onClick={handleClick}>Homepage</button>
                    {!isAccepted && 
                        (<button name='student-apply' onClick={handleClick}>Apply to Co-op</button>)
                    }
                    <button name='student-reflection' onClick={handleClick}>Co-op Reflection</button>
                    <button name='student-status' onClick={handleClick}>Status</button>
                    <button name='student-logout' onClick={handleClick}>Log out</button>
                </div>

                <div className={`student-sidebar ${isSidebarVisible ? 'open' : ''}`}>
                    <button name='student-homepage-sidebar' onClick={handleClick}>Homepage</button>
                    {!isAccepted && 
                        <button name='student-apply-sidebar' onClick={handleClick}>Apply to Co-op</button>
                    }
                    <button name='student-reflection-sidebar' onClick={handleClick}>Co-op Reflection</button>
                    <button name='student-status-sidebar' onClick={handleClick}>Status</button>
                    <button name='student-logout-sidebar' onClick={handleClick}>Logout</button>
                </div>
            </div>

            <section className='student-welcome'>
                <div className='student-hero'>
                    <div className='student-hero-left'>
                        <video className='student-video' src='/welcome.mp4' autoPlay muted loop playsInline aria-hidden='true'></video>

                        <div className='student-hero-text'>
                            <h1>Welcome back,<br/>{userData?.firstName}</h1>
                            <p>{message}</p>
                            <button onClick={scrollToDashboard}>View status</button>
                        </div>
                    </div>

                    <div className='student-hero-right'>
                        <div className='landing-card'>
                            <h2>Your application</h2>

                            <ol className='landing-steps'>
                                {STEPS.map((step, index) => {
                                    const isDone = index < stepsDone;
                                    const isCurrent = index === stepsDone;
                                    const isRejected = isCurrent && status === 'rejected';
                                    const state = isDone ? 'done' : isRejected ? 'rejected' : isCurrent ? 'current' : 'next';

                                    return (
                                        <li key={step.title} className={`landing-step ${state}`}>
                                            <span className='landing-dot'>{isDone && '✓'}{isRejected && '✕'}</span>
                                            <div>
                                                <h3>{isRejected ? 'Not accepted' : step.title}</h3>
                                                <p>{isRejected ? 'Your application was reviewed' : isDone ? step.doneText : step.text}</p>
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
                        {chartItems.map((item) => (
                            <div key={item.label} className='student-strip-number'>
                                <strong>{item.value}</strong>
                                <span>{item.label}</span>
                            </div>
                        ))}
                    </div>

                    <div className='student-strip-group'>
                        <div className='student-strip-text'>
                            <span>Start term</span>
                            <strong>{startTerm || 'Not set yet'}</strong>
                        </div>
                        <div className='student-strip-text'>
                            <span>Coordinator</span>
                            <strong>{coordinators || 'Not assigned yet'}</strong>
                        </div>
                        <div className='student-strip-text'>
                            <span>Faculty advisor</span>
                            <strong>{facultyAdvisor || 'Not assigned yet'}</strong>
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
                        <h3>Application Overview</h3>

                        <div className='student-chart-container'>
                            <Doughnut data={chartData} options={chartOptions}/>
                            <div className='student-chart-center'>
                                <strong>{applications}</strong>
                                <span>applications</span>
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
                            <h3>Applications</h3>
                            <strong>{applications}</strong>
                        </div>
                        <div className='student-panel'>
                            <h3>Interviews</h3>
                            <strong>{interviews}</strong>
                        </div>
                        <div className='student-panel'>
                            <h3>New Postings</h3>
                            <strong>{newPostings}</strong>
                        </div>
                        <div className='student-panel'>
                            <h3>Work Terms</h3>
                            <strong>{workTerms}</strong>
                        </div>
                    </div>

                    <div className='student-panel student-record'>
                        <h3>Co-op Record</h3>

                        <dl>
                            <div><dt>Start term</dt><dd>{startTerm || 'Not set yet'}</dd></div>
                            <div><dt>Work terms</dt><dd>{workTerms}</dd></div>
                            <div><dt>Coordinator</dt><dd>{coordinators || 'Not assigned yet'}</dd></div>
                            <div><dt>Faculty advisor</dt><dd>{facultyAdvisor || 'Not assigned yet'}</dd></div>
                            <div><dt>Member since</dt><dd>{createdAt}</dd></div>
                        </dl>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default StudentHomepage;
