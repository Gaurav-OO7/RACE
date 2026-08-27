namespace RACE_AWARDS.DOTS
{
    public class UserRequest
    {
        public class CreateUserRequest
        {
            public string EmployeeNo { get; set; }
            public string EmployeeName { get; set; }
            public string Email { get; set; }
            public string MobileNo { get; set; }
            public string Password { get; set; }
            public string Role { get; set; }
            public string Department { get; set; }
            public string Designation { get; set; }
            public string EmployeeType { get; set; }
            public string Company { get; set; }
        }

        public class ApiResponse
        {
            public bool Success { get; set; }

            public string Message { get; set; }

            public object Data { get; set; }
        }

        public class LoginRequest
        {
            public string EmployeeNo { get; set; } = string.Empty;

            public string Password { get; set; } = string.Empty;
        }

        public class LoginResponse
        {
            public bool Success { get; set; }

            public string Message { get; set; } = string.Empty;

            public string? Token { get; set; }

            public UserInfo? User { get; set; }

            public List<PageRights> PageRights { get; set; } = new();
        }

        public class PageRights
        {
            public string PageName { get; set; } = string.Empty;

            public string PageUrl { get; set; } = string.Empty;
        }

        public class UserInfo
        {
            public decimal UserId { get; set; }

            public string EmployeeNo { get; set; }

            public string EmployeeName { get; set; }

            public string Role { get; set; }

            public string Department { get; set; }

            public string Designation { get; set; }
        }

        public class BetReviewRequest
        {
            public decimal NominationId { get; set; }

            public string ReviewStatus { get; set; } = string.Empty;
            // Reviewed
            // Need Correction
            // Rejected

            public string? ReviewRemarks { get; set; }

            public string ReviewedBy { get; set; } = string.Empty;
        }

        public class CboReviewRequest
        {
            public decimal NominationId { get; set; }

            public string ShortlistStatus { get; set; } = string.Empty;
            // Shortlisted
            // Not Shortlisted
            // Hold

            public string? ShortlistRemarks { get; set; }

            public string ShortlistedBy { get; set; } = string.Empty;
        }
    }
}

