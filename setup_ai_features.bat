@echo off
echo ========================================
echo SkillForge AI Features Setup
echo ========================================
echo.

echo Step 1: Checking Java version...
java -version
if errorlevel 1 (
    echo ERROR: Java is not installed or not in PATH
    echo Please install Java 17 or higher
    pause
    exit /b 1
)
echo.

echo Step 2: Checking Maven...
mvn -version
if errorlevel 1 (
    echo ERROR: Maven is not installed or not in PATH
    echo Please install Maven
    pause
    exit /b 1
)
echo.

echo Step 3: Checking Node.js...
node --version
if errorlevel 1 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js 16 or higher
    pause
    exit /b 1
)
echo.

echo Step 4: Installing backend dependencies...
cd auth-backend
echo Running: mvn clean install
mvn clean install -DskipTests
if errorlevel 1 (
    echo ERROR: Maven build failed
    pause
    exit /b 1
)
cd ..
echo Backend dependencies installed successfully!
echo.

echo Step 5: Installing frontend dependencies...
cd auth-frontend
echo Running: npm install
call npm install
if errorlevel 1 (
    echo ERROR: npm install failed
    pause
    exit /b 1
)
cd ..
echo Frontend dependencies installed successfully!
echo.

echo ========================================
echo Setup completed successfully!
echo ========================================
echo.
echo IMPORTANT: Before running the application:
echo 1. Update application.properties with your Gemini API key
echo 2. Configure MySQL database connection
echo 3. Start MySQL server
echo.
echo To run the application:
echo   Backend:  start_backend.bat
echo   Frontend: start_frontend.bat
echo.
echo For detailed instructions, see AI_FEATURES_README.md
echo ========================================
pause
