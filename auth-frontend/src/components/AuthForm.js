import { useState } from "react";
import axios from "axios";

export default function AuthForm() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");

    const register = async () => {
        try {
            const res = await axios.post("http://localhost:8080/auth/register", {
                email,
                password,
                role: "STUDENT"
            });
            setMessage("Registered: " + res.data);
        } catch (err) {
            setMessage("Register Error: " + err.response?.data);
        }
    };

    const login = async () => {
        try {
            const res = await axios.post("http://localhost:8080/auth/login", {
                email,
                password
            });
            setMessage("Login success");
        } catch (err) {
            setMessage("Login failed");
        }
    };

    return (
        <div style={{ width: "300px", margin: "auto", marginTop: "50px" }}>
            <h2>Auth Form</h2>

            <input type="email" placeholder="Email" value={email}
                   onChange={(e) => setEmail(e.target.value)} />
            <br /><br />

            <input type="password" placeholder="Password" value={password}
                   onChange={(e) => setPassword(e.target.value)} />
            <br /><br />

            <button onClick={register}>Register</button>
            <button onClick={login} style={{ marginLeft: "10px" }}>Login</button>

            <p>{message}</p>
        </div>
    );
}
