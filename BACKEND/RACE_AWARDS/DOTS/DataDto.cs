namespace RACE_AWARDS.DOTS
{
    public class DataDto
    {
        public class AwardNominationRequest
        {
            // Required
            public string Category { get; set; } = string.Empty;
            public string EmployeeNo { get; set; } = string.Empty;
            public string EmployeeName { get; set; } = string.Empty;

            // Optional
            public string? Designation { get; set; }
            public string? Department { get; set; }
            public string? Email { get; set; }
            public string? ContactNo { get; set; }
            public string? UserId { get; set; }
            public string? FY { get; set; }
            public string? Quarter { get; set; }

            // Star / Sheroes
            public string? Initiative { get; set; }
            public string? ImpactArea { get; set; }
            public DateTime? StartDate { get; set; }
            public DateTime? CompletionDate { get; set; }
            public string? ProblemDescription { get; set; }
            public string? SolutionImplemented { get; set; }
            public decimal? CostIncurred { get; set; }
            public string? TangibleBenefits { get; set; }
            public string? SUPPORTINGATTACHMENTUSER { get; set; }


            // People Excellence
            public string? MentoringObjectives { get; set; }
            public string? IntellectualSupport { get; set; }
            public string? MenteeFeedback { get; set; }

            // ACE
            public string? UId { get; set; }
            public string? VendorName { get; set; }
            public string? OutstandingDeliverables { get; set; }
            public string? DepartmentImpact { get; set; }

            // Dream Team
            public string? TeamName { get; set; }
            public string? ProjectTitle { get; set; }
            public string? ProjectDescription { get; set; }
            public decimal? ProjectCost { get; set; }

            public List<TeamMemberRequest> TeamMembers { get; set; } = new();

            // Common
            public string? NominatedByEmpNo { get; set; }
            public string? NominatedByName { get; set; }
            public string? NominatedByDesignation { get; set; }

            public string? ApprovedByEmpNo { get; set; }
            public string? ApprovedByName { get; set; }
            public string? ApprovedByDesignation { get; set; }

            public string? HodRemarks { get; set; }
            public string? SUPPORTINGATTACHMENTHOD { get; set; }

            public string? CreatedBy { get; set; }
        }


        public class TeamMemberRequest
        {
            public string EmployeeNo { get; set; }
            public string EmployeeName { get; set; }
            public string Designation { get; set; }
            public string Department { get; set; }
            public string Email { get; set; }
            public string ContactNo { get; set; }
        }

        public class AwardNominationResponse
        {
            public decimal NominationId { get; set; }
            public string? NominationNo { get; set; }

            public string? Category { get; set; }

            public string? EmployeeNo { get; set; }
            public string? EmployeeName { get; set; }
            public string? Designation { get; set; }
            public string? Department { get; set; }
            public string? Email { get; set; }
            public string? ContactNo { get; set; }
            public string? UserId { get; set; }

            public string? FY { get; set; }
            public string? Quarter { get; set; }
            public string? Status { get; set; }

            public DateTime? CreatedDate { get; set; }
            public DateTime? SubmittedDate { get; set; }

            // Star / Sheroes
            public string? Initiative { get; set; }
            public string? ImpactArea { get; set; }
            public DateTime? StartDate { get; set; }
            public DateTime? CompletionDate { get; set; }
            public string? ProblemDescription { get; set; }
            public string? SolutionImplemented { get; set; }
            public decimal? CostIncurred { get; set; }
            public string? TangibleBenefits { get; set; }

            // People Excellence
            public string? MentoringObjectives { get; set; }
            public string? IntellectualSupport { get; set; }
            public string? MenteeFeedback { get; set; }

            // ACE
            public string? UId { get; set; }
            public string? VendorName { get; set; }
            public string? OutstandingDeliverables { get; set; }
            public string? DepartmentImpact { get; set; }

            // Dream Team
            public string? TeamName { get; set; }
            public string? ProjectTitle { get; set; }
            public string? ProjectDescription { get; set; }
            public decimal? ProjectCost { get; set; }

            public List<TeamMemberResponse> TeamMembers { get; set; } = new();


            // Nomination
            public string? NominatedByEmpNo { get; set; }
            public string? NominatedByName { get; set; }
            public string? NominatedByDesignation { get; set; }

            // Approval
            public string? ApprovedByEmpNo { get; set; }
            public string? ApprovedByName { get; set; }
            public string? ApprovedByDesignation { get; set; }
            public string? HodRemarks { get; set; }

            // BET Review
            public string? ReviewedBy { get; set; }
            public DateTime? ReviewDate { get; set; }
            public string? ReviewRemarks { get; set; }

            // CBO Shortlisting
            public string? ShortlistedBy { get; set; }
            public DateTime? ShortlistedDate { get; set; }
            public string? ShortlistRemarks { get; set; }

            // Attachment
            public string? FileName { get; set; }
            public string? FilePath { get; set; }
            public decimal? FileSize { get; set; }
            public string? FileType { get; set; }

            // Audit
            public string? CreatedBy { get; set; }
            public string? UpdatedBy { get; set; }
            public DateTime? UpdatedDate { get; set; }

            public string? IsActive { get; set; }

            // Attachment URLs
            public string? SupportingAttachmentUser { get; set; }
            public string? SupportingAttachmentHod { get; set; }
        }
        public class Result
        {
            public bool Success { get; set; }

            public string Message { get; set; } = string.Empty;

            public object? Data { get; set; }

            // Static factory method for Success
            public static Result Ok(string message = "Success", object? data = null)
            {
                return new Result
                {
                    Success = true,
                    Message = message,
                    Data = data
                };
            }

            // Static factory method for Failure
            public static Result Fail(string message = "Error", object? data = null)
            {
                return new Result
                {
                    Success = false,
                    Message = message,
                    Data = data
                };
            }
        }
        public class TokenApiResp
        {
            public string? key { get; set; }
            public string? result { get; set; }
            public bool IsSuccess { get; set; }
            public string? message { get; set; }
        }

        public class DropdownModel
        {
            public int Id { get; set; }

            public string? Value { get; set; }

            public string? Text { get; set; }

            public string? ParentValue { get; set; }

            public int SortOrder { get; set; }
        }

        public class TeamMemberResponse
        {
            public decimal TeamMemberId { get; set; }

            public decimal NominationId { get; set; }

            public string? EmployeeNo { get; set; }

            public string? EmployeeName { get; set; }

            public string? Designation { get; set; }

            public string? Department { get; set; }

            public string? Email { get; set; }

            public string? ContactNo { get; set; }
        }
    }
    }

