import {useState} from "react";
import axios from "axios";

function ForgotPassword() {
    const [step, setStep] = useState(1);
    const [email, setEmail] = useState("");
    const [code, setCode] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [error, setError] = useState("");
    
    const API = 'http://127.0.0.1:8000/'

    const sendCode = async (e) => {
        e.preventDefault();

        try {
            const res = await axios.post(`${API}api/password-reset/`, { email });
            setError("");
            setStep(2);
        } catch (err) {
            setError("Failed to send reset code.");
        }
    }

    const verifyCode = async (e) => {
        e.preventDefault();

        try{
            const res = await axios.post(`${API}api/password-reset/verify/`, { email, code });
            setError("");
            setStep(3);
        } catch (err) {
            setError("Invalid reset code.");
        }
    }


    const changePassword = async (e) => {
        e.preventDefault();

        try {
            const res = await axios.post(`${API}api/password-reset/change/`, { email, code, new_password: newPassword });
            setError("");
            setStep(4);
        } catch (err) {
            setError("Failed to change password.");
        }
    }

    return ( 
        <div>
            <h2>Forgot Password</h2>
            {step === 1 && (
                <form onSubmit={sendCode}>
                    <input 
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        />
                        
                    <button type="submit">Send Reset Code</button>
                    {error && <p>{error}</p>}
                </form>
            )}
            {step === 2 && (
                <form onSubmit={verifyCode}>
                    <input
                        type="text"
                        placeholder="Enter reset code"
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                    />
                    <button type="submit">Verify Code</button>
                    {error && <p>{error}</p>}
                </form>
            )}
            {step === 3 && (
                <form onSubmit={changePassword}>
                    <input
                        type="password"
                        placeholder="Enter new password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                    />
                    <button type="submit">Change Password</button>
                    {error && <p>{error}</p>}
                </form>
            )}
            {step === 4 && (
                <div>
                    <p>Password changed successfully!</p>
                </div>
            )}
        </div>
    );
}

export default ForgotPassword;