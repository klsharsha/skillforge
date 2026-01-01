$ErrorActionPreference = "Stop"

# 1. Register as Instructor
echo "Registering..."
try {
    $regResponse = Invoke-RestMethod -Uri "http://localhost:8080/auth/register" -Method Post -ContentType "application/json" -Body '{
        "email": "testsender@example.com",
        "password": "password123",
        "role": "INSTRUCTOR"
    }'
    echo "Registered: $regResponse"
} catch {
    echo "Registration failed (might already exist): $_"
}

# 2. Login
echo "Logging in..."
try {
    $loginResponse = Invoke-RestMethod -Uri "http://localhost:8080/auth/login" -Method Post -ContentType "application/json" -Body '{
        "email": "testsender@example.com",
        "password": "password123"
    }'
    $token = $loginResponse.token
    echo "Logged in. Token: $token"
} catch {
    echo "Login failed: $_"
    exit 1
}

# 3. Create Course
echo "Creating Course..."
try {
    $courseData = @{
        title = "Test Course"
        description = "Test Description"
        difficultyLevel = "Beginner"
        instructorEmail = "testsender@example.com"
    } | ConvertTo-Json

    $boundary = [System.Guid]::NewGuid().ToString()
    $LF = "`r`n"
    
    # Construct Multipart body manually since Invoke-RestMethod -Form is valid in newer PS but let's be safe
    # Actually, let's keep it simple first: invoke-restmethod with form if available or just json if parsing allows
    # The controller takes @RequestParam("course") String courseJson and @RequestParam("file") MultipartFile file
    
    # PowerShell 5.1 (default on Windows) doesn't support multipart easily.
    # Let's try curl.exe if available, or just assume the user has a modern PS or use Curl.
    
    curl.exe -v -X POST "http://localhost:8080/courses" `
    -H "Authorization: Bearer $token" `
    -F "course=$courseData"
    
    # Note: excluding file for now to test basic creation if allowed nullable
} catch {
    echo "Course creation failed: $_"
}
