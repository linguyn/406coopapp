import './LandingPage.css'; 
import { Link, useNavigate } from 'react-router-dom';

const STEPS = [
    { title: 'Applied', text: 'Your form was received', state: 'done' },
    { title: 'Accepted', text: 'You are in the co-op program', state: 'done' },
    { title: 'Interviewing', text: 'Meeting with employers', state: 'current' },
    { title: 'Placed', text: 'Your work term begins', state: 'next' }
];

function LandingPage() {
    const navigate = useNavigate();

    const handleClick = () => {
        navigate('/student/register');
    }

    return (
        <div className='landing-page'>
            <video className='landing-video' src='/welcome.mp4' autoPlay muted loop playsInline aria-hidden='true'></video>

            <header className='landing-header'>
                <span className='landing-brand'>Co-op Portal</span>

                <nav className='landing-nav'>
                    <Link className='landing-signin' to='/login'>Sign in</Link>
                    <Link className='landing-create' to='/roles'>Create account</Link>
                </nav>
            </header>
            
            <main className='landing-main'>
                <section className='landing-left'>
                    <div className='landing-intro'>
                        <h1>Apply for<br/>co-op</h1>
                        <p>Send one application, then follow it from review to your first work term.</p>
                    </div>

                    <button onClick={handleClick}>Apply now</button>
                </section>
                
                <aside className='landing-panel'>
                    <div className='landing-card'>
                        <h2>Your application</h2>

                        <ol className='landing-steps'>
                            {STEPS.map((step) => (
                                <li key={step.title} className={`landing-step ${step.state}`}>
                                    <span className='landing-dot'>{step.state === 'done' && '✓'}</span>
                                    <div>
                                        <h3>{step.title}</h3>
                                        <p>{step.text}</p>
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </div>
                </aside>
            </main>
        </div>
    );
}; 

export default LandingPage; 