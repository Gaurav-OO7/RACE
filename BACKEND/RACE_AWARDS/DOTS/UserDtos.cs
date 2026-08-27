using System.ComponentModel.DataAnnotations;

namespace RACE_AWARDS.DOTS
{
    public class UserDtos
    {
        public class UserRequest
        {
        public int UserId { get; set; }

        [Required(ErrorMessage = "Employee No is required.")]
        public string EmployeeNo { get; set; } = string.Empty;

        [Required(ErrorMessage = "Employee Name is required.")]
        public string EmployeeName { get; set; } = string.Empty;

        [Required(ErrorMessage = "Email is required.")]
        [EmailAddress(ErrorMessage = "Invalid email format.")]
        public string Email { get; set; } = string.Empty;

        public string? MobileNo { get; set; }

        public string? Password { get; set; }

        [Required(ErrorMessage = "Role is required.")]
        public string Role { get; set; } = string.Empty;

        public string? Department { get; set; }
        public string? Designation { get; set; }
        public string? Company { get; set; }
        public string? EmployeeType { get; set; }
        public string? ProfileImage { get; set; }
        public string CreatedBy { get; set; } = "SYSTEM";

        public List<int> PageIds { get; set; } = new List<int>();
        public List<int> DepartmentIds { get; set; } = new List<int>();
    }

    public class UserResponse
    {
        public int UserId { get; set; }
        public string EmployeeNo { get; set; } = string.Empty;
        public string EmployeeName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? MobileNo { get; set; }
        public string Role { get; set; } = string.Empty;
        public string? Department { get; set; }
        public string? Designation { get; set; }
        public string? EmployeeType { get; set; }
        public string? Company { get; set; }
        public string? ProfileImage { get; set; }
        public DateTime? LastLogin { get; set; }
        public int LoginAttempt { get; set; }
        public string IsLocked { get; set; } = "N";
        public string IsActive { get; set; } = "Y";
        public string? CreatedBy { get; set; }
        public DateTime? CreatedDate { get; set; }

        public List<int> PageIds { get; set; } = new List<int>();
        public List<int> DepartmentIds { get; set; } = new List<int>();
    }

    public class ResetPasswordRequest
    {
        [Required(ErrorMessage = "User ID is required.")]
        public int UserId { get; set; }

        [Required(ErrorMessage = "New password is required.")]
        [MinLength(6, ErrorMessage = "Password must be at least 6 characters long.")]
        public string Password { get; set; } = string.Empty;
    }

    public class ChangeStatusRequest
    {
        [Required(ErrorMessage = "User ID is required.")]
        public int UserId { get; set; }

        [Required(ErrorMessage = "IsActive status is required.")]
        [RegularExpression("^[YN]$", ErrorMessage = "IsActive must be 'Y' or 'N'.")]
        public string IsActive { get; set; } = "Y";

        public string UpdatedBy { get; set; } = "SYSTEM";
    }

    public class DropdownResponse
    {
        public int Id { get; set; }
        public string DropdownType { get; set; } = string.Empty;
        public string Value { get; set; } = string.Empty;
        public string DisplayText { get; set; } = string.Empty;
        public string? ParentValue { get; set; }
        public int SortOrder { get; set; }
    }
}
}
