import '../userList/UserList.css';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import HomeIcon from '../../assets/whiteHome.svg';
import api from '../../services/api';

function SupervisorStudents() {
    const [students, setStudents] = useState([]);
    const [message, setMessage] = useState('Loading...');
    const navigate = useNavigate();

    useEffect(() => {
        const getStudents = async () => {
            try {
                const response = await api.get('/user/my-students');
                setStudents(response.data);
                setMessage('No students have been assigned to you yet');
            } catch (error) {
                console.error('Failed to get students:', error);
                setMessage('Could not load your students, please try again');
            }
        };
        getStudents();
    }, []);

    return (
        <div className='main-page'>
            <div className='main-box'>

                <div className='header'>
                    <h1 className='main-title'>MY STUDENTS</h1>
                    <div className='homepage' onClick={() => navigate('/supervisor')}>
                        <img src={HomeIcon} className='home-icon2' alt=''/>
                        <h3>Homepage</h3>
                    </div>
                </div>

                <hr/>

                <div className='data-table'>
                    <table>
                        <thead>
                            <tr>
                                <th className='table-header'>Name</th>
                                <th className='table-header'>Email</th>
                                <th className='table-header'>Student ID</th>
                                <th className='table-header'>Program</th>
                                <th className='table-header'>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {students.length === 0 && (
                                <tr className='table-row'><td className='table-cell' colSpan={5}>{message}</td></tr>
                            )}
                            {students.map((student) => (
                                <tr key={student.id} className='table-row'>
                                    <td className='table-cell'>{student.fullName}</td>
                                    <td className='table-cell'>{student.email}</td>
                                    <td className='table-cell'>{student.studentId}</td>
                                    <td className='table-cell'>{student.academics?.program ?? 'N/A'}</td>
                                    <td className='table-cell'>{student.status ?? 'N/A'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

            </div>
        </div>
    );
}

export default SupervisorStudents;
