import './Roles.css';
import { Link, useNavigate } from 'react-router-dom';

function Roles () {
    const navigate = useNavigate();

    return (
        <div className='roles-page'>
            <header className='roles-header'>
                <Link className='roles-brand' to='/'>Co-op Portal</Link>

                <p className='roles-signin'>
                    Have an account? <Link to='/login'>Sign in</Link>
                </p>
            </header>

            <main className='roles-main'>
                <h1>Welcome to co-op</h1>

                <div className='roles-cards'>
                    <section className='roles-card roles-student'>
                        <svg className='roles-icon' viewBox='0 0 170 170' aria-hidden='true'>
                            <path d='M85 30 160 66 85 102 10 66Z' fill='#ffffff'/>
                            <path d='M42 88v30c0 12 86 12 86 0V88l-43 21z' fill='#9dbbe9'/>
                            <path d='M150 70v44' stroke='#F2B632' strokeWidth='6' strokeLinecap='round'/>
                            <circle cx='150' cy='120' r='8' fill='#F2B632'/>
                        </svg>

                        <h2>I am a student</h2>
                        <p>Apply for co-op, track your status and write your reflection.</p>
                        <button type='button' onClick={() => navigate('/student/register')}>Apply now</button>
                    </section>

                    <section className='roles-card roles-supervisor'>
                        <svg className='roles-icon' viewBox='0 0 170 170' aria-hidden='true'>
                            <path d='M60 52V38a8 8 0 0 1 8-8h34a8 8 0 0 1 8 8v14' fill='none' stroke='#0C49A6' strokeWidth='9'/>
                            <rect x='18' y='52' width='134' height='88' rx='12' fill='#0C49A6'/>
                            <path d='M18 88h134' stroke='#ffffff' strokeWidth='5'/>
                            <rect x='74' y='78' width='22' height='20' rx='4' fill='#F2B632'/>
                        </svg>

                        <h2>I am a supervisor</h2>
                        <p>See your students and send their progress forms.</p>
                        <button type='button' onClick={() => navigate('/supervisor/register')}>Create account</button>
                    </section>
                </div>
            </main>
        </div>
    );
};

export default Roles;
