package com.skillforge.authbackend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class DashboardController {

    @GetMapping("/student/dashboard")
    public String studentDashboard() {
        return "Student Dashboard: Learning content here";
    }

    @GetMapping("/instructor/dashboard")
    public String instructorDashboard() {
        return "Instructor Dashboard: Upload courses here";
    }

    @GetMapping("/admin/dashboard")
    public String adminDashboard() {
        return "Admin Dashboard: Manage users and courses";
    }
}
