import './StudentForm.css';
import './CoopApplication.css';
import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import StudentNavbar from '../../components/student-navbar/StudentNavbar';
import { applicationSubmit, updateApplication, getID } from '../../services/formServices';
import { useAuth } from '../../context/authContext';

const MAX_WORDS = 150;

const ELIGIBILITY = [
    { label: 'Yes', value: true },
    { label: 'No', value: false }
];

const NEXT_STEPS = [
    { title: 'Send your application', text: 'Fill in this form' },
    { title: 'Coordinator review', text: 'Your status page shows the result' },
    { title: 'Interviews', text: 'Meet with employers' },
    { title: 'Placement', text: 'Your work term begins' }
];

function CoopApplication() {
    const { userData, setUserData } = useAuth();
    const navigate = useNavigate();
    const [firstName, setFirstName] = useState(userData?.firstName || '');
    const [lastName, setLastName] = useState(userData?.lastName || '');
    const [schoolEmail, setSchoolEmail] = useState(userData?.email || '');
    const [studentId, setStudentId] = useState(userData?.studentId || '');
    const [eligibility, setEligibility] = useState(null);
    const [reason, setReason] = useState('');
    const [portfolioLink, setPortfolioLink] = useState('');
    const [file, setFile] = useState(null);
    const [pageError, setPageError] = useState('');

    const wordCount = reason.trim() ? reason.trim().split(/\s+/).length : 0;
    const isTooLong = wordCount > MAX_WORDS;

    const handleFileChange = (e) => {
        setFile(e.target.files[0] || null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setPageError('');

        if (isTooLong) {
            setPageError(`Please keep your answer to ${MAX_WORDS} words or less`);
            return;
        }

        const application = {
            firstName,
            lastName,
            schoolEmail,
            studentId,
            eligibility,
            reasonToApply: reason,
            portfolioLink
        };

        try {
            const res = await getID(userData.email);
            const id = res.data?.applications?.[0]?._id;

            if (id) {
                await updateApplication(id, application);
            } else {
                await applicationSubmit(application);
                setUserData({ ...userData, status: 'applied' });
            }

            navigate('/applicant/thank-you-page');
        } catch (error) {
            const msg = error.response?.data?.message || error.message || 'Something went wrong';
            console.error(msg);
            setPageError(msg);
        }
    };

    if (userData?.isApplicant === false) return <Navigate to='/student' replace/>;

    return (
        <div className='student-homepage-container student-form-page'>
            <StudentNavbar active='Apply to Co-op'/>

            <div className='application-layout'>
                <form className='form-card' onSubmit={handleSubmit}>
                    <h1>Apply to Co-op</h1>

                    <div className='application-row'>
                        <label className='form-field'>
                            First Name
                            <input type='text' value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder='John' required/>
                        </label>

                        <label className='form-field'>
                            Last Name
                            <input type='text' value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder='Smith' required/>
                        </label>

                        <label className='form-field'>
                            Student Email
                            <input type='email' value={schoolEmail} onChange={(e) => setSchoolEmail(e.target.value)} placeholder='john.smith@example.com' required/>
                        </label>

                        <label className='form-field'>
                            Student ID
                            <input type='text' value={studentId} onChange={(e) => setStudentId(e.target.value)} placeholder='123456789' required/>
                        </label>
                    </div>

                    <div className='application-reason'>
                        <label className='form-field form-grow'>
                            Why do you want to join the co-op program?
                            <textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder='Your response...' required/>
                        </label>
                        <p className={isTooLong ? 'too-long' : ''}>{wordCount} / {MAX_WORDS} words</p>
                    </div>

                    <div className='application-row application-row-last'>
                        <fieldset className='form-choice'>
                            <legend>Are you eligible to work in Canada?</legend>

                            <div className='form-options'>
                                {ELIGIBILITY.map((option) => (
                                    <label key={option.label}>
                                        <input
                                            type='radio'
                                            name='eligibility'
                                            checked={eligibility === option.value}
                                            onChange={() => setEligibility(option.value)}
                                            required
                                        />
                                        <span>{option.label}</span>
                                    </label>
                                ))}
                            </div>
                        </fieldset>

                        <label className='form-field'>
                            GitHub/Portfolio Link (optional)
                            <input type='text' value={portfolioLink} onChange={(e) => setPortfolioLink(e.target.value)} placeholder='https://github.com/username'/>
                        </label>
                    </div>

                    <label className='form-field'>
                        Resume
                        <span className='application-file'>
                            <input type='file' accept='.pdf,.doc,.docx' onChange={handleFileChange} required/>
                            <span className='application-file-button'>Choose file</span>
                            <span className='application-file-name'>{file ? file.name : 'PDF, DOC or DOCX'}</span>
                        </span>
                    </label>

                    <div className='form-actions'>
                        {pageError && <p className='form-error' role='alert'>{pageError}</p>}
                        <button type='submit'>Submit application</button>
                    </div>
                </form>

                <aside className='application-steps'>
                    <h2>What happens next</h2>

                    <ol>
                        {NEXT_STEPS.map((step, index) => (
                            <li key={step.title}>
                                <span className='application-step-number'>{index + 1}</span>
                                <div>
                                    <h3>{step.title}</h3>
                                    <p>{step.text}</p>
                                </div>
                            </li>
                        ))}
                    </ol>
                </aside>
            </div>
        </div>
    );
}

export default CoopApplication;
