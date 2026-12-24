import './CoopReflection.css';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StudentNavbar from '../../components/student-navbar/StudentNavbar';
import { reflectionSubmit, updateReflection, getID } from '../../services/formServices';
import { useAuth } from '../../context/authContext';

const RATINGS = ['1', '2', '3', '4', '5'];

function CoopReflection() {
    const { userData } = useAuth();
    const navigate = useNavigate();
    const [company, setCompany] = useState('');
    const [supervisor, setSupervisor] = useState('');
    const [jobTitle, setJobTitle] = useState('');
    const [termDuration, setTermDuration] = useState('');
    const [schoolEmail, setSchoolEmail] = useState(userData?.email || '');
    const [skills, setSkills] = useState('');
    const [challenges, setChallenges] = useState('');
    const [rating, setRating] = useState('');
    const [explanation, setExplanation] = useState('');
    const [pageError, setPageError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setPageError('');

        const reflection = {
            company,
            supervisor,
            jobTitle,
            termDuration,
            skills,
            challenges,
            supported: `${rating}/5 - ${explanation}`,
            schoolEmail
        };

        try {
            const res = await getID(userData.email);
            const id = res.data?.reflections?.[0]?._id;

            if (id) {
                await updateReflection(id, reflection);
            } else {
                await reflectionSubmit(reflection);
            }

            navigate('/student');
        } catch (error) {
            const msg = error.response?.data?.message || error.message || 'Something went wrong';
            console.error(msg);
            setPageError(msg);
        }
    };

    return (
        <div className='student-homepage-container reflection-page'>
            <StudentNavbar active='Co-op Reflection'/>

            <header className='reflection-header'>
                <h1>Co-op Reflection</h1>
                <p>Look back on your work term and what you learned.</p>
            </header>

            <form className='reflection-form' onSubmit={handleSubmit}>
                <section className='reflection-card'>
                    <h2>Your work term</h2>

                    <label className='reflection-field'>
                        Employer/Company Name
                        <input type='text' value={company} onChange={(e) => setCompany(e.target.value)} placeholder='Google' required/>
                    </label>

                    <label className='reflection-field'>
                        Supervisor Name
                        <input type='text' value={supervisor} onChange={(e) => setSupervisor(e.target.value)} placeholder='Jane Doe' required/>
                    </label>

                    <label className='reflection-field'>
                        Job Title
                        <input type='text' value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder='Software Engineer' required/>
                    </label>

                    <label className='reflection-field'>
                        Work Term Duration
                        <input type='text' value={termDuration} onChange={(e) => setTermDuration(e.target.value)} placeholder='4 months' required/>
                    </label>

                    <label className='reflection-field'>
                        Student Email
                        <input type='email' value={schoolEmail} onChange={(e) => setSchoolEmail(e.target.value)} placeholder='john.smith@example.com' required/>
                    </label>
                </section>

                <section className='reflection-card reflection-answers'>
                    <h2>Your reflection</h2>

                    <label className='reflection-field reflection-grow'>
                        What is a technical skill you’ve learned and how have you implemented it in your role?
                        <textarea value={skills} onChange={(e) => setSkills(e.target.value)} placeholder='Your response...' required/>
                    </label>

                    <label className='reflection-field reflection-grow'>
                        Describe a challenge you encountered and how you resolved it on your work term.
                        <textarea value={challenges} onChange={(e) => setChallenges(e.target.value)} placeholder='Your response...' required/>
                    </label>

                    <div className='reflection-support'>
                        <fieldset className='reflection-rating'>
                            <legend>How well supported did you feel by your supervisor?</legend>

                            <div className='reflection-rating-options'>
                                {RATINGS.map((value) => (
                                    <label key={value}>
                                        <input
                                            type='radio'
                                            name='rating'
                                            value={value}
                                            checked={rating === value}
                                            onChange={(e) => setRating(e.target.value)}
                                            required
                                        />
                                        <span>{value}</span>
                                    </label>
                                ))}
                            </div>

                            <div className='reflection-rating-ends'>
                                <span>Not supported</span>
                                <span>Very well supported</span>
                            </div>
                        </fieldset>

                        <label className='reflection-field'>
                            Explain why
                            <textarea value={explanation} onChange={(e) => setExplanation(e.target.value)} placeholder='Your response...' required/>
                        </label>
                    </div>

                    <div className='reflection-actions'>
                        {pageError && <p className='reflection-error' role='alert'>{pageError}</p>}
                        <button type='submit'>Submit reflection</button>
                    </div>
                </section>
            </form>
        </div>
    );
}

export default CoopReflection;
