import requests
import sys

BASE_URL = "http://localhost:8080"

def test_auth_flow():
    print("Testing Auth Flow...")
    
    # Session to keep verifying requests
    s = requests.Session()

    # 1. Register Student
    import time
    ts = int(time.time())
    email_stu = f"test_student_{ts}@example.com"
    pass_stu = "password123"
    print(f"\n[1] Registering Student: {email_stu}")
    res = requests.post(f"{BASE_URL}/auth/register", json={
        "email": email_stu,
        "password": pass_stu,
        "role": "STUDENT"
    })
    print(f"Status: {res.status_code}, Body: {res.text}")
    if res.status_code != 200:
        # It might be 400 if already exists, which is fine for repeated runs, but let's assume fresh for now or handle it.
        if "already registered" not in res.text:
             print("Failed to register student")
             return False

    # 2. Login Student
    print(f"\n[2] Logging in Student")
    res = requests.post(f"{BASE_URL}/auth/login", json={
        "email": email_stu,
        "password": pass_stu
    })
    print(f"Status: {res.status_code}")
    if res.status_code != 200:
        print("Login failed")
        return False
    
    data = res.json()
    token = data.get("token")
    if not token:
        print("No token received")
        return False
    print("Token received")

    # 3. Access Student Dashboard
    print(f"\n[3] Accessing Student Dashboard (Expected 200)")
    headers = {"Authorization": f"Bearer {token}"}
    res = requests.get(f"{BASE_URL}/student/dashboard", headers=headers)
    print(f"Status: {res.status_code}, Body: {res.text}")
    if res.status_code != 200:
        print("Failed to access student dashboard")
        return False

    # 4. Access Admin Dashboard (Expected 403)
    print(f"\n[4] Accessing Admin Dashboard (Expected 403)")
    res = requests.get(f"{BASE_URL}/admin/dashboard", headers=headers)
    print(f"Status: {res.status_code}")
    if res.status_code != 403:
        print(f"Security failure! Student accessed admin dashboard. Status: {res.status_code}")
        return False
    else:
        print("Access correctly denied.")

    # 5. Register Admin
    email_admin = f"test_admin_{ts}@example.com"
    pass_admin = "adminpass"
    print(f"\n[5] Registering Admin: {email_admin}")
    requests.post(f"{BASE_URL}/auth/register", json={
        "email": email_admin,
        "password": pass_admin,
        "role": "ADMIN"
    })
    
    # 6. Login Admin
    print(f"\n[6] Logging in Admin")
    res = requests.post(f"{BASE_URL}/auth/login", json={
        "email": email_admin,
        "password": pass_admin
    })
    token_admin = res.json().get("token")
    headers_admin = {"Authorization": f"Bearer {token_admin}"}

    # 7. Access Admin Dashboard (Expected 200)
    print(f"\n[7] Accessing Admin Dashboard (Expected 200)")
    res = requests.get(f"{BASE_URL}/admin/dashboard", headers=headers_admin)
    print(f"Status: {res.status_code}, Body: {res.text}")
    if res.status_code != 200:
        print("Failed to access admin dashboard")
        return False

    print("\nSUCCESS: All checks passed.")
    return True

if __name__ == "__main__":
    success = test_auth_flow()
    if not success:
        sys.exit(1)
